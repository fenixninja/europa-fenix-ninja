import React, { useMemo, useState } from "react";
import { Clock, AlertOctagon, Archive, ShieldAlert } from "lucide-react";
import FenixMicroViz from "../FenixMicroViz";
import ToolDeliverableHelper from "../ToolDeliverableHelper";
import type { ExcelSheetSpec } from "../../lib/excelExport";
import { formatFocusTime, useFocusTimer } from "../../lib/useFocusTimer";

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
  const severityKeys = useMemo(() => ["critical", "death", "standard"], []);
  const { times: sevFocusTimes, isLive: focusLive } = useFocusTimer("tool-deadlines", severity, severityKeys);
  const incidentDeadline = useMemo(() => addDays(incidentDate, info.days), [incidentDate, info.days]);
  const logsUntil = useMemo(() => addMonths(launchDate, 6), [launchDate]);
  const techDocUntil = useMemo(() => addMonths(launchDate, 120), [launchDate]);

  const buildMarkdown = () =>
    [
      `# Calendario de Plazos Legales EU AI Act (europa.fenix.ninja)`,
      ``,
      `## 1. Notificación de Incidente Grave (${info.legalRef})`,
      `- **Tipo:** ${info.title}`,
      `- **Fecha de detección:** ${incidentDate}`,
      `- **Plazo máximo:** ${info.days} días naturales`,
      `- **Fecha límite máxima:** ${incidentDeadline}`,
      ``,
      `## 2. Retención Obligatoria`,
      `- **Fecha de puesta en mercado / registro:** ${launchDate}`,
      `- **Logs automáticos (Arts. 12, 19 y 26.6 — mínimo 6 meses):** conservar hasta ${logsUntil}`,
      `- **Documentación técnica Anexo IV y Declaración UE (Art. 18 — 10 años):** conservar hasta ${techDocUntil}`,
      ``,
      `---`,
      `*Generado localmente en tu navegador — europa.fenix.ninja*`,
    ].join("\n");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Incidentes Graves Art. 73 */}
      <div className="card-cyber p-6 space-y-5">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <AlertOctagon className="w-5 h-5 text-crimson-500 shrink-0" />
            <h2 className="font-display font-bold text-sm uppercase tracking-wider text-white">
              Notificación de Incidentes Graves (Art. 73)
            </h2>
          </div>
          <FenixMicroViz variant="bars" className="hidden sm:block" />
        </div>

        <div className="space-y-4">
          <label className="block text-xs space-y-1.5">
            <span className="font-mono uppercase text-neutral-400">Fecha de detección / relación causal</span>
            <input
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className="w-full border border-neutral-800 bg-void-900 px-3.5 py-2.5 text-sm text-white focus:border-crimson-600 focus:outline-none"
            />
          </label>

          <div className="space-y-2">
            <span className="text-xs font-mono uppercase text-neutral-400 block">Tipo de incidente grave</span>
            {(Object.keys(SEVERITY_MAP) as Severity[]).map((key) => {
              const item = SEVERITY_MAP[key];
              const active = severity === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSeverity(key)}
                  className={`w-full text-left border p-3.5 transition-all ${
                    active
                      ? "border-crimson-600 bg-crimson-600/15"
                      : "border-neutral-800 bg-void-900 hover:border-neutral-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{item.title}</span>
                    <span className="font-display font-bold text-xs text-crimson-500 shrink-0">{item.days} DÍAS</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <div className="text-[11px] font-mono text-neutral-500">{item.legalRef}</div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono tabular-nums whitespace-nowrap">
                      {active && <span className={`w-1.5 h-1.5 ${focusLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />}
                      <span className={active ? "text-white font-bold" : "text-neutral-500"}>
                        {formatFocusTime(sevFocusTimes[key] || 0)}
                      </span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border border-crimson-600/60 bg-crimson-600/10 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-crimson-500">
            <Clock className="w-4 h-4" /> FECHA LÍMITE MÁXIMA ({info.days} DÍAS)
          </div>
          <div className="font-display font-bold text-lg text-white capitalize">{incidentDeadline}</div>
          <p className="text-xs text-neutral-300 leading-relaxed">{info.detail}</p>
        </div>

        <div className="border border-neutral-800 bg-void-900 p-4 text-xs text-neutral-400 space-y-1.5">
          <div className="flex items-center gap-1.5 font-mono font-bold uppercase text-crimson-500">
            <ShieldAlert className="w-4 h-4" /> Obligaciones paralelas críticas (Guía 14):
          </div>
          <p>
            1. <strong className="text-white">Bloqueo de alteración:</strong> no alteres el sistema de IA de forma que dificulte la
            investigación sin informar previamente a la autoridad de vigilancia de mercado (AESIA).
          </p>
          <p>
            2. <strong className="text-white">Ventanilla única ENISA / NIS2 (art. 23a):</strong> evita duplicar reportes si también aplica
            NIS2, RGPD, DORA, CRA o eIDAS.
          </p>
        </div>
      </div>

      {/* Retención de Logs y Documentación Técnica */}
      <div className="card-cyber p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Archive className="w-5 h-5 text-white" />
          <h2 className="font-display font-bold text-sm uppercase tracking-wider text-white">
            Retención Obligatoria (Logs y Anexo IV)
          </h2>
        </div>

        <label className="block text-xs space-y-1.5">
          <span className="font-mono uppercase text-neutral-400">Fecha de puesta en mercado / generación de registro</span>
          <input
            type="date"
            value={launchDate}
            onChange={(e) => setLaunchDate(e.target.value)}
            className="w-full border border-neutral-800 bg-void-900 px-3.5 py-2.5 text-sm text-white focus:border-crimson-600 focus:outline-none"
          />
        </label>

        <div className="space-y-4">
          <div className="border border-neutral-700 bg-void-900 p-4 space-y-1.5">
            <div className="text-xs font-mono text-white">REGISTROS AUTOMÁTICOS / LOGS (Arts. 12, 19 y 26.6)</div>
            <div className="font-display font-bold text-base text-crimson-500">Conservar mínimo hasta: {logsUntil}</div>
            <p className="text-xs text-neutral-400">
              Retención mínima de <strong className="text-white">6 meses</strong> (tanto proveedor como desplegador bajo su control). Atención
              al punto ciego con minimización y derecho de supresión RGPD (Art. 17).
            </p>
          </div>

          <div className="border border-crimson-600/40 bg-crimson-600/10 p-4 space-y-1.5">
            <div className="text-xs font-mono text-crimson-500">DOCUMENTACIÓN TÉCNICA Y DECLARACIÓN UE (Art. 18)</div>
            <div className="font-display font-bold text-base text-white">Conservar mínimo hasta: {techDocUntil}</div>
            <p className="text-xs text-neutral-300">
              Retención obligatoria de <strong className="text-white">10 años</strong> desde la introducción en el mercado o puesta en
              servicio (incluye Anexo IV, SGC y decisiones de Organismos Notificados). La Guía 15 llega a sugerir
              depósito ante notario de credenciales ante riesgo de quiebra.
            </p>
          </div>
        </div>
      </div>

      {/* Deliverable & System Integration */}
      <div className="lg:col-span-2">
        <ToolDeliverableHelper
          title="Calendario Legal Art. 73 y Retención listo para integrar"
          getMarkdown={buildMarkdown}
          filename="plazos-incidentes-eu-ai-act.md"
          getExcelSheets={(): ExcelSheetSpec[] => [
            {
              name: "Plazos y Retención",
              headers: ["Obligación", "Base Legal", "Fecha Base", "Plazo", "Fecha Límite", "Notas Críticas"],
              columnWidths: [28, 18, 14, 16, 26, 46],
              rows: [
                [
                  `Notificación incidente: ${info.title}`,
                  info.legalRef,
                  incidentDate,
                  `${info.days} días naturales`,
                  incidentDeadline,
                  "No alterar ni reentrenar el sistema sin avisar a AESIA/ENISA.",
                ],
                [
                  "Retención de logs automáticos",
                  "Arts. 12, 19 y 26.6",
                  launchDate,
                  "Mínimo 6 meses",
                  logsUntil,
                  "Coordinar pseudonimización con derecho de supresión RGPD (Art. 17).",
                ],
                [
                  "Documentación técnica Anexo IV y Declaración UE",
                  "Art. 18",
                  launchDate,
                  "10 años",
                  techDocUntil,
                  "Incluye Anexo IV, SGC y decisiones de Organismos Notificados.",
                ],
              ],
            },
          ]}
          gitPath="docs/runbooks/incidentes-art73-ria.md"
          gitHint="Incrusta este calendario en tu runbook de respuesta a incidentes (DevOps/SRE) para activar automáticamente alertas de notificación 2/10/15 días."
          jiraHint="Crea un ticket de guardia o incidente P0 con las fechas límite exactas de notificación ante AESIA/ENISA y el bloqueo de alteración forense."
          notionHint="Guárdalo en el espacio de Seguridad / Legal junto a los contactos de ventanilla única ENISA y tu política de retención de logs de 6 meses."
        />
      </div>
    </div>
  );
}
