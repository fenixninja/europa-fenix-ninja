import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock, ShieldCheck, Sparkles, CheckCircle2, FileDown } from "lucide-react";
import { CHECKLIST_STORAGE_KEY } from "../lib/radarProgress";
import { formatFocusTime, getAllFocusBreakdown, useFocusTimer } from "../lib/useFocusTimer";

interface ToolSpec {
  id: "clasificador" | "checklists" | "matriz" | "plazos";
  num: string;
  href: string;
  scopeKey: string;
  impactTag: string;
  title: string;
  hook: string;
  estTime: string;
  deliverable: string;
  steps: string[];
  painId: string;
}

const TOOLS: ToolSpec[] = [
  {
    id: "clasificador",
    num: "01",
    href: "/herramientas/clasificador",
    scopeKey: "tool-classifier",
    impactTag: "WIZARD // 7 PASOS",
    title: "Clasificador de Riesgo y Rol RIA",
    hook: "Descubre en 2 minutos si estás excluido, si el Art. 25 te convierte en Proveedor y si necesitas Marcado CE o FRIA.",
    estTime: "2 min",
    deliverable: "Diagnóstico legal + Informe .MD descargable",
    steps: [
      "Descarta exclusiones del Art. 2 (I+D, reglas clásicas, open-source).",
      "Detecta la trampa de reclasificación automática a Proveedor (Art. 25).",
      "Obtén plazo objetivo, vía de conformidad (Anexo VI/VII) y hoja de ruta.",
    ],
    painId: "risk",
  },
  {
    id: "checklists",
    num: "02",
    href: "/herramientas/checklists",
    scopeKey: "tool-checklists",
    impactTag: "12 CHECKLISTS // 508 MEDIDAS",
    title: "Autoevaluador Web L1–L9",
    hook: "Evalúa las 508 medidas oficiales sin pelearte con Excel 365, despliega cuestiones orientativas y genera tu Plan.",
    estTime: "15–30 min",
    deliverable: "Plan de Adaptación 01–05 + Exportación .MD",
    steps: [
      "Elige cualquiera de los 12 ámbitos obligatorios del Capítulo III.",
      "Puntúa dificultad y madurez L1–L9 con ayuda de las cuestiones AESIA.",
      "Visualiza tu porcentaje real de madurez y exporta el informe local.",
    ],
    painId: "audit",
  },
  {
    id: "matriz",
    num: "03",
    href: "/herramientas/matriz-riesgos",
    scopeKey: "tool-risk-matrix",
    impactTag: "ART. 9 // MATRIZ 5×5",
    title: "Simulador de Matriz de Riesgos",
    hook: "Precargado con los 11 riesgos oficiales del Ejemplo 05.01 (Promoción RRHH y Bomba de insulina MDR).",
    estTime: "5 min",
    deliverable: "Mapa de calor Inherente vs. Residual frente al apetito",
    steps: [
      "Alterna entre los dos casos oficiales completos del Sandbox español.",
      "Ajusta sliders de Impacto × Probabilidad inherente y residual.",
      "Identifica al instante qué riesgos siguen superando el umbral aceptable.",
    ],
    painId: "crisis",
  },
  {
    id: "plazos",
    num: "04",
    href: "/herramientas/plazos",
    scopeKey: "tool-deadlines",
    impactTag: "ARTS. 12, 18 Y 73",
    title: "Calculadora de Plazos e Incidentes",
    hook: "Calcula fechas límite exactas de notificación (2, 10 o 15 días) y retención legal de logs (6m) y Anexo IV (10a).",
    estTime: "1 min",
    deliverable: "Fechas límite exactas + checklist forense Art. 73",
    steps: [
      "Introduce la fecha de detección del incidente grave o puesta en mercado.",
      "Selecciona severidad: infraestructura crítica (2d), fallecimiento (10d) o resto (15d).",
      "Obtén tu fecha tope de reporte ante AESIA/ENISA y conservación mínima.",
    ],
    painId: "crisis",
  },
];

const PAINS = [
  { id: "risk", label: "🎯 ¿Mi IA es Alto Riesgo?", targetTool: "clasificador" as const },
  { id: "audit", label: "📋 Auditar mis 508 medidas", targetTool: "checklists" as const },
  { id: "crisis", label: "🔥 Simular riesgos / plazos 2-10-15d", targetTool: "matriz" as const },
];

function MiniGraphic({ id, checklistPct }: { id: ToolSpec["id"]; checklistPct: number }) {
  if (id === "clasificador") {
    return (
      <svg viewBox="0 0 88 52" className="w-20 h-12 shrink-0" aria-hidden="true">
        <polygon points="44,4 54,15 34,15" fill="#EF4444" />
        <polygon points="32,18 56,18 64,28 24,28" fill="#DC2626" fillOpacity="0.85" />
        <polygon points="22,31 66,31 74,40 14,40" fill="#7F1D1D" fillOpacity="0.8" />
        <polygon points="12,43 76,43 82,50 6,50" fill="#262626" />
      </svg>
    );
  }
  if (id === "checklists") {
    const r = 19;
    const c = 2 * Math.PI * r;
    const dash = c - (Math.max(4, checklistPct) / 100) * c;
    return (
      <svg viewBox="0 0 52 52" className="w-12 h-12 shrink-0" aria-hidden="true">
        <circle cx="26" cy="26" r={r} fill="none" stroke="#262626" strokeWidth="4" />
        <circle
          cx="26"
          cy="26"
          r={r}
          fill="none"
          stroke="#DC2626"
          strokeWidth="4"
          strokeDasharray={c}
          strokeDashoffset={dash}
          transform="rotate(-90 26 26)"
        />
        <text x="26" y="29" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
          {checklistPct}%
        </text>
      </svg>
    );
  }
  if (id === "matriz") {
    const cells = [
      "#F59E0B", "#DC2626", "#EF4444",
      "#22C55E", "#F59E0B", "#DC2626",
      "#22C55E", "#22C55E", "#F59E0B",
    ];
    return (
      <svg viewBox="0 0 52 52" className="w-12 h-12 shrink-0" aria-hidden="true">
        {cells.map((col, i) => {
          const x = (i % 3) * 16 + 3;
          const y = Math.floor(i / 3) * 16 + 3;
          return <rect key={i} x={x} y={y} width="13" height="13" fill={col} fillOpacity="0.55" stroke="#171717" />;
        })}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 76 48" className="w-16 h-11 shrink-0" aria-hidden="true">
      <rect x="4" y="6" width="22" height="8" fill="#EF4444" />
      <text x="30" y="13" className="fill-neutral-300 text-[8px] font-mono">2d</text>
      <rect x="4" y="20" width="42" height="8" fill="#DC2626" />
      <text x="50" y="27" className="fill-neutral-300 text-[8px] font-mono">10d</text>
      <rect x="4" y="34" width="58" height="8" fill="#525252" />
      <text x="65" y="41" className="fill-neutral-400 text-[8px] font-mono">15d</text>
    </svg>
  );
}

export default function ToolsCommandCenter() {
  const [selectedId, setSelectedId] = useState<ToolSpec["id"]>("clasificador");
  const [checklistAnswered, setChecklistAnswered] = useState(0);
  const [toolSpentMap, setToolSpentMap] = useState<Record<string, number>>({});

  const toolIds = useMemo(() => TOOLS.map((t) => t.id), []);
  const { times: cardFocusTimes, isLive } = useFocusTimer("tools-hub-cards", selectedId, toolIds);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, { maturity?: string }>;
        const done = Object.values(parsed).filter((v) => Boolean(v?.maturity)).length;
        setChecklistAnswered(done);
      }
      const focusAll = getAllFocusBreakdown();
      const map: Record<string, number> = {};
      for (const s of focusAll.scopes) {
        map[s.scopeKey] = s.seconds;
      }
      setToolSpentMap(map);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const checklistPct = Math.min(100, Math.round((checklistAnswered / 508) * 100));
  const activeTool = TOOLS.find((t) => t.id === selectedId) || TOOLS[0];
  const activeInnerTime = toolSpentMap[activeTool.scopeKey] || 0;

  return (
    <div className="space-y-5">
      {/* Quick Pain-Point Launcher Strip */}
      <div className="border border-neutral-800 bg-void-800 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 inline-flex items-center gap-1 mr-1">
            <Sparkles className="w-3 h-3 text-crimson-500" /> ¿QUÉ NECESITAS HOY?:
          </span>
          {PAINS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.targetTool)}
              className={`px-3 py-1.5 text-[11px] font-mono uppercase border transition-colors cursor-pointer ${
                activeTool.painId === p.id
                  ? "border-crimson-600 bg-crimson-600/20 text-white font-bold"
                  : "border-neutral-800 bg-void-900 text-neutral-300 hover:border-crimson-600/60 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase text-green-400">
          <ShieldCheck className="w-3.5 h-3.5" /> 100% Client-Side · 0 datos a terceros
        </span>
      </div>

      {/* Main Split: Left 4 Interactive Tool Cards + Right Sticky Inspection Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TOOLS.map((t) => {
            const isSelected = t.id === selectedId;
            const spentInside = toolSpentMap[t.scopeKey] || 0;
            const cardFocus = cardFocusTimes[t.id] || 0;
            const hasActivity = spentInside > 0 || (t.id === "checklists" && checklistAnswered > 0);

            return (
              <div
                key={t.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedId(t.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(t.id);
                  }
                }}
                className={`relative overflow-hidden border p-5 flex flex-col justify-between gap-4 transition-all duration-300 cursor-pointer group ${
                  isSelected
                    ? "border-crimson-600 bg-void-700 shadow-[0_0_24px_rgba(220,38,38,0.22)]"
                    : "border-neutral-800 bg-void-800 hover:border-crimson-600/60 hover:-translate-y-0.5"
                }`}
              >
                <span className="fenix-scan-line pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-crimson-600/15 to-transparent opacity-0" />

                <div className="space-y-3 relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`font-display font-bold text-xs px-2 py-0.5 ${
                            isSelected ? "bg-crimson-600 text-void-900" : "bg-void-900 border border-neutral-800 text-crimson-500"
                          }`}
                        >
                          {t.num}
                        </span>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-crimson-400">
                          {t.impactTag}
                        </span>
                      </div>
                      <h2 className="font-display font-bold text-base text-white uppercase tracking-tight leading-snug">
                        {t.title}
                      </h2>
                    </div>

                    <MiniGraphic id={t.id} checklistPct={checklistPct} />
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed">{t.hook}</p>
                </div>

                <div className="pt-3 border-t border-neutral-900 flex items-center justify-between gap-2 text-[10px] font-mono uppercase relative z-10">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    {isSelected && (
                      <span className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
                    )}
                    <span className={`tabular-nums ${isSelected ? "text-white font-bold" : "text-neutral-500"}`}>
                      {formatFocusTime(cardFocus)}
                    </span>
                    {hasActivity && (
                      <span className="inline-flex items-center gap-0.5 text-green-400 ml-1">
                        <CheckCircle2 className="w-3 h-3" /> USADA
                      </span>
                    )}
                  </span>

                  <a
                    href={t.href}
                    onClick={(e) => e.stopPropagation()}
                    className="text-crimson-500 hover:text-white font-bold transition-colors"
                  >
                    Lanzar →
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Sticky Inspection Console */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 border border-crimson-600/60 bg-void-800 p-6 space-y-5 shadow-[0_0_30px_rgba(220,38,38,0.14)] animate-fade-in-up" key={activeTool.id}>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-800">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-xs px-2.5 py-1 bg-crimson-600 text-void-900">
                {activeTool.num}
              </span>
              <span className="text-[11px] font-mono uppercase tracking-widest text-crimson-500">
                {activeTool.impactTag}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-neutral-400 whitespace-nowrap">
              <Clock className="w-3 h-3 text-crimson-500" /> ~{activeTool.estTime}
            </span>
          </div>

          <div>
            <h3 className="font-display font-bold text-xl text-white uppercase tracking-tight">
              {activeTool.title}
            </h3>
            <p className="text-sm text-neutral-300 mt-2 leading-relaxed">{activeTool.hook}</p>
          </div>

          <div className="bg-void-900 border-l-2 border-crimson-600 px-4 py-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-crimson-500 font-bold">
              <FileDown className="w-3.5 h-3.5" /> Entregable que te llevas
            </div>
            <div className="text-xs text-white font-semibold">{activeTool.deliverable}</div>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
              Cómo funciona en 3 pasos
            </div>
            <ol className="space-y-2">
              {activeTool.steps.map((st, idx) => (
                <li key={st} className="flex items-start gap-2.5 text-xs text-neutral-300 leading-relaxed">
                  <span className="font-mono font-bold text-crimson-500 shrink-0">0{idx + 1}.</span>
                  <span>{st}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-900 text-center">
            <div className="bg-void-900 border border-neutral-800 p-2.5">
              <div className="text-[9px] font-mono uppercase text-neutral-500">Tiempo usado dentro</div>
              <div className="font-mono font-bold text-sm text-white tabular-nums mt-0.5">
                {formatFocusTime(activeInnerTime)}
              </div>
            </div>
            <div className="bg-void-900 border border-neutral-800 p-2.5">
              <div className="text-[9px] font-mono uppercase text-neutral-500">
                {activeTool.id === "checklists" ? "Progreso 508 MG" : "Privacidad"}
              </div>
              <div className="font-mono font-bold text-sm text-crimson-500 mt-0.5">
                {activeTool.id === "checklists" ? `${checklistAnswered}/508 (${checklistPct}%)` : "100% Local"}
              </div>
            </div>
          </div>

          <div className="pt-1 pl-1">
            <a href={activeTool.href} className="glitch-btn w-full py-3.5 px-5 text-xs">
              <span className="glitch-label">
                Abrir {activeTool.title} <ArrowRight className="w-4 h-4" />
              </span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
