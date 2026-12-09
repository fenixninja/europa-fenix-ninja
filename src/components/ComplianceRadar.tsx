import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Crosshair, ShieldAlert, Zap, RotateCcw, X, Download, ClipboardCheck } from "lucide-react";
import {
  RADAR_AXES,
  computeLiveRadarScores,
  saveExpressRadar,
} from "../lib/radarProgress";
import { downloadExecutiveReportMd } from "../lib/executiveReport";

export interface RadarPreset {
  id: string;
  label: string;
  summary: string;
  values: Record<string, number>;
}

const PRESETS: RadarPreset[] = [
  {
    id: "llm",
    label: "Startup LLM",
    summary: "Agentes, chatbots y RAG en producción: suelen fallar en Ciberseguridad IA (prompt injection) y Transparencia Art. 50.",
    values: { riesgos: 45, datos: 52, transparencia: 30, supervision: 48, ciberseguridad: 24, logs: 38 },
  },
  {
    id: "rrhh",
    label: "SaaS RRHH",
    summary: "Alto Riesgo Anexo III.4 (selección y promociones): brechas críticas en sesgos de Datos (Art. 10) y Supervisión Humana.",
    values: { riesgos: 58, datos: 26, transparencia: 62, supervision: 32, ciberseguridad: 64, logs: 50 },
  },
  {
    id: "salud",
    label: "Salud / Crítico",
    summary: "Anexo I.A (MDR) o infraestructura crítica: alta madurez técnica, pero presión extrema en Incidentes 2/10/15 días y Anexo IV.",
    values: { riesgos: 78, datos: 72, transparencia: 68, supervision: 74, ciberseguridad: 66, logs: 42 },
  },
];

const EXPRESS_LEVELS = [
  { label: "Nada", score: 0 },
  { label: "En marcha", score: 35 },
  { label: "Parcial", score: 70 },
  { label: "Auditado", score: 100 },
];

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

export default function ComplianceRadar() {
  const [activeMode, setActiveMode] = useState<string>("llm");
  const [hoveredAxis, setHoveredAxis] = useState<string | null>(null);
  const [realValues, setRealValues] = useState<Record<string, number>>({
    riesgos: 0,
    datos: 0,
    transparencia: 0,
    supervision: 0,
    ciberseguridad: 0,
    logs: 0,
  });
  const [hasRealProgress, setHasRealProgress] = useState(false);

  // Express 60s Diagnostic state
  const [expressOpen, setExpressOpen] = useState(false);
  const [expressStep, setExpressStep] = useState(0);
  const [draftValues, setDraftValues] = useState<Record<string, number>>({
    riesgos: 10,
    datos: 10,
    transparencia: 10,
    supervision: 10,
    ciberseguridad: 10,
    logs: 10,
  });

  useEffect(() => {
    const sync = () => {
      const { values, hasData } = computeLiveRadarScores();
      setRealValues(values);
      setHasRealProgress(hasData);
    };
    sync();
    window.addEventListener("guide-progress-updated", sync);
    return () => window.removeEventListener("guide-progress-updated", sync);
  }, []);

  const startExpress = () => {
    setActiveMode("real");
    setExpressStep(0);
    setDraftValues({
      riesgos: realValues.riesgos || 10,
      datos: realValues.datos || 10,
      transparencia: realValues.transparencia || 10,
      supervision: realValues.supervision || 10,
      ciberseguridad: realValues.ciberseguridad || 10,
      logs: realValues.logs || 10,
    });
    setExpressOpen(true);
  };

  const answerExpress = (score: number) => {
    const axis = RADAR_AXES[expressStep];
    const nextDraft = { ...draftValues, [axis.id]: score };
    setDraftValues(nextDraft);

    if (expressStep + 1 < RADAR_AXES.length) {
      setExpressStep(expressStep + 1);
    } else {
      saveExpressRadar(nextDraft);
      const { values } = computeLiveRadarScores();
      setRealValues(values);
      setHasRealProgress(true);
      setExpressOpen(false);
      setActiveMode("real");
    }
  };

  const currentValues = useMemo(() => {
    if (expressOpen) return draftValues;
    if (activeMode === "real") return realValues;
    const preset = PRESETS.find((p) => p.id === activeMode) || PRESETS[0];
    return preset.values;
  }, [expressOpen, draftValues, activeMode, realValues]);

  const activePreset = PRESETS.find((p) => p.id === activeMode);

  const weakestAxis = useMemo(() => {
    let best = RADAR_AXES[0];
    let minVal = currentValues[best.id] ?? 0;
    for (const ax of RADAR_AXES) {
      const v = currentValues[ax.id] ?? 0;
      if (v < minVal) {
        minVal = v;
        best = ax;
      }
    }
    return { axis: best, score: minVal };
  }, [currentValues]);

  const avgScore = useMemo(() => {
    const vals = RADAR_AXES.map((a) => currentValues[a.id] ?? 0);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [currentValues]);

  // SVG geometry
  const size = 310;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 94;
  const rings = [25, 50, 75, 100];
  const getAxisAngle = (idx: number) => -Math.PI / 2 + (idx * 2 * Math.PI) / RADAR_AXES.length;

  const polygonPoints = RADAR_AXES.map((ax, idx) => {
    const val = Math.max(8, currentValues[ax.id] ?? 0);
    const pt = polarToCartesian(cx, cy, (val / 100) * maxR, getAxisAngle(idx));
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(" ");

  const currentExpressAxis = RADAR_AXES[expressStep];

  return (
    <div className="border border-crimson-600/50 bg-void-800 p-5 space-y-4 shadow-[0_0_30px_rgba(220,38,38,0.14)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2 min-w-0">
          <Crosshair className="w-4 h-4 text-crimson-500 animate-pulse shrink-0" />
          <div className="min-w-0">
            <div className="font-display font-bold text-xs uppercase tracking-widest text-white truncate">
              Radar de Cumplimiento RIA
            </div>
            <div className="text-[10px] font-mono text-neutral-500 uppercase truncate">
              {expressOpen
                ? `DIAGNÓSTICO EXPRESS // EJE ${expressStep + 1} DE 6`
                : activeMode === "real"
                  ? "TU HUELLA REAL // 100% LOCAL"
                  : "SIMULACIÓN DE BRECHAS // CLIC EN EJES"}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0 space-y-1">
          <div className="flex items-baseline justify-end gap-1.5">
            <span className="font-display font-bold text-lg text-crimson-500 leading-none tabular-nums">{avgScore}%</span>
            <span className="text-[9px] font-mono uppercase text-neutral-500">MADUREZ</span>
          </div>
          {/* 6-Pillar Micro-LED Status Strip */}
          <div className="flex items-center justify-end gap-1" title="Estado LED de los 6 pilares">
            {RADAR_AXES.map((ax) => {
              const v = currentValues[ax.id] ?? 0;
              const col = v >= 70 ? "bg-green-500" : v >= 40 ? "bg-amber-500" : "bg-crimson-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]";
              return <span key={ax.id} className={`w-2.5 h-1.5 ${col} transition-colors duration-300`} title={`${ax.label}: ${v}%`} />;
            })}
          </div>
        </div>
      </div>

      {/* Mode Switcher — Split-Channel Spotlight Dock */}
      <div
        data-spotlight-dock
        className="fenix-spotlight grid grid-cols-4 border border-neutral-800 bg-void-900 divide-x divide-neutral-800"
      >
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setExpressOpen(false);
              setActiveMode(p.id);
            }}
            className={`relative z-10 px-2 py-2 text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer truncate ${
              !expressOpen && activeMode === p.id
                ? "bg-crimson-600 text-white font-bold shadow-[0_0_16px_rgba(220,38,38,0.4)]"
                : "text-neutral-400 hover:bg-crimson-600/15 hover:text-white"
            }`}
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setExpressOpen(false);
            setActiveMode("real");
          }}
          className={`relative z-10 px-2 py-2 text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer truncate ${
            expressOpen || activeMode === "real"
              ? "bg-white text-void-900 font-bold"
              : "text-neutral-400 hover:bg-white/10 hover:text-white"
          }`}
          title="Tu estado real guardado en este navegador"
        >
          Mi Estado
        </button>
      </div>

      {/* Interactive SVG Radar */}
      <div className="flex justify-center">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[290px] h-auto select-none overflow-visible"
          role="img"
          aria-label="Gráfico de radar de madurez en los 6 pilares del EU AI Act"
        >
          <defs>
            <filter id="crimson-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="radar-sweep-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
            </linearGradient>
            <clipPath id="radar-hex-clip">
              <polygon
                points={RADAR_AXES.map((_, idx) => {
                  const p = polarToCartesian(cx, cy, maxR, getAxisAngle(idx));
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                }).join(" ")}
              />
            </clipPath>
          </defs>

          {/* Rotating 360° Tactical Sonar Sweep clipped inside hexagon */}
          <g clipPath="url(#radar-hex-clip)">
            <g
              className="animate-[spin_9s_linear_infinite]"
              style={{ transformOrigin: `${cx}px ${cy}px` }}
            >
              <path
                d={`M ${cx} ${cy} L ${cx} ${cy - maxR} A ${maxR} ${maxR} 0 0 1 ${cx + maxR * 0.78} ${cy - maxR * 0.62} Z`}
                fill="url(#radar-sweep-grad)"
              />
              <line x1={cx} y1={cy} x2={cx} y2={cy - maxR} stroke="#EF4444" strokeOpacity="0.6" strokeWidth="1.2" />
            </g>
          </g>

          {rings.map((ring) => {
            const pts = RADAR_AXES.map((_, idx) => {
              const p = polarToCartesian(cx, cy, (ring / 100) * maxR, getAxisAngle(idx));
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(" ");
            return (
              <polygon
                key={ring}
                points={pts}
                fill="none"
                stroke={ring === 100 ? "#404040" : ring === 50 ? "#DC2626" : "#262626"}
                strokeOpacity={ring === 50 ? "0.38" : "1"}
                strokeDasharray={ring === 50 ? "3 3" : undefined}
                strokeWidth={ring === 100 ? "1.2" : "0.9"}
              />
            );
          })}

          {RADAR_AXES.map((ax, idx) => {
            const end = polarToCartesian(cx, cy, maxR, getAxisAngle(idx));
            const isExpressFocus = expressOpen && currentExpressAxis.id === ax.id;
            return (
              <line
                key={ax.id}
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke={isExpressFocus || hoveredAxis === ax.id ? "#EF4444" : "#262626"}
                strokeWidth={isExpressFocus || hoveredAxis === ax.id ? "1.8" : "0.9"}
              />
            );
          })}

          <polygon
            points={polygonPoints}
            fill="rgba(220, 38, 38, 0.28)"
            stroke="#EF4444"
            strokeWidth="2"
            filter="url(#crimson-glow)"
            className="transition-all duration-500 ease-out"
          />

          {RADAR_AXES.map((ax, idx) => {
            const angle = getAxisAngle(idx);
            const val = currentValues[ax.id] ?? 0;
            const nodePt = polarToCartesian(cx, cy, (Math.max(8, val) / 100) * maxR, angle);
            const labelPt = polarToCartesian(cx, cy, maxR + 26, angle);
            const isWeak = !expressOpen && weakestAxis.axis.id === ax.id;
            const isFocus = (expressOpen && currentExpressAxis.id === ax.id) || hoveredAxis === ax.id;

            return (
              <a
                key={ax.id}
                href={ax.href}
                onMouseEnter={() => setHoveredAxis(ax.id)}
                onMouseLeave={() => setHoveredAxis(null)}
                className="cursor-pointer group"
              >
                {isWeak && (
                  <circle
                    cx={nodePt.x}
                    cy={nodePt.y}
                    r={10}
                    fill="#EF4444"
                    fillOpacity="0.28"
                    className="animate-pulse"
                  />
                )}
                <circle
                  cx={nodePt.x}
                  cy={nodePt.y}
                  r={isFocus || isWeak ? 5.5 : 3.5}
                  fill={isFocus || isWeak ? "#FFFFFF" : "#EF4444"}
                  stroke="#DC2626"
                  strokeWidth="1.5"
                  className="transition-all duration-300"
                />
                <text
                  x={labelPt.x}
                  y={labelPt.y - 2}
                  textAnchor="middle"
                  className={`text-[9.5px] font-mono font-bold uppercase tracking-wider ${
                    isFocus ? "fill-crimson-400" : "fill-white group-hover:fill-crimson-400"
                  }`}
                >
                  {ax.label}
                </text>
                <text
                  x={labelPt.x}
                  y={labelPt.y + 9}
                  textAnchor="middle"
                  className={`text-[8.5px] font-mono ${isWeak || isFocus ? "fill-crimson-500 font-bold" : "fill-neutral-500"}`}
                >
                  {val}% · {ax.shortRef}
                </text>
              </a>
            );
          })}
        </svg>
      </div>

      {/* Inline 60-Second Express Diagnostic OR Insight/CTA Panel */}
      {expressOpen ? (
        <div className="bg-void-900 border border-crimson-600/60 p-3.5 space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 font-bold">
              0{expressStep + 1}/06 // {currentExpressAxis.label} ({currentExpressAxis.shortRef})
            </span>
            <button
              type="button"
              onClick={() => setExpressOpen(false)}
              className="text-neutral-500 hover:text-white cursor-pointer"
              aria-label="Cerrar diagnóstico express"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs font-semibold text-white leading-snug">
            {currentExpressAxis.expressQuestion}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {EXPRESS_LEVELS.map((lvl) => (
              <button
                key={lvl.label}
                type="button"
                onClick={() => answerExpress(lvl.score)}
                className="border border-neutral-800 bg-void-800 hover:border-crimson-600 hover:bg-crimson-600 hover:text-white px-2 py-2 text-[11px] font-mono uppercase text-neutral-200 transition-colors cursor-pointer"
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>
      ) : activeMode === "real" && !hasRealProgress ? (
        <div className="bg-void-900 border border-crimson-600/50 p-4 space-y-3 text-center">
          <p className="text-xs text-neutral-300 leading-relaxed">
            <strong className="text-white">Mi Estado</strong> muestra tu madurez real en el EU AI Act. Empieza rellenando los 12 checklists oficiales o haz el diagnóstico rápido de 60 segundos.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              href="/herramientas/checklists"
              className="glitch-btn flex-1 py-2.5 px-4 text-xs"
            >
              <span className="glitch-label">
                <ClipboardCheck className="w-3.5 h-3.5" /> Rellenar Checklists
              </span>
            </a>
            <button
              type="button"
              onClick={startExpress}
              className="inline-flex items-center justify-center gap-1.5 border border-crimson-600/60 bg-crimson-600/10 hover:bg-crimson-600 px-3.5 py-2.5 text-xs font-mono uppercase font-bold text-crimson-400 hover:text-white transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" /> Test 60s
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-void-900 border-l-2 border-crimson-600 px-3.5 py-2.5 space-y-2.5">
          <p className="text-[11px] text-neutral-300 leading-relaxed">
            {activeMode === "real"
              ? "Tu huella real combinando el test express, los módulos dominados y los 12 checklists. Sigue rellenando medidas para subir cada pilar."
              : activePreset?.summary}
          </p>
          {activeMode === "real" && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href="/herramientas/checklists"
                className="inline-flex items-center gap-1.5 border border-crimson-600 bg-crimson-600 hover:bg-white text-void-900 px-3 py-1.5 text-[10px] font-display font-bold uppercase tracking-wider transition-colors"
              >
                <ClipboardCheck className="w-3.5 h-3.5" /> Rellenar Checklists
              </a>
              <button
                type="button"
                onClick={startExpress}
                className="inline-flex items-center gap-1 border border-neutral-800 bg-void-800 hover:border-crimson-600 px-2.5 py-1.5 text-[10px] font-mono uppercase text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Recalibrar (60s)
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-neutral-800/80">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase text-crimson-500">
              <ShieldAlert className="w-3.5 h-3.5" />
              Brecha #1: <strong className="text-white">{weakestAxis.axis.label} ({weakestAxis.score}%)</strong>
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={downloadExecutiveReportMd}
                className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-crimson-400 hover:text-white transition-colors cursor-pointer"
                title="Descargar Informe Ejecutivo Completo (.md)"
              >
                <Download className="w-3 h-3" /> Informe .MD
              </button>
              {activeMode !== "real" && (
                <button
                  type="button"
                  onClick={startExpress}
                  className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  title="Calcular mi radar personal en 60 segundos"
                >
                  <Zap className="w-3 h-3 text-crimson-500" /> Mi Radar (60s)
                </button>
              )}
              <a
                href={weakestAxis.axis.href}
                className="inline-flex items-center gap-1 text-[10px] font-mono uppercase font-bold text-white hover:text-crimson-500 transition-colors shrink-0"
              >
                Atacar brecha <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
