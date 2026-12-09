import React, { useMemo, useState } from "react";
import { Clock, RotateCcw, X } from "lucide-react";
import {
  clearAllFocusTimes,
  formatFocusTime,
  getAllFocusBreakdown,
  useFocusTimer,
} from "../lib/useFocusTimer";

interface Props {
  currentPath: string;
}

function normalizeScope(path: string): { scopeKey: string; label: string } {
  const clean = (path || "/").replace(/\/+$/, "") || "/";
  if (clean === "/") return { scopeKey: "page:/", label: "Inicio" };
  if (clean === "/guias") return { scopeKey: "page:/guias", label: "Catálogo Módulos" };
  if (clean.startsWith("/guias/")) {
    const m = clean.match(/\/guias\/(\d{2})/);
    return { scopeKey: m ? `page:guia-${m[1]}` : `page:${clean}`, label: m ? `Módulo ${m[1]}` : "Módulo" };
  }
  if (clean === "/herramientas") return { scopeKey: "page:/herramientas", label: "Herramientas" };
  if (clean === "/herramientas/clasificador") return { scopeKey: "page:/herramientas/clasificador", label: "Clasificador RIA" };
  if (clean === "/herramientas/checklists") return { scopeKey: "page:/herramientas/checklists", label: "12 Checklists" };
  if (clean === "/herramientas/matriz-riesgos") return { scopeKey: "page:/herramientas/matriz-riesgos", label: "Matriz Art. 9" };
  if (clean === "/herramientas/plazos") return { scopeKey: "page:/herramientas/plazos", label: "Plazos Art. 73" };
  if (clean === "/herramientas/notificacion") return { scopeKey: "page:/herramientas/notificacion", label: "Notificador AESIA/UE" };
  if (clean === "/herramientas/mcp") return { scopeKey: "page:/herramientas/mcp", label: "MCP IDE" };
  if (clean === "/puntos-ciegos") return { scopeKey: "page:/puntos-ciegos", label: "Puntos Ciegos" };
  if (clean === "/casos") return { scopeKey: "page:/casos", label: "5 Casos Patrón" };
  if (clean === "/descargas") return { scopeKey: "page:/descargas", label: "Descargas" };
  if (clean === "/sobre-mi") return { scopeKey: "page:/sobre-mi", label: "fenix.ninja" };
  return { scopeKey: `page:${clean}`, label: clean };
}

function prettyScopeLabel(scopeKey: string): { label: string; href: string } {
  if (scopeKey === "page:/") return { label: "Inicio", href: "/" };
  if (scopeKey === "page:/guias") return { label: "Catálogo Módulos", href: "/guias" };
  if (scopeKey.startsWith("page:guia-")) {
    const num = scopeKey.replace("page:guia-", "");
    return { label: `Módulo ${num}`, href: "/guias" };
  }
  if (scopeKey.startsWith("guia-")) {
    const num = scopeKey.replace("guia-", "");
    return { label: `Lectura Módulo ${num}`, href: "/guias" };
  }
  if (scopeKey === "home-tabs") return { label: "Panel Inicio", href: "/" };
  if (scopeKey.startsWith("page:/")) {
    const p = scopeKey.replace("page:", "");
    return { label: normalizeScope(p).label, href: p };
  }
  return { label: scopeKey, href: "/" };
}

export default function GlobalFocusHud({ currentPath }: Props) {
  const { scopeKey, label } = useMemo(() => normalizeScope(currentPath), [currentPath]);
  const { totalSeconds: pageSeconds, isLive, colonVisible } = useFocusTimer(scopeKey, "active", ["active"]);
  const [open, setOpen] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  const summary = useMemo(() => {
    void pageSeconds;
    void resetTick;
    const raw = getAllFocusBreakdown();
    const pageOnly = raw.scopes.filter((s) => s.scopeKey.startsWith("page:"));
    const grandTotal = pageOnly.reduce((acc, s) => acc + s.seconds, 0);
    return {
      grandTotal: Math.max(grandTotal, pageSeconds),
      topPages: pageOnly.slice(0, 5),
    };
  }, [pageSeconds, resetTick]);

  const handleReset = () => {
    clearAllFocusTimes();
    setResetTick((n) => n + 1);
    window.location.reload();
  };

  const [minsStr, secsStr] = formatFocusTime(pageSeconds).split(":");

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 border px-2.5 py-1.5 transition-colors cursor-pointer select-none whitespace-nowrap shrink-0 ${
          open
            ? "border-crimson-600 bg-crimson-600/15 text-white"
            : "border-neutral-800 bg-void-800 hover:border-crimson-600/70 text-neutral-300"
        }`}
        title={`Tiempo en foco en ${label} (clic para ver telemetría global)`}
      >
        <span className={`w-1.5 h-1.5 shrink-0 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
        <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 hidden 2xl:inline">
          {isLive ? "FOCUS" : "PAUSA"}
        </span>
        <span className="text-[11px] font-mono font-bold tabular-nums text-white tracking-wider whitespace-nowrap">
          {minsStr}
          <span className={`transition-opacity duration-150 ${isLive && !colonVisible ? "opacity-25" : "opacity-100"}`}>:</span>
          {secsStr}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 border border-crimson-600/60 bg-void-900 p-4 shadow-[0_0_30px_rgba(220,38,38,0.22)] z-50 space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-800">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-crimson-500 font-bold">
              <Clock className="w-3.5 h-3.5" /> TELEMETRÍA DE FOCO
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-neutral-500 hover:text-white cursor-pointer"
              aria-label="Cerrar telemetría"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="border border-neutral-800 bg-void-800 p-2.5">
              <div className="text-[9px] font-mono uppercase text-neutral-500 truncate">{label}</div>
              <div className="font-mono font-bold text-base tabular-nums text-white mt-0.5">
                {formatFocusTime(pageSeconds)}
              </div>
            </div>
            <div className="border border-crimson-600/40 bg-crimson-600/10 p-2.5">
              <div className="text-[9px] font-mono uppercase text-crimson-400">TOTAL WEB</div>
              <div className="font-mono font-bold text-base tabular-nums text-crimson-400 mt-0.5">
                {formatFocusTime(summary.grandTotal)}
              </div>
            </div>
          </div>

          {summary.topPages.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="text-[9px] font-mono uppercase tracking-widest text-neutral-500">
                Top secciones visitadas
              </div>
              {summary.topPages.map((entry) => {
                const info = prettyScopeLabel(entry.scopeKey);
                const pct = summary.grandTotal > 0 ? Math.max(6, Math.round((entry.seconds / summary.grandTotal) * 100)) : 0;
                return (
                  <a
                    key={entry.scopeKey}
                    href={info.href}
                    className="block group"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-neutral-300 group-hover:text-crimson-400 truncate">{info.label}</span>
                      <span className="text-neutral-400 tabular-nums ml-2">{formatFocusTime(entry.seconds)}</span>
                    </div>
                    <div className="h-1 w-full bg-neutral-900 mt-0.5 overflow-hidden">
                      <div className="h-full bg-crimson-600/80" style={{ width: `${pct}%` }} />
                    </div>
                  </a>
                );
              })}
            </div>
          )}

          <div className="pt-2 border-t border-neutral-900 flex items-center justify-between text-[10px] font-mono text-neutral-500">
            <span>100% local · sin tracking</span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-neutral-400 hover:text-crimson-400 uppercase cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
