"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { currentUser, ensureSettings, logout } from "@/lib/client-actions";

const NAV = [
  { href: "/", label: "Dashboard", icon: HomeIcon },
  { href: "/lancamento", label: "Lançamento mensal", icon: PlusIcon },
  { href: "/historico", label: "Histórico", icon: ClockIcon },
  { href: "/moradores", label: "Moradores", icon: PeopleIcon },
  { href: "/morador", label: "Área do morador", icon: ResidentIcon },
  { href: "/minha-conta", label: "Minha conta", icon: AccountIcon },
  { href: "/configuracoes", label: "Configurações", icon: GearIcon },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [property, setProperty] = useState("Controle de energia e água");
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    let active = true;
    void currentUser().then((user) => {
      if (!active) return;
      setIsAdmin(user.isAdmin);
      setUserName(user.name);
      if (user.isAdmin) void ensureSettings().then((s) => { if (active) setProperty(s.propertyName); });
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const visibleNav = isAdmin === false ? NAV.filter((item) => item.href === "/morador" || item.href === "/minha-conta") : NAV;

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Energia e água</p>
          <h1>{property}</h1>
        </div>
        <div className="topbar-user">
          <span className="topbar-user-name">{userName}</span>
          <button
            className="btn ghost"
            type="button"
            onClick={() => {
              if (window.confirm("Tem certeza que quer sair?")) {
                void logout().then(() => router.replace("/login"));
              }
            }}
          >Sair</button>
        </div>
      </header>
      <div className={`shell-body${isAdmin === false ? " resident-shell" : ""}`}>
        <nav className="sidenav" aria-label="Principal">
          {isAdmin === false && <p className="nav-heading">Minha área</p>}
          {visibleNav.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "nav-link active" : "nav-link"}
              >
                <item.icon />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="content">{children}</main>
      </div>
      <nav className={`bottomnav${isAdmin === false ? " resident-bottomnav" : ""}`} aria-label="Principal">
        {visibleNav.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? "nav-link active" : "nav-link"}
            >
              <item.icon />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function ResidentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 3 2 11h3v9h14v-9h3L12 3Zm0 5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm-5 9c0-2.2 2.3-3.4 5-3.4s5 1.2 5 3.4H7Z" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm0 10c4.2 0 7.5 2.1 7.5 5v2h-15v-2c0-2.9 3.3-5 7.5-5Z" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 3.2 3 11h2v9h6v-6h2v6h6v-9h2L12 3.2Z"
      />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z"
      />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 5h-2v6l5 3 .9-1.5L13 12.2V7Z"
      />
    </svg>
  );
}
function PeopleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M9 11a3.5 3.5 0 1 0-3.5-3.5A3.5 3.5 0 0 0 9 11Zm8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3ZM9 13c-3.3 0-7 1.7-7 4v2h10v-2c0-2.3-3.7-4-7-4Zm8 0c-.4 0-.9 0-1.3.1 1.6 1.1 2.3 2.5 2.3 3.9V19h5v-2c0-2-3.1-4-6-4Z"
      />
    </svg>
  );
}
function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="m19.4 13 .9-2-1.7-1 .2-1.9-2.1-.8-1.1-1.6-1.9.3L12.4 4h-2l-1.3 1.9-1.9-.3L6.1 7.2l-2.1.8.2 1.9-1.7 1 .9 2 1.6 1.1-.3 1.9 1.9 1.3.8 2.1 1.9-.2 1.1 1.7 2-.9 1.1-1.7 1.9.2.8-2.1 1.9-1.3-.3-1.9 1.6-1.1ZM11.4 15.2A3.2 3.2 0 1 1 14.6 12a3.2 3.2 0 0 1-3.2 3.2Z"
      />
    </svg>
  );
}
