import { db } from "../db";
import { createId, nowIso } from "../ids";
import { MAX_RESIDENTS, type Resident, type ResidentStatus } from "../types";

export async function listResidents(): Promise<Resident[]> {
  const all = await db.residents.toArray();
  return all.map(publicResident).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export async function listActiveResidents(): Promise<Resident[]> {
  const all = await listResidents();
  return all.filter((r) => r.status === "active" && !isSystemAdmin(r));
}

export async function getResident(id: string): Promise<Resident | undefined> {
  const resident = await db.residents.get(id);
  return resident ? publicResident(resident) : undefined;
}

export async function countResidents(): Promise<number> {
  return db.residents.count();
}

export async function addResident(input: {
  name: string;
  unit: string;
  username?: string;
  passwordHash?: string;
  password?: string;
  isDemo?: boolean;
}): Promise<Resident> {
  const count = await db.residents.count();
  if (count >= MAX_RESIDENTS) {
    throw new Error("O máximo de 20 moradores já foi atingido.");
  }
  const now = nowIso();
  const resident: Resident = {
    id: createId(),
    name: input.name.trim(),
    unit: input.unit.trim(),
    username: input.username?.trim().toUpperCase(),
    passwordHash: input.passwordHash || input.password,
    isAdmin: false,
    status: "active",
    createdAt: now,
    updatedAt: now,
    isDemo: input.isDemo,
  };
  await db.residents.add(resident);
  return resident;
}

export async function updateResident(
  id: string,
  patch: { name: string; unit: string; username?: string },
): Promise<void> {
  const existing = await db.residents.get(id);
  if (!existing) throw new Error("Morador não encontrado.");
  if (existing.id === "admin") throw new Error("O usuário ADMIN é imutável.");
  await db.residents.update(id, {
    name: patch.name.trim(),
    unit: patch.unit.trim(),
    ...(patch.username ? { username: patch.username.trim().toUpperCase() } : {}),
    updatedAt: nowIso(),
  });
}

export async function setResidentStatus(
  id: string,
  status: ResidentStatus,
): Promise<void> {
  const existing = await db.residents.get(id);
  if (!existing) throw new Error("Morador não encontrado.");
  if (existing.id === "admin") throw new Error("O usuário ADMIN é imutável.");
  await db.residents.update(id, { status, updatedAt: nowIso() });
}

export async function setResidentAdmin(id: string, isAdmin: boolean): Promise<void> {
  const existing = await db.residents.get(id);
  if (!existing) throw new Error("Morador não encontrado.");
  if (existing.id === "admin") throw new Error("O usuário ADMIN é imutável.");
  await db.residents.update(id, { isAdmin, updatedAt: nowIso() });
}

export async function resetResidentPassword(id: string, passwordHash: string): Promise<void> {
  const existing = await db.residents.get(id);
  if (!existing) throw new Error("Morador não encontrado.");
  if (existing.id === "admin") throw new Error("A senha do ADMIN é definida pela configuração do servidor.");
  await db.residents.update(id, { passwordHash, updatedAt: nowIso() });
}

function publicResident(resident: Resident): Resident {
  const safe = { ...resident };
  delete safe.passwordHash;
  return safe;
}

export function isSystemAdmin(resident: Pick<Resident, "id" | "username">): boolean {
  return resident.id === "admin" || resident.username?.toUpperCase() === "ADMIN";
}
