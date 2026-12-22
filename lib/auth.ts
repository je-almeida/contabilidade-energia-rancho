import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { nowIso } from "./ids";
import type { Resident } from "./types";

const COOKIE = "energia_session";
// Keep the login persistent for a long period. It is still invalidated by
// logout, clearing browser cookies, or deactivating the resident.
const SESSION_DAYS = 9999999;
const secret = () => process.env.AUTH_SECRET || "dev-secret-change-me";

export type AuthUser = {
  id: string;
  name: string;
  username: string;
  isAdmin: boolean;
  isSystemAdmin: boolean;
  status: "active";
};

export function hashPassword(password: string): string {
  if (password.length < 6) throw new Error("A senha deve ter pelo menos 6 caracteres.");
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string | undefined): boolean {
  if (!stored) return false;
  const [salt, digest] = stored.split(":");
  if (!salt || !digest) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(digest, "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function encode(user: AuthUser) {
  const payload = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + SESSION_DAYS * 86400000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decode(value: string | undefined): AuthUser | null {
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature || sign(payload) !== signature) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as AuthUser & { exp: number };
    return data.exp > Date.now() ? data : null;
  } catch { return null; }
}

export async function ensureAdmin(): Promise<void> {
  const existing = (await db.residents.toArray()).find((resident) => resident.id === "admin" || resident.username === "ADMIN");
  if (existing) {
    if (existing.id !== "admin" || existing.username !== "ADMIN" || !existing.isAdmin) {
      await db.residents.update(existing.id, { id: "admin", username: "ADMIN", isAdmin: true, status: "active", updatedAt: nowIso() });
    }
    return;
  }
  const password = process.env.AUTH_ADMIN_PASSWORD || "admin123";
  const now = nowIso();
  await db.residents.add({
    id: "admin", name: "Administrador", unit: "ADMIN", username: "ADMIN", passwordHash: hashPassword(password), isAdmin: true,
    status: "active", createdAt: now, updatedAt: now,
  } as Resident);
}

export async function login(username: string, password: string): Promise<boolean> {
  await ensureAdmin();
  const normalized = username.trim().toUpperCase();
  const resident = (await db.residents.toArray()).find((item) => item.username?.toUpperCase() === normalized);
  const cookieStore = await cookies();
  if (!resident || resident.status !== "active" || !verifyPassword(password, resident.passwordHash)) {
    cookieStore.delete(COOKIE);
    return false;
  }
  cookieStore.set(COOKIE, encode({
    id: resident.id,
    name: resident.name,
    username: resident.username || normalized,
    isAdmin: Boolean(resident.isAdmin),
    isSystemAdmin: resident.id === "admin",
    status: "active",
  }), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: SESSION_DAYS * 86400, path: "/",
  });
  return true;
}

export async function logout() { (await cookies()).delete(COOKIE); }

export async function changePassword(userId: string, currentPassword: string, nextPassword: string): Promise<void> {
  const resident = await db.residents.get(userId);
  if (!resident || !verifyPassword(currentPassword, resident.passwordHash)) {
    throw new Error("A senha atual está incorreta.");
  }
  await db.residents.update(userId, { passwordHash: hashPassword(nextPassword), updatedAt: nowIso() });
}

export async function auth(): Promise<AuthUser | null> {
  const session = decode((await cookies()).get(COOKIE)?.value);
  if (!session) return null;

  // The role is authoritative in the database, not in the client cookie. This
  // makes role changes effective immediately and prevents stale sessions from
  // keeping admin privileges (or making an admin look like a resident).
  const resident = await db.residents.get(session.id);
  if (!resident || resident.status !== "active") return null;
  return {
    id: resident.id,
    name: resident.name,
    username: resident.username || session.username,
    isAdmin: Boolean(resident.isAdmin),
    isSystemAdmin: resident.id === "admin",
    status: "active",
  };
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await auth();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireAuth();
  if (!user.isAdmin) throw new Error("Apenas administradores podem realizar esta operação.");
  return user;
}

export { COOKIE };
