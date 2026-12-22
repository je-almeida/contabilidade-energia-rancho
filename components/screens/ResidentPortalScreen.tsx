"use client";

import { useEffect, useState } from "react";
import { FieldError, StatusBadge } from "@/components/Ui";
import { currentUser, residentPeriodView, submitResidentReading } from "@/lib/client-actions";
import { formatCompetency, formatMoneyCents, formatReading } from "@/lib/format";
import type { Reading } from "@/lib/types";
import { parseNumber } from "@/lib/validation/forms";

type PortalView = Awaited<ReturnType<typeof residentPeriodView>>;

export function ResidentPortalScreen() {
  const [residentId, setResidentId] = useState<string | null>(null);
  const [isSystemAdmin, setIsSystemAdmin] = useState<boolean | null>(null);
  const [isActive, setIsActive] = useState<boolean | null>(null);
  const [residentName, setResidentName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void currentUser().then((user) => {
      if (active) {
        setResidentId(user.id);
        setIsSystemAdmin(user.isSystemAdmin);
        setIsActive(user.status === "active");
        setResidentName(`${user.name} · ${user.username}`);
      }
    }).catch((e: unknown) => {
      if (active) setError(e instanceof Error ? e.message : "Não foi possível carregar os moradores.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section>
      <h2 className="page-title">Área do morador</h2>
      <p className="lede">Consulte e envie as leituras do seu rancho.</p>
      {error && <div className="alert" role="alert">{error}</div>}
      <div className="card">
        <span className="muted">Rancho conectado</span>
        <strong>{loading ? "Carregando…" : residentName}</strong>
      </div>
      {isSystemAdmin === true ? (
        <div className="card">
          <p className="muted">O usuário administrador não possui uma residência para lançar medições.</p>
        </div>
      ) : residentId && isSystemAdmin === false && isActive === true ? (
        <ResidentAccount key={residentId} residentId={residentId} />
      ) : isActive === false ? (
        <div className="card">
          <p className="muted">Seu usuário está inativo e não pode lançar medições.</p>
        </div>
      ) : null}
    </section>
  );
}

function ResidentAccount({ residentId }: { residentId: string }) {
  const [view, setView] = useState<PortalView | null>(null);
  const [revision, setRevision] = useState(0);
  const [energy, setEnergy] = useState("");
  const [water, setWater] = useState("");
  const [errors, setErrors] = useState<{ energy?: string; water?: string }>({});
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setRevision((n) => n + 1);
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  useEffect(() => {
    let active = true;
    void residentPeriodView(residentId).then((data) => {
      if (active) setView(data);
    }).catch((e: unknown) => {
      if (active) setError(e instanceof Error ? e.message : "Não foi possível carregar a conta.");
    });
    return () => { active = false; };
  }, [residentId, revision]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!view?.competencyId || sending) return;
    const en = parseNumber(energy);
    const wa = parseNumber(water);
    const next = {
      energy: en === null || en < view.previous.energy ? `Informe uma leitura igual ou superior a ${formatReading(view.previous.energy)}.` : undefined,
      water: wa === null || wa < view.previous.water ? `Informe uma leitura igual ou superior a ${formatReading(view.previous.water)}.` : undefined,
    };
    setErrors(next);
    if (next.energy || next.water || en === null || wa === null) return;
    setSending(true);
    setError("");
    try {
      await submitResidentReading({ residentId, competencyId: view.competencyId, energyCurrent: en, waterCurrent: wa });
      setSentId(view.competencyId);
      setRevision((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível enviar as leituras.");
      setRevision((n) => n + 1);
    } finally { setSending(false); }
  }

  if (!view) return error ? <div className="alert" role="alert">{error}</div> : <p className="muted">Carregando…</p>;

  return (
    <>
      {error && <div className="alert" role="alert">{error}</div>}
      {sentId && sentId === view.competencyId && <p className="card" role="status">Leituras enviadas com sucesso.</p>}
      <div className="card">
        <h3>Lançamento mensal · {formatCompetency(view.year, view.month)}</h3>
        {view.status && <p><StatusBadge status={view.status} /></p>}
        {view.status === "open" ? (
          <>
            <div className="metrics-grid">
              <div className="stat"><span>Última leitura de energia</span><strong>{formatReading(view.previous.energy)} kWh</strong></div>
              <div className="stat"><span>Última leitura de água</span><strong>{formatReading(view.previous.water)} m³</strong></div>
            </div>
            {view.reading || (sentId && sentId === view.competencyId) ? (
              <p className="muted">Leituras já enviadas. Para corrigir, utilize Lançamento mensal.</p>
            ) : (
              <form onSubmit={(e) => void submit(e)}>
                <div className="form-2">
                  <label className="field">Leitura atual de energia (kWh)
                    <input inputMode="decimal" value={energy} onChange={(e) => setEnergy(e.target.value)} required />
                    <FieldError message={errors.energy} />
                  </label>
                  <label className="field">Leitura atual de água (m³)
                    <input inputMode="decimal" value={water} onChange={(e) => setWater(e.target.value)} required />
                    <FieldError message={errors.water} />
                  </label>
                </div>
                <button className="btn primary" disabled={sending} type="submit">{sending ? "Enviando…" : "Enviar leituras"}</button>
                <p className="muted">Confira os valores antes de enviar. Correções são feitas em Lançamento mensal.</p>
              </form>
            )}
          </>
        ) : <p className="muted">Nenhum lançamento em aberto. {view.status === "closed" ? "Consulte a conta no histórico abaixo." : view.status === "cancelled" ? "A competência do mês foi cancelada." : "Consulte as contas anteriores abaixo."}</p>}
      </div>
      {(
        <div className="card">
          <h3>Histórico de lançamentos</h3>
          <p className="muted">Últimas 6 contas fechadas disponíveis.</p>
          {view.history.length === 0 ? <p className="muted">Nenhuma conta fechada nesse período.</p> : (
            <div className="list">
              {view.history.map((item) => (
                <div className="list-item" key={`${item.year}-${item.month}`}>
                  <h4>{formatCompetency(item.year, item.month)}</h4>
                  <BillDetails reading={item.reading} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function BillDetails({ reading }: { reading: Reading }) {
  return (
    <div className="metrics-grid resident-bill">
      <div className="stat"><span>Energia · {formatReading(reading.energyConsumption)} kWh</span><strong>{formatMoneyCents(reading.energyCostCents)}</strong></div>
      <div className="stat"><span>Água · {formatReading(reading.waterConsumption)} m³</span><strong>{formatMoneyCents(reading.waterCostCents)}</strong></div>
      {reading.adjustmentCents !== 0 && <div className="stat"><span>Ajuste</span><strong>{formatMoneyCents(reading.adjustmentCents)}</strong></div>}
      <div className="stat bill-total"><span>Total da conta</span><strong>{formatMoneyCents(reading.totalCents)}</strong></div>
    </div>
  );
}
