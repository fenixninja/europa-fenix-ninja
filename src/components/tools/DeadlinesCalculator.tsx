import React, { useMemo, useState } from "react";
import { Clock, AlertOctagon, Archive, ShieldAlert } from "lucide-react";

type Severity = "critical" | "death" | "standard";

const SEVERITY_MAP: Record<Severity, { days: number; title: string; legalRef: string; detail: string }> = {
  critical: {
    days: 2,
    title: "Infracción generalizada o alteración grave de infraestructura crítica",
    legalRef: "Art. 73.3 RIA",
    detail: "Plazo máximo de 2 días naturales tras establecer la relación causal (o posibilidad razonable).",
  },
  death: {
    days: 10,
    title: "Fallecimiento de una persona",
    legalRef: "Art. 73.4 RIA",
    detail: "Plazo máximo de 10 días naturales desde el conocimiento del fallecimiento relacionado con el sistema.",
  },
  standard: {
    days: 15,
    title: "Resto de incidentes graves (salud, DDFF, propiedad o medio ambiente)",
    legalRef: "Art. 73.2 RIA",
    detail: "Plazo máximo de 15 días naturales tras conocer el incidente grave.",
  },
};

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "Fecha inválida";
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("es-ES", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function addMonths(dateStr: string, months: number): string {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "Fecha inválida";
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });
}

export default function DeadlinesCalculator() {
  const today = new Date().toISOString().slice(0, 10);
  const [incidentDate, setIncidentDate] = useState(today);
  const [severity, setSeverity] = useState<Severity>("critical");
  const [launchDate, setLaunchDate] = useState(today);

  const info = SEVERITY_MAP[severity];
  const incidentDeadline = useMemo(() => addDays(incidentDate, info.days), [incidentDate, info.days]);
  const logsUntil = useMemo(() => addMonths(launchDate, 6), [launchDate]);
  const techDocUntil = useMemo(() => addMonths(launchDate, 120), [launchDate]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Incidentes Graves Art. 73 */}
      <div className="card-cyber p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <AlertOctagon className="w-5 h-5 text-[#EF4444]" />
          <h2 className="font-brand text-sm uppercase text-[#F2F2F0]">
            Notificación de Incidentes Graves (Art. 73)
          </h2>
        </div>

        <div className="space-y-4">
          <label className="block text-xs space-y-1.5">
            <span className="text-[#F2F2F0]/75">Fecha de detección / establecimiento de relación causal</span>
            <input
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#0F0F0F] px-3.5 py-2.5 text-sm text-[#F2F2F0] focus:border-[#F25C1F] focus:outline-none"
            />
          </label>

          <div className="space-y-2">
            <span className="text-xs text-[#F2F2F0]/75 block">Tipo de incidente grave</span>
            {(Object.keys(SEVERITY_MAP) as Severity[]).map((key) => {
              const item = SEVERITY_MAP[key];
              const active = severity === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSeverity(key)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                    active
                      ? "border-[#F25C1F] bg-[#F25C1F]/15"
                      : "border-white/10 bg-[#0F0F0F] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#F2F2F0]">{item.title}</span>
                    <span className="font-brand text-xs text-[#F25C1F] shrink-0">{item.days} DÍAS</span>
                  </div>
                  <div className="text-[11px] font-mono text-[#F2F2F0]/55 mt-1">{item.legalRef}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-[#EF4444]">
            <Clock className="w-4 h-4" /> FECHA LÍMITE MÁXIMA ({info.days} DÍAS)
          </div>
          <div className="text-lg font-bold text-[#F2F2F0] capitalize">{incidentDeadline}</div>
          <p className="text-xs text-[#F2F2F0]/80 leading-relaxed">{info.detail}</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0F0F0F] p-4 text-xs text-[#F2F2F0]/75 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-[#F25C1F]">
            <ShieldAlert className="w-4 h-4" /> Obligaciones paralelas críticas (Guía 14):
          </div>
          <p>
            1. <strong>Bloqueo de alteración:</strong> no alteres el sistema de IA de forma que dificulte la
            investigación sin informar previamente a la autoridad de vigilancia de mercado (AESIA).
          </p>
          <p>
            2. <strong>Ventanilla única ENISA / NIS2 (art. 23a):</strong> evita duplicar reportes si también aplica
            NIS2, RGPD, DORA, CRA o eIDAS.
          </p>
        </div>
      </div>

      {/* Retención de Logs y Documentación Técnica */}
      <div className="card-turquoise p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Archive className="w-5 h-5 text-[#32C6C0]" />
          <h2 className="font-brand text-sm uppercase text-[#F2F2F0]">
            Retención Obligatoria (Logs y Anexo IV)
          </h2>
        </div>

        <label className="block text-xs space-y-1.5">
          <span className="text-[#F2F2F0]/75">Fecha de puesta en mercado / generación de registro</span>
          <input
            type="date"
            value={launchDate}
            onChange={(e) => setLaunchDate(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-[#0F0F0F] px-3.5 py-2.5 text-sm text-[#F2F2F0] focus:border-[#32C6C0] focus:outline-none"
          />
        </label>

        <div className="space-y-4">
          <div className="rounded-xl border border-[#32C6C0]/35 bg-[#32C6C0]/10 p-4 space-y-1.5">
            <div className="text-xs font-mono text-[#32C6C0]">REGISTROS AUTOMÁTICOS / LOGS (Arts. 12, 19 y 26.6)</div>
            <div className="text-base font-bold text-[#F2F2F0]">Conservar mínimo hasta: {logsUntil}</div>
            <p className="text-xs text-[#F2F2F0]/75">
              Retención mínima de <strong>6 meses</strong> (tanto proveedor como desplegador bajo su control). Atención
              al punto ciego con minimización y derecho de supresión RGPD (Art. 17).
            </p>
          </div>

          <div className="rounded-xl border border-[#F25C1F]/35 bg-[#F25C1F]/10 p-4 space-y-1.5">
            <div className="text-xs font-mono text-[#F25C1F]">DOCUMENTACIÓN TÉCNICA Y DECLARACIÓN UE (Art. 18)</div>
            <div className="text-base font-bold text-[#F2F2F0]">Conservar mínimo hasta: {techDocUntil}</div>
            <p className="text-xs text-[#F2F2F0]/75">
              Retención obligatoria de <strong>10 años</strong> desde la introducción en el mercado o puesta en
              servicio (incluye Anexo IV, SGC y decisiones de Organismos Notificados). La Guía 15 llega a sugerir
              depósito ante notario de credenciales ante riesgo de quiebra.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
