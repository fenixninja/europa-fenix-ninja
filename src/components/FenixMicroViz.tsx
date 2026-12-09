import React from "react";

export type MicroVizVariant = "pyramid" | "ring" | "heatmap" | "bars" | "shield-matrix";

interface Props {
  variant: MicroVizVariant;
  value?: number;
  className?: string;
}

/**
 * Reusable Fenix cyber-industrial SVG micro-visualizations.
 * Zero emojis, zero external chart dependencies, sharp void/crimson styling.
 */
export default function FenixMicroViz({ variant, value = 0, className = "" }: Props) {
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

  // shield-matrix
  return (
    <svg viewBox="0 0 52 52" className={`w-12 h-12 shrink-0 ${className}`} aria-hidden="true">
      <polygon points="26,4 46,12 42,36 26,48 10,36 6,12" fill="rgba(220,38,38,0.18)" stroke="#DC2626" strokeWidth="1.5" />
      <polygon points="26,12 38,17 35,32 26,40 17,32 14,17" fill="rgba(239,68,68,0.28)" stroke="#EF4444" strokeWidth="1" />
      <circle cx="26" cy="25" r="3" fill="#FFFFFF" />
    </svg>
  );
}
