import React, { useMemo, useState } from "react";
import { Zap, Calendar, EyeOff, ArrowRight } from "lucide-react";
import { formatFocusTime, useFocusTimer } from "../lib/useFocusTimer";
import FenixMicroViz, { type MicroVizVariant } from "./FenixMicroViz";

const HOME_TOOL_VIZ: MicroVizVariant[] = ["pyramid", "ring", "heatmap", "bars"];

export interface HomeToolItem {
  num: string;
  href: string;
  tag: string;
  title: string;
  desc: string;
}

export interface HomeTimelineItem {
  date: string;
  badge: string;
  color: string;
  title: string;
  desc: string;
}

export interface HomeBlindSpotItem {
  title: string;
  detail: string;
}

interface Props {
  tools: HomeToolItem[];
  timeline: HomeTimelineItem[];
  blindSpots: HomeBlindSpotItem[];
}

type TabId = "tools" | "timeline" | "blindspots";

export default function HomeCommandTabs({ tools, timeline, blindSpots }: Props) {
  const [tab, setTab] = useState<TabId>("tools");
  const coreTabs = useMemo(() => ["tools", "timeline", "blindspots"], []);
  const { times, isLive } = useFocusTimer("home-tabs", tab, coreTabs);

  return (
    <div className="border border-neutral-800 bg-void-800/95">
      {/* Tab Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-neutral-800 bg-void-900/80 px-2 pt-2 gap-1">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setTab("tools")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
              tab === "tools"
                ? "border-crimson-600 text-white bg-void-800 font-bold"
                : "border-transparent text-neutral-500 hover:text-white"
            }`}
          >
            {tab === "tools" && <span className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />}
            <Zap className="w-3.5 h-3.5 text-crimson-500" /> Suite (4)
            <span className="text-[10px] tabular-nums text-neutral-500 ml-0.5">{formatFocusTime(times.tools || 0)}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("timeline")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
              tab === "timeline"
                ? "border-crimson-600 text-white bg-void-800 font-bold"
                : "border-transparent text-neutral-500 hover:text-white"
            }`}
          >
            {tab === "timeline" && <span className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />}
            <Calendar className="w-3.5 h-3.5 text-crimson-500" /> Plazos 2025–2030
            <span className="text-[10px] tabular-nums text-neutral-500 ml-0.5">{formatFocusTime(times.timeline || 0)}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("blindspots")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
              tab === "blindspots"
                ? "border-crimson-600 text-white bg-void-800 font-bold"
                : "border-transparent text-neutral-500 hover:text-white"
            }`}
          >
            {tab === "blindspots" && <span className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />}
            <EyeOff className="w-3.5 h-3.5 text-crimson-500" /> Puntos Ciegos
            <span className="text-[10px] tabular-nums text-neutral-500 ml-0.5">{formatFocusTime(times.blindspots || 0)}</span>
          </button>
        </div>

        <a
          href={tab === "tools" ? "/herramientas" : tab === "timeline" ? "/herramientas/plazos" : "/puntos-ciegos"}
          className="hidden sm:inline-flex items-center gap-1 px-3 py-2 text-[10px] font-mono uppercase tracking-widest text-crimson-500 hover:text-white transition-colors"
        >
          Ver completo <ArrowRight className="w-3 h-3" />
        </a>
      </div>

      {/* Tab Body */}
      <div className="p-4 animate-fade-in-up" key={tab}>
        {tab === "tools" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tools.map((t, idx) => (
              <a
                key={t.href}
                href={t.href}
                data-spotlight-dock
                className="fenix-reticle fenix-spotlight relative overflow-hidden border border-neutral-800 hover:border-crimson-600 bg-void-900/90 hover:bg-void-700/70 p-3.5 transition-all group block"
              >
                <span className="fenix-scan-line pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-crimson-600/15 to-transparent opacity-0" />
                <div className="flex items-start justify-between gap-3 relative z-10">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-display font-bold text-[10px] px-1.5 py-0.5 bg-void-800 border border-neutral-800 text-crimson-500">
                        {t.num}
                      </span>
                      <span className="text-[10px] font-mono uppercase text-crimson-400 truncate">{t.tag}</span>
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-sm text-white uppercase tracking-tight group-hover:text-crimson-400 transition-colors">
                      {t.title}
                    </h3>
                  </div>
                  <FenixMicroViz variant={HOME_TOOL_VIZ[idx] || "heatmap"} className="!w-11 !h-9" />
                </div>
                <p className="text-xs text-neutral-400 mt-2 leading-relaxed line-clamp-2 relative z-10">{t.desc}</p>
              </a>
            ))}
          </div>
        )}

        {tab === "timeline" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 border border-neutral-800 bg-void-900 px-3.5 py-2">
              <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
                CALENDARIO OFICIAL RIA // HITO ACTIVO EN ROJO
              </div>
              <FenixMicroViz variant="timeline" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {timeline.map((item) => (
                <div key={item.date} className="fenix-reticle border border-neutral-800 bg-void-900 p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="font-display font-bold text-[11px] text-white">{item.date}</span>
                    </div>
                    <span
                      className="inline-block text-[9px] font-mono font-bold px-1.5 py-0.5 uppercase mb-1.5"
                      style={{ background: `${item.color}18`, color: item.color, border: `1px solid ${item.color}55` }}
                    >
                      {item.badge}
                    </span>
                    <h3 className="text-xs font-bold text-white leading-snug mb-1">{item.title}</h3>
                    <p className="text-[11px] text-neutral-400 leading-snug line-clamp-3">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "blindspots" && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {blindSpots.map((b, idx) => (
                <div key={b.title} className="border border-crimson-900/60 hover:border-crimson-600 bg-void-900 p-3.5 transition-colors">
                  <div className="text-[10px] font-mono text-crimson-500 mb-1">PUNTO CIEGO 0{idx + 1}</div>
                  <h3 className="text-xs font-bold text-white mb-1 leading-snug">{b.title}</h3>
                  <p className="text-[11px] text-neutral-400 leading-relaxed line-clamp-3">{b.detail}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-900 text-xs">
              <span className="text-neutral-400">
                Los 12 Excel oficiales no cubren <strong className="text-white">prompt injection, RAG ni APIs de terceros</strong>.
              </span>
              <a href="/puntos-ciegos" className="font-mono text-[11px] uppercase text-crimson-500 hover:text-white font-bold">
                Leer análisis completo →
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
