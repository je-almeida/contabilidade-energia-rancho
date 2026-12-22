"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/client-actions";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError("");
    try { if (await login(username, password)) router.replace("/"); else setError("Usuário ou senha inválidos."); }
    catch (e) { setError(e instanceof Error ? e.message : "Não foi possível entrar."); }
    finally { setLoading(false); }
  }
  return <main className="auth-page"><form className="card auth-card" onSubmit={(e) => void submit(e)}>
    <p className="eyebrow">Energia e água</p><h1>Entrar</h1>
    <label className="field">Usuário<input autoFocus value={username} onChange={(e) => setUsername(e.target.value)} required /></label>
    <label className="field">Senha<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
    {error && <div className="alert" role="alert">{error}</div>}
    <button className="btn primary" disabled={loading}>{loading ? "Entrando…" : "Entrar"}</button>
    <p className="muted">Acesse o sistema com o usuário e senha fornecidos pelo administrador.</p>
  </form></main>;
}
