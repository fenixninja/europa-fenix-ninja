import React, { useEffect, useMemo, useState } from "react";
import { Activity, ShieldCheck, FileDown, Trash2, Cpu } from "lucide-react";
import {
  clearAllFocusTimes,
  formatFocusTime,
  getAllFocusBreakdown,
  type ScopeFocusEntry,
} from "../lib/useFocusTimer";
import { CHECKLIST_STORAGE_KEY, readGuideProgressMap } from "../lib/radarProgress";
import { downloadExecutiveReportMd } from "../lib/executiveReport";
import FenixMicroViz from "./FenixMicroViz";

const DOWNLOADED_KEY = "fenix_downloaded_assets_v1";

function prettifyScope(key: string): string {
  if (key === "page:/" || key === "home-command-tabs") return "Inicio / Radar";
  if (key === "page:/guias" || key === "catalog-cards") return "Catálogo Guías / Casos";
  if (key === "page:/herramientas" || key === "tools-hub-cards") return "Arsenal Herramientas";
  if (key === "page:/puntos-ciegos") return "Puntos Ciegos";
  if (key === "page:/casos") return "Casos Reales";
  if (key === "page:/descargas" || key === "downloads-vault") return "Bóveda Descargas";
  if (key === "page:/sobre-mi") return "Fenix (Sobre mí)";
  if (key === "tool-classifier" || key === "page:/herramientas/clasificador") return "Clasificador RIA";
  if (key === "tool-checklists" || key === "page:/herramientas/checklists") return "Autoevaluador L1–L9";
  if (key === "tool-risk-matrix" || key === "page:/herramientas/matriz-riesgos") return "Matriz Riesgos 5×5";
  if (key === "tool-deadlines" || key === "page:/herramientas/plazos") return "Calculadora Plazos";
  if (key === "tool-notification" || key === "page:/herramientas/notificacion") return "Notificador AESIA/UE";
  if (key === "tool-mcp" || key === "page:/herramientas/mcp") return "Servidor MCP IDE";
  if (key.startsWith("guia-")) return `Módulo ${key.replace("guia-", "")}`;
  if (key.startsWith("page:/guias/")) {
    const m = key.match(/\/guias\/(\d{2})/);
    return m ? `Módulo ${m[1]}` : "Módulo RIA";
  }
  if (key.startsWith("alerts:") || key.startsWith("alerts-")) return "Escáner Puntos Ciegos";
  return key.replace(/^page:/, "");
}

function classifyCategory(key: string): "guides" | "tools" | "risks" | "other" {
  if (key.includes("tool-") || key.includes("/herramientas")) return "tools";
  if (key.includes("puntos-ciegos") || key.startsWith("alerts:") || key.startsWith("alerts-") || key.includes("/casos")) return "risks";
  if (key.startsWith("guia-") || key.includes("/guias") || key === "catalog-cards") return "guides";
  return "other";
}

interface TelemetrySnapshot {
  grandTotal: number;
  topScopes: { label: string; seconds: number; category: "guides" | "tools" | "risks" | "other" }[];
  categories: { id: "guides" | "tools" | "risks" | "other"; label: string; seconds: number; color: string }[];
  guidesMastered: number;
  checklistsAnswered: number;
  downloadsCount: number;
  alertsTriaged: number;
}

function readSnapshot(): TelemetrySnapshot {
  const { grandTotal, scopes } = getAllFocusBreakdown();

  // Merge duplicate pretty labels
  const merged = new Map<string, { label: string; seconds: number; category: "guides" | "tools" | "risks" | "other" }>();
  const catTotals = { guides: 0, tools: 0, risks: 0, other: 0 };

  for (const s of scopes as ScopeFocusEntry[]) {
    const cat = classifyCategory(s.scopeKey);
    catTotals[cat] += s.seconds;
    const label = prettifyScope(s.scopeKey);
    const prev = merged.get(label);
    if (prev) {
      prev.seconds += s.seconds;
    } else {
      merged.set(label, { label, seconds: s.seconds, category: cat });
    }
  }

  const topScopes = Array.from(merged.values())
    .sort((a, b) => b.seconds - a.seconds)
    .slice(0, 6);

  // Guides mastered
  const gp = readGuideProgressMap();
  const guidesMastered = Object.values(gp).filter((r) => r.readDone || r.quizDone || r.audioDone).length;

  // Checklists answered
  let checklistsAnswered = 0;
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, { maturity?: string }>;
      checklistsAnswered = Object.values(parsed).filter((v) => Boolean(v?.maturity)).length;
    }
  } catch {
    // Ignore
  }

  // Downloads count
  let downloadsCount = 0;
  try {
    const raw = localStorage.getItem(DOWNLOADED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) downloadsCount = parsed.length;
    }
  } catch {
    // Ignore
  }

  // Alerts triaged across all europa_fenix_alerts_* keys
  let alertsTriaged = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith("europa_fenix_alerts_")) continue;
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, string>;
      alertsTriaged += Object.values(parsed).filter((v) => v === "affected" || v === "covered").length;
    }
  } catch {
    // Ignore
  }

  return {
    grandTotal,
    topScopes,
    categories: [
      { id: "guides", label: "Guías", seconds: catTotals.guides, color: "#EF4444" },
      { id: "tools", label: "Herramientas", seconds: catTotals.tools, color: "#22C55E" },
      { id: "risks", label: "Riesgos y Casos", seconds: catTotals.risks, color: "#F59E0B" },
      { id: "other", label: "Inicio y Otros", seconds: catTotals.other, color: "#A3A3A3" },
    ],
    guidesMastered,
    checklistsAnswered,
    downloadsCount,
    alertsTriaged,
  };
}

export default function VisitorTelemetryPanel() {
  const [snap, setSnap] = useState<TelemetrySnapshot>(() => ({
    grandTotal: 0,
    topScopes: [],
    categories: [
      { id: "guides", label: "Guías y Lectura", seconds: 0, color: "#EF4444" },
      { id: "tools", label: "Herramientas", seconds: 0, color: "#22C55E" },
      { id: "risks", label: "Riesgos y Casos", seconds: 0, color: "#F59E0B" },
      { id: "other", label: "Inicio y Descargas", seconds: 0, color: "#737373" },
    ],
    guidesMastered: 0,
    checklistsAnswered: 0,
    downloadsCount: 0,
    alertsTriaged: 0,
  }));
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    setSnap(readSnapshot());
    const id = window.setInterval(() => setSnap(readSnapshot()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const detectedProfile = useMemo(() => {
    const byId = Object.fromEntries(snap.categories.map((c) => [c.id, c.seconds])) as Record<string, number>;
    if (snap.checklistsAnswered >= 5 || byId.tools > byId.guides && byId.tools > 20) return "AUDITOR EN ACCIÓN";
    if (byId.risks > 20 && byId.risks >= byId.guides) return "PERFIL CIBER / RIESGOS";
    if (byId.guides > 25) return "ARQUITECTO / COMPLIANCE";
    return "EXPLORADOR RIA";
  }, [snap]);

  const handleReset = () => {
    clearAllFocusTimes();
    setSnap(readSnapshot());
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 1800);
  };

  // Donut SVG geometry
  const totalCatSec = snap.categories.reduce((a, b) => a + b.seconds, 0);
  const r = 54;
  const circ = 2 * Math.PI * r;
  let offsetAcc = 0;

  const activeHover = snap.categories.find((c) => c.id === hoveredCat) || null;
  const maxScopeSec = Math.max(1, snap.topScopes[0]?.seconds || 1);

  const guidesPct = Math.round((snap.guidesMastered / 16) * 100);
  const checklistsPct = Math.min(100, Math.round((snap.checklistsAnswered / 508) * 100));
  const downloadsPct = Math.round((snap.downloadsCount / 29) * 100);
  const alertsPct = Math.min(100, Math.round((snap.alertsTriaged / 14) * 100));

  return (
    <section className="border border-crimson-600/50 bg-void-800 p-6 sm:p-8 space-y-6 shadow-[0_0_30px_rgba(220,38,38,0.12)]">
      {/* Header Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-neutral-800">
        <div>
          <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-crimson-500">
            <span className="w-2 h-2 bg-crimson-500 animate-pulse" />
            TU CAJA NEGRA DE SESIÓN // 100% LOCAL EN TU NAVEGADOR
          </div>
          <h2 className="font-display font-bold text-lg sm:text-xl text-white uppercase tracking-tight mt-1">
            Tu Actividad y Foco en <span className="text-gradient-crimson">europa.fenix.ninja</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="border border-neutral-800 bg-void-900 px-3.5 py-2 text-right">
            <div className="text-[9px] font-mono uppercase text-neutral-500">PERFIL DETECTADO</div>
            <div className="text-xs font-mono font-bold text-crimson-400 inline-flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" /> {detectedProfile}
            </div>
          </div>
          <div className="border border-crimson-600/40 bg-void-900 px-3.5 py-2 text-right">
            <div className="text-[9px] font-mono uppercase text-neutral-500">TIEMPO TOTAL EN FOCO</div>
            <div className="font-display font-bold text-base text-white tabular-nums">
              {formatFocusTime(snap.grandTotal)}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Visual Telemetry: Tactical Donut SVG + Top 6 Horizontal Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Donut SVG Stacked Cleanly (Zero Overflow) */}
        <div className="lg:col-span-5 border border-neutral-800 bg-void-900 p-5 flex flex-col items-center justify-between gap-4 overflow-hidden">
          <div className="w-full flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-neutral-500">
            <span>Distribución de atención</span>
            <span className="text-crimson-500">RADIAL</span>
          </div>

          <div className="relative shrink-0 my-1">
            <svg viewBox="0 0 160 160" className="w-40 h-40" aria-label="Distribución de tiempo por área">
              {/* Outer subtle tactical ring */}
              <circle cx="80" cy="80" r="68" fill="none" stroke="#1F1F1F" strokeWidth="1" strokeDasharray="3 4" />
              {/* Base track */}
              <circle cx="80" cy="80" r={r} fill="none" stroke="#1A1A1A" strokeWidth="13" />
              {/* Inner dashed telemetry ring */}
              <circle cx="80" cy="80" r="41" fill="none" stroke="#262626" strokeWidth="1" strokeDasharray="2 4" />
              {totalCatSec > 0 &&
                snap.categories.map((cat) => {
                  if (cat.seconds <= 0) return null;
                  const frac = cat.seconds / totalCatSec;
                  const rawLen = frac * circ;
                  const gap = snap.categories.filter((c) => c.seconds > 0).length > 1 ? 4 : 0;
                  const segLen = Math.max(2, rawLen - gap);
                  const dashArray = `${segLen} ${circ - segLen}`;
                  const dashOffset = -offsetAcc;
                  offsetAcc += rawLen;
                  const isHov = hoveredCat === cat.id;
                  return (
                    <circle
                      key={cat.id}
                      cx="80"
                      cy="80"
                      r={r}
                      fill="none"
                      stroke={cat.color}
                      strokeOpacity={hoveredCat && !isHov ? 0.28 : 0.85}
                      strokeWidth={isHov ? 16 : 13}
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      transform="rotate(-90 80 80)"
                      className="transition-all duration-300 cursor-pointer"
                      onMouseEnter={() => setHoveredCat(cat.id)}
                      onMouseLeave={() => setHoveredCat(null)}
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
              <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 truncate max-w-[82px]">
                {activeHover ? activeHover.label : "TOTAL"}
              </span>
              <span className="font-display font-bold text-xs text-white tabular-nums mt-0.5">
                {activeHover ? formatFocusTime(activeHover.seconds) : formatFocusTime(totalCatSec)}
              </span>
            </div>
          </div>

          <div className="w-full space-y-1.5 pt-2 border-t border-neutral-800/80">
            {snap.categories.map((cat) => {
              const pct = totalCatSec > 0 ? Math.round((cat.seconds / totalCatSec) * 100) : 0;
              const isHov = hoveredCat === cat.id;
              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => setHoveredCat(cat.id)}
                  onMouseLeave={() => setHoveredCat(null)}
                  className={`flex items-center justify-between gap-2 text-[11px] font-mono cursor-pointer px-2 py-1 transition-colors ${
                    isHov ? "bg-void-800 text-white" : "text-neutral-300"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 shrink-0 border border-neutral-900"
                      style={{ backgroundColor: cat.color, opacity: 0.85 }}
                    />
                    <span className="truncate">{cat.label}</span>
                  </span>
                  <span className="text-neutral-400 tabular-nums shrink-0 whitespace-nowrap">
                    <strong className="text-white">{pct}%</strong> · {formatFocusTime(cat.seconds)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Horizontal Bars: Top 6 Zones */}
        <div className="lg:col-span-7 border border-neutral-800 bg-void-900 p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 inline-flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" /> Top 6 zonas donde has puesto el foco
            </span>
            <span className="text-[10px] font-mono text-neutral-500">ACTUALIZACIÓN EN VIVO</span>
          </div>

          {snap.topScopes.length === 0 ? (
            <p className="text-xs text-neutral-400 py-6 text-center font-mono">
              Empieza a explorar guías o herramientas y aquí aparecerá tu mapa de foco en tiempo real.
            </p>
          ) : (
            <div className="space-y-2.5">
              {snap.topScopes.map((sc, idx) => {
                const widthPct = Math.max(8, Math.round((sc.seconds / maxScopeSec) * 100));
                const barColor =
                  sc.category === "tools"
                    ? "#22C55E"
                    : sc.category === "risks"
                      ? "#F59E0B"
                      : sc.category === "guides"
                        ? "#EF4444"
                        : "#737373";
                return (
                  <div key={sc.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-neutral-200 truncate">
                        <span className="text-neutral-600 mr-1.5">0{idx + 1}.</span>
                        {sc.label}
                      </span>
                      <span className="text-white font-bold tabular-nums shrink-0">
                        {formatFocusTime(sc.seconds)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-void-800 border border-neutral-800 overflow-hidden">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: barColor,
                          opacity: 0.68,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 4 Micro-Rings Real Progress Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Módulos avanzados", value: `${snap.guidesMastered}/16`, pct: guidesPct },
          { label: "Medidas L1–L9", value: `${snap.checklistsAnswered}/508`, pct: checklistsPct },
          { label: "Descargas paquete", value: `${snap.downloadsCount}/29`, pct: downloadsPct },
          { label: "P. Ciegos triados", value: `${snap.alertsTriaged} rev.`, pct: alertsPct },
        ].map((item) => (
          <div
            key={item.label}
            className="fenix-reticle border border-neutral-800 bg-void-900 p-3.5 flex items-center gap-3"
          >
            <FenixMicroViz variant="ring" value={item.pct} />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-neutral-500 truncate">{item.label}</div>
              <div className="font-display font-bold text-sm text-white tabular-nums mt-0.5">{item.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Actions + Privacy Badge */}
      <div className="pt-4 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-green-400">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          0 KB enviados a servidores · Todos estos gráficos viven únicamente en tu navegador
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadExecutiveReportMd}
            className="inline-flex items-center gap-1.5 border border-crimson-600 bg-crimson-600 hover:bg-crimson-500 px-3.5 py-2 text-[11px] font-mono uppercase font-bold text-white transition-colors cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" /> Descargar Informe Global .MD
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 border border-neutral-800 bg-void-900 hover:border-crimson-600 px-3 py-2 text-[11px] font-mono uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> {resetDone ? "Telemetría reiniciada" : "Borrar tiempos locales"}
          </button>
        </div>
      </div>
    </section>
  );
}
