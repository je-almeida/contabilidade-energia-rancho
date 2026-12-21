"use client";

import { useState } from "react";
import { FieldError } from "@/components/Ui";
import { changeOwnPassword } from "@/lib/client-actions";

export function AccountScreen() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setStatus("");
    if (next.length < 6) { setError("A nova senha deve ter pelo menos 6 caracteres."); return; }
    setSaving(true);
    try {
      await changeOwnPassword(current, next, confirmation);
      setCurrent(""); setNext(""); setConfirmation("");
      setStatus("Senha alterada com sucesso.");
    } catch (e) { setError(e instanceof Error ? e.message : "Não foi possível alterar a senha."); }
    finally { setSaving(false); }
  }

  return <section>
    <h2 className="page-title">Minha conta</h2>
    <p className="lede">Atualize sua senha de acesso.</p>
    <div className="card account-card">
      <h3>Trocar senha</h3>
      <form onSubmit={(event) => void submit(event)}>
        <label className="field">Senha atual<input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required /></label>
        <label className="field">Nova senha<input type="password" minLength={6} value={next} onChange={(e) => setNext(e.target.value)} required /><FieldError message={error && next.length < 6 ? error : undefined} /></label>
        <label className="field">Confirmar nova senha<input type="password" minLength={6} value={confirmation} onChange={(e) => setConfirmation(e.target.value)} required /></label>
        {error && !(next.length < 6) && <div className="alert" role="alert">{error}</div>}
        {status && <div className="alert success" role="status">{status}</div>}
        <button className="btn primary" disabled={saving}>{saving ? "Salvando…" : "Alterar senha"}</button>
      </form>
    </div>
  </section>;
}
