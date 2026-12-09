import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Crosshair, ShieldAlert } from "lucide-react";
import { GUIDE_PROGRESS_STORAGE_KEY, type GuideMasteryRecord } from "./GuideQuiz";

export interface RadarAxis {
  id: string;
  label: string;
  shortRef: string;
  href: string;
  guideNums: string[];
  checklistIds: string[];
}

export interface RadarPreset {
  id: string;
  label: string;
  summary: string;
  values: Record<string, number>;
}

const AXES: RadarAxis[] = [
  {
    id: "riesgos",
    label: "Riesgos",
    shortRef: "Art. 9",
    href: "/herramientas/matriz-riesgos",
    guideNums: ["04", "05"],
    checklistIds: ["gestion-de-riesgos", "gestion-de-calidad"],
  },
  {
    id: "datos",
    label: "Datos",
    shortRef: "Art. 10",
    href: "/guias/07-guia-de-datos-y-gobernanza-de-datos",
    guideNums: ["07"],
    checklistIds: ["gobernanza-del-dato"],
  },
  {
    id: "transparencia",
    label: "Transparencia",
    shortRef: "Arts. 13/50",
    href: "/guias/08-guia-transparencia",
    guideNums: ["08"],
    checklistIds: ["transparencia"],
  },
  {
    id: "supervision",
    label: "Supervisión",
    shortRef: "Art. 14",
    href: "/guias/06-guia-vigilancia-humana",
    guideNums: ["06"],
    checklistIds: ["supervision-humana"],
  },
  {
    id: "ciberseguridad",
    label: "Ciber IA",
    shortRef: "Art. 15",
    href: "/guias/11-guia-ciberseguridad",
    guideNums: ["09", "10", "11"],
    checklistIds: ["precision", "solidez", "ciberseguridad"],
  },
  {
    id: "logs",
    label: "Logs & Inc.",
    shortRef: "Arts. 12/73",
    href: "/herramientas/plazos",
    guideNums: ["12", "13", "14", "15"],
    checklistIds: ["registros", "vigilancia-poscomercializacion", "gestion-de-incidentes", "documentacion-tecnica"],
  },
];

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

const CHECKLIST_STORAGE_KEY = "europa_fenix_checklists_v1";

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

  useEffect(() => {
    const computeReal = () => {
      try {
        const gRaw = localStorage.getItem(GUIDE_PROGRESS_STORAGE_KEY);
        const cRaw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
        const gMap = gRaw ? (JSON.parse(gRaw) as Record<string, GuideMasteryRecord>) : {};
        const cMap = cRaw ? (JSON.parse(cRaw) as Record<string, { maturity?: string }>) : {};

        let anyData = false;
        const computed: Record<string, number> = {};

        for (const axis of AXES) {
          const masteredGuides = axis.guideNums.filter((n) => gMap[n]?.mastered).length;
          const guideScore = axis.guideNums.length ? (masteredGuides / axis.guideNums.length) * 60 : 0;

          const matchingRows = Object.entries(cMap).filter(([rowId, st]) => {
            if (!st?.maturity) return false;
            return axis.checklistIds.some((cid) => rowId.startsWith(cid));
          });
          const checklistScore = Math.min(40, matchingRows.length * 4);

          const total = Math.round(Math.min(100, guideScore + checklistScore));
          if (total > 0) anyData = true;
          computed[axis.id] = total;
        }

        setRealValues(computed);
        setHasRealProgress(anyData);
        if (anyData) {
          setActiveMode("real");
        }
      } catch {
        // Ignore storage errors
      }
    };

    computeReal();
    window.addEventListener("guide-progress-updated", computeReal);
    return () => window.removeEventListener("guide-progress-updated", computeReal);
  }, []);

  const currentValues = useMemo(() => {
    if (activeMode === "real") return realValues;
    const preset = PRESETS.find((p) => p.id === activeMode) || PRESETS[0];
    return preset.values;
  }, [activeMode, realValues]);

  const activePreset = PRESETS.find((p) => p.id === activeMode);

  // Identify lowest axis (top compliance gap)
  const weakestAxis = useMemo(() => {
    let best = AXES[0];
    let minVal = currentValues[best.id] ?? 0;
    for (const ax of AXES) {
      const v = currentValues[ax.id] ?? 0;
      if (v < minVal) {
        minVal = v;
        best = ax;
      }
    }
    return { axis: best, score: minVal };
  }, [currentValues]);

  const avgScore = useMemo(() => {
    const vals = AXES.map((a) => currentValues[a.id] ?? 0);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [currentValues]);

  // SVG geometry
  const size = 310;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 96;
  const rings = [25, 50, 75, 100];

  const getAxisAngle = (idx: number) => -Math.PI / 2 + (idx * 2 * Math.PI) / AXES.length;

  const polygonPoints = AXES.map((ax, idx) => {
    const val = Math.max(8, currentValues[ax.id] ?? 0); // min 8% so polygon stays visible
    const pt = polarToCartesian(cx, cy, (val / 100) * maxR, getAxisAngle(idx));
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(" ");

  return (
    <div className="border border-crimson-600/50 bg-void-800 p-5 space-y-4 shadow-[0_0_30px_rgba(220,38,38,0.14)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-crimson-500 animate-pulse" />
          <div>
            <div className="font-display font-bold text-xs uppercase tracking-widest text-white">
              Radar de Cumplimiento RIA
            </div>
            <div className="text-[10px] font-mono text-neutral-500 uppercase">
              {activeMode === "real" ? "DATOS EN VIVO // LOCALSTORAGE" : "SIMULACIÓN DE BRECHAS // CLIC EN EJES"}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="font-display font-bold text-lg text-crimson-500 leading-none">{avgScore}%</div>
          <div className="text-[9px] font-mono uppercase text-neutral-500">MADUREZ</div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-4 gap-1">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setActiveMode(p.id)}
            className={`px-2 py-1.5 text-[10px] font-mono uppercase tracking-wider border transition-colors cursor-pointer truncate ${
              activeMode === p.id
                ? "border-crimson-600 bg-crimson-600 text-white font-bold"
                : "border-neutral-800 bg-void-900 text-neutral-400 hover:border-crimson-600/60 hover:text-white"
            }`}
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setActiveMode("real")}
          className={`px-2 py-1.5 text-[10px] font-mono uppercase tracking-wider border transition-colors cursor-pointer truncate ${
            activeMode === "real"
              ? "border-white bg-white text-void-900 font-bold"
              : "border-neutral-800 bg-void-900 text-neutral-400 hover:border-white hover:text-white"
          }`}
          title="Calculado automáticamente desde tus tests y checklists guardados en este navegador"
        >
          Mi Estado
        </button>
      </div>

      {/* Interactive SVG Radar */}
      <div className="flex justify-center">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[300px] h-auto select-none overflow-visible"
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
          </defs>

          {/* Hexagonal grid rings */}
          {rings.map((ring) => {
            const pts = AXES.map((_, idx) => {
              const p = polarToCartesian(cx, cy, (ring / 100) * maxR, getAxisAngle(idx));
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(" ");
            return (
              <polygon
                key={ring}
                points={pts}
                fill="none"
                stroke={ring === 100 ? "#404040" : "#262626"}
                strokeWidth={ring === 100 ? "1.2" : "0.8"}
              />
            );
          })}

          {/* Axis spokes */}
          {AXES.map((ax, idx) => {
            const end = polarToCartesian(cx, cy, maxR, getAxisAngle(idx));
            return (
              <line
                key={ax.id}
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke={hoveredAxis === ax.id ? "#DC2626" : "#262626"}
                strokeWidth={hoveredAxis === ax.id ? "1.4" : "0.9"}
              />
            );
          })}

          {/* Crimson data polygon */}
          <polygon
            points={polygonPoints}
            fill="rgba(220, 38, 38, 0.28)"
            stroke="#EF4444"
            strokeWidth="2"
            filter="url(#crimson-glow)"
            className="transition-all duration-500 ease-out"
          />

          {/* Interactive vertices + clickable axis labels */}
          {AXES.map((ax, idx) => {
            const angle = getAxisAngle(idx);
            const val = currentValues[ax.id] ?? 0;
            const nodePt = polarToCartesian(cx, cy, (Math.max(8, val) / 100) * maxR, angle);
            const labelPt = polarToCartesian(cx, cy, maxR + 26, angle);
            const isWeak = weakestAxis.axis.id === ax.id;
            const isHover = hoveredAxis === ax.id;

            return (
              <a
                key={ax.id}
                href={ax.href}
                onMouseEnter={() => setHoveredAxis(ax.id)}
                onMouseLeave={() => setHoveredAxis(null)}
                className="cursor-pointer group"
              >
                <circle
                  cx={nodePt.x}
                  cy={nodePt.y}
                  r={isHover || isWeak ? 5 : 3.5}
                  fill={isWeak ? "#FFFFFF" : "#EF4444"}
                  stroke="#DC2626"
                  strokeWidth="1.5"
                  className="transition-all duration-300"
                />
                <text
                  x={labelPt.x}
                  y={labelPt.y - 2}
                  textAnchor="middle"
                  className="fill-white text-[9.5px] font-mono font-bold uppercase tracking-wider group-hover:fill-crimson-400"
                >
                  {ax.label}
                </text>
                <text
                  x={labelPt.x}
                  y={labelPt.y + 9}
                  textAnchor="middle"
                  className={`text-[8.5px] font-mono ${isWeak ? "fill-crimson-500 font-bold" : "fill-neutral-500"}`}
                >
                  {val}% · {ax.shortRef}
                </text>
              </a>
            );
          })}
        </svg>
      </div>

      {/* Live Insight / Top Gap Action */}
      <div className="bg-void-900 border-l-2 border-crimson-600 px-3.5 py-2.5 space-y-2">
        <p className="text-[11px] text-neutral-300 leading-relaxed">
          {activeMode === "real"
            ? hasRealProgress
              ? "Calculado con tus tests y checklists guardados en localStorage. Pulsa cualquier eje para reforzarlo."
              : "Aún no has completado tests ni checklists en este navegador. Empieza por el clasificador o evalúa tu primer bloque."
            : activePreset?.summary}
        </p>
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-neutral-800/80">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase text-crimson-500">
            <ShieldAlert className="w-3.5 h-3.5" />
            Brecha #1: <strong className="text-white">{weakestAxis.axis.label} ({weakestAxis.score}%)</strong>
          </span>
          <a
            href={weakestAxis.axis.href}
            className="inline-flex items-center gap-1 text-[10px] font-mono uppercase font-bold text-white hover:text-crimson-500 transition-colors shrink-0"
          >
            Atacar brecha <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
