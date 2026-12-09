import React from "react";

export type MicroVizVariant =
  | "pyramid"
  | "ring"
  | "heatmap"
  | "bars"
  | "shield-matrix"
  | "timeline"
  | "pulse-wave"
  | "radar-mini"
  | "vault-stack"
  | "kernel-nodes";

interface Props {
  variant: MicroVizVariant;
  value?: number;
  active?: boolean;
  highlightIndex?: number;
  accent?: "crimson" | "green";
  className?: string;
}

/**
 * Reusable Fenix cyber-industrial SVG micro-visualizations.
 * Zero emojis, zero external chart dependencies, sharp void/crimson styling.
 */
export default function FenixMicroViz({
  variant,
  value = 0,
  active = false,
  highlightIndex = 0,
  accent = "crimson",
  className = "",
}: Props) {
  if (variant === "pyramid") {
    return (
      <svg viewBox="0 0 88 52" className={`w-20 h-12 shrink-0 ${className}`} aria-hidden="true">
        <polygon points="44,4 54,15 34,15" fill="#EF4444" />
        <polygon points="32,18 56,18 64,28 24,28" fill="#DC2626" fillOpacity="0.88" />
        <polygon points="22,31 66,31 74,40 14,40" fill="#7F1D1D" fillOpacity="0.82" />
        <polygon points="12,43 76,43 82,50 6,50" fill="#262626" />
      </svg>
    );
  }

  if (variant === "ring") {
    const pct = Math.max(0, Math.min(100, Math.round(value)));
    const r = 19;
    const c = 2 * Math.PI * r;
    const dash = c - (Math.max(4, pct) / 100) * c;
    return (
      <svg viewBox="0 0 52 52" className={`w-12 h-12 shrink-0 ${className}`} aria-hidden="true">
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
          {pct}%
        </text>
      </svg>
    );
  }

  if (variant === "heatmap") {
    const cells = [
      "#F59E0B", "#DC2626", "#EF4444",
      "#22C55E", "#F59E0B", "#DC2626",
      "#22C55E", "#22C55E", "#F59E0B",
    ];
    return (
      <svg viewBox="0 0 52 52" className={`w-12 h-12 shrink-0 ${className}`} aria-hidden="true">
        {cells.map((col, i) => {
          const x = (i % 3) * 16 + 3;
          const y = Math.floor(i / 3) * 16 + 3;
          return <rect key={i} x={x} y={y} width="13" height="13" fill={col} fillOpacity="0.58" stroke="#171717" />;
        })}
      </svg>
    );
  }

  if (variant === "bars") {
    return (
      <svg viewBox="0 0 76 48" className={`w-16 h-11 shrink-0 ${className}`} aria-hidden="true">
        <rect x="4" y="6" width="22" height="8" fill="#EF4444" />
        <text x="30" y="13" className="fill-neutral-300 text-[8px] font-mono">2d</text>
        <rect x="4" y="20" width="42" height="8" fill="#DC2626" />
        <text x="50" y="27" className="fill-neutral-300 text-[8px] font-mono">10d</text>
        <rect x="4" y="34" width="58" height="8" fill="#525252" />
        <text x="65" y="41" className="fill-neutral-400 text-[8px] font-mono">15d</text>
      </svg>
    );
  }

  if (variant === "timeline") {
    const nodes = [
      { x: 10, label: "25", color: "#22C55E" },
      { x: 34, label: "26", color: "#EF4444", pulse: true },
      { x: 58, label: "27", color: "#F59E0B" },
      { x: 82, label: "30", color: "#525252" },
    ];
    return (
      <svg viewBox="0 0 92 38" className={`w-24 h-10 shrink-0 ${className}`} aria-hidden="true">
        <line x1="10" y1="14" x2="82" y2="14" stroke="#262626" strokeWidth="2" />
        <line x1="10" y1="14" x2="34" y2="14" stroke="#DC2626" strokeWidth="2" />
        {nodes.map((n) => (
          <g key={n.label}>
            {n.pulse && <circle cx={n.x} cy="14" r="7" fill="#DC2626" fillOpacity="0.28" className="animate-pulse" />}
            <rect x={n.x - 4} y="10" width="8" height="8" fill={n.color} fillOpacity="0.85" stroke="#171717" />
            <text x={n.x} y="32" textAnchor="middle" className="fill-neutral-400 text-[8px] font-mono">
              {n.label}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (variant === "pulse-wave") {
    const heights = [10, 22, 14, 28, 18, 12];
    return (
      <svg viewBox="0 0 42 32" className={`w-9 h-7 shrink-0 ${className}`} aria-hidden="true">
        {heights.map((h, i) => {
          const y = 30 - h;
          const col = active ? "#EF4444" : i % 2 === 0 ? "#DC2626" : "#525252";
          return (
            <rect
              key={i}
              x={i * 7 + 1}
              y={y}
              width="5"
              height={h}
              fill={col}
              fillOpacity={active ? "0.9" : "0.55"}
              stroke="#171717"
              className={active ? "animate-pulse" : ""}
              style={active ? { animationDelay: `${i * 0.12}s` } : undefined}
            />
          );
        })}
      </svg>
    );
  }

  if (variant === "radar-mini") {
    const cx = 26;
    const cy = 26;
    const r = 20;
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
    });
    const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const hi = ((highlightIndex % 6) + 6) % 6;
    const target = pts[hi];
    return (
      <svg viewBox="0 0 52 52" className={`w-12 h-12 shrink-0 ${className}`} aria-hidden="true">
        <polygon points={poly} fill="#0A0A0A" stroke="#262626" strokeWidth="1.2" />
        {pts.map((p, i) => (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke={i === hi ? "#EF4444" : "#1F1F1F"}
            strokeWidth={i === hi ? "1.8" : "1"}
          />
        ))}
        <circle cx={target.x} cy={target.y} r="5.5" fill="#DC2626" fillOpacity="0.3" className="animate-pulse" />
        <circle cx={target.x} cy={target.y} r="3" fill="#EF4444" stroke="#FFFFFF" strokeWidth="0.8" />
        <circle cx={cx} cy={cy} r="2" fill="#525252" />
      </svg>
    );
  }

  if (variant === "vault-stack") {
    const topFill = accent === "green" ? "#22C55E" : "#EF4444";
    const midFill = accent === "green" ? "#16A34A" : "#DC2626";
    return (
      <svg viewBox="0 0 52 44" className={`w-11 h-9 shrink-0 ${className}`} aria-hidden="true">
        <polygon points="26,22 46,30 26,38 6,30" fill="#262626" fillOpacity="0.7" stroke="#171717" />
        <polygon points="26,14 46,22 26,30 6,22" fill={midFill} fillOpacity="0.45" stroke="#171717" />
        <polygon points="26,6 46,14 26,22 6,14" fill={topFill} fillOpacity="0.72" stroke="#171717" />
      </svg>
    );
  }

  if (variant === "kernel-nodes") {
    return (
      <svg viewBox="0 0 88 52" className={`w-20 h-12 shrink-0 ${className}`} aria-hidden="true">
        <line x1="16" y1="14" x2="72" y2="14" stroke="#262626" strokeWidth="1.5" />
        <line x1="16" y1="38" x2="72" y2="38" stroke="#262626" strokeWidth="1.5" />
        <line x1="16" y1="14" x2="16" y2="38" stroke="#DC2626" strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="72" y1="14" x2="72" y2="38" stroke="#DC2626" strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="16" y1="14" x2="72" y2="38" stroke="#EF4444" strokeWidth="1" strokeDasharray="3 3" />
        <rect x="10" y="8" width="12" height="12" fill="#DC2626" fillOpacity="0.7" stroke="#171717" />
        <rect x="66" y="8" width="12" height="12" fill="#EF4444" fillOpacity="0.6" stroke="#171717" />
        <rect x="10" y="32" width="12" height="12" fill="#22C55E" fillOpacity="0.58" stroke="#171717" />
        <rect x="66" y="32" width="12" height="12" fill="#F59E0B" fillOpacity="0.58" stroke="#171717" />
        <circle cx="44" cy="26" r="4" fill="#FFFFFF" className="animate-pulse" />
      </svg>
    );
  }

  // shield-matrix
  return (
    <svg viewBox="0 0 52 52" className={`w-12 h-12 shrink-0 ${className}`} aria-hidden="true">
      <polygon points="26,4 46,12 42,36 26,48 10,36 6,12" fill="rgba(220,38,38,0.18)" stroke="#DC2626" strokeWidth="1.5" />
      <polygon points="26,12 38,17 35,32 26,40 17,32 14,17" fill="rgba(239,68,68,0.28)" stroke="#EF4444" strokeWidth="1" />
      <circle cx="26" cy="25" r="3" fill="#FFFFFF" />
    </svg>
  );
}
