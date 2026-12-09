import React, { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, Search, ArrowRight, Award, Sparkles, CheckCircle2, ClipboardCheck, Volume2 } from "lucide-react";
import GuideAudioPlayer from "./GuideAudioPlayer";
import FenixMicroViz, { type MicroVizVariant } from "./FenixMicroViz";
import type { GuideMasteryRecord } from "./GuideQuiz";
import { formatFocusTime, useFocusTimer } from "../lib/useFocusTimer";

export interface CatalogDeckItem {
  id: string;
  code: string;
  title: string;
  hook: string;
  whyItMatters: string;
  impactTag: string;
  category: string;
  href: string;
  ctaLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  audioUrl?: string;
  audioTitle?: string;
  audioScript?: string;
  vizVariant?: MicroVizVariant;
  pills: string[];
  missions: string[];
}

export interface CatalogMission {
  id: string;
  label: string;
  badge?: string;
}

interface Props {
  items: CatalogDeckItem[];
  missions?: CatalogMission[];
  progressStorageKey?: string;
  progressLabel?: string;
  searchPlaceholder?: string;
}

export default function InteractiveCatalogDeck({
  items,
  missions = [],
  progressStorageKey,
  progressLabel = "Dominio",
  searchPlaceholder = "Buscar tema, artículo o palabra clave...",
}: Props) {
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id || "");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeMission, setActiveMission] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [autoPlaySignal, setAutoPlaySignal] = useState<number>(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const consoleRef = useRef<HTMLDivElement | null>(null);

  const itemIds = useMemo(() => items.map((i) => i.id), [items]);
  const { times: cardFocusTimes, isLive: focusLive } = useFocusTimer("catalog-cards", selectedId, itemIds);

  const categories = useMemo(() => Array.from(new Set(items.map((i) => i.category))), [items]);

  // Support deep-link filters from clickable tags (?cat=..., ?mission=..., ?q=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get("cat");
      const mission = params.get("mission");
      const q = params.get("q");
      if (cat && categories.includes(cat)) setActiveCategory(cat);
      if (mission && missions.some((m) => m.id === mission)) setActiveMission(mission);
      if (q) setSearch(q);
    } catch {
      // Ignore URL parse errors
    }
  }, [categories, missions]);

  useEffect(() => {
    if (!progressStorageKey) return;
    const sync = () => {
      try {
        const raw = localStorage.getItem(progressStorageKey);
        if (!raw) return;
        const map = JSON.parse(raw) as Record<string, GuideMasteryRecord>;
        const done = new Set(
          Object.entries(map)
            .filter(([, rec]) => rec?.mastered)
            .map(([k]) => k)
        );
        setMasteredIds(done);
      } catch {
        // Ignore storage errors
      }
    };
    sync();
    window.addEventListener("guide-progress-updated", sync);
    return () => window.removeEventListener("guide-progress-updated", sync);
  }, [progressStorageKey]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (activeMission !== "all" && !item.missions.includes(activeMission)) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.hook.toLowerCase().includes(q) ||
        item.impactTag.toLowerCase().includes(q) ||
        item.whyItMatters.toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, activeMission, search]);

  const activeItem = useMemo(() => {
    return (
      filteredItems.find((i) => i.id === selectedId) ||
      items.find((i) => i.id === selectedId) ||
      filteredItems[0] ||
      items[0]
    );
  }, [filteredItems, items, selectedId]);

  const handlePlayCard = (e: React.MouseEvent, item: CatalogDeckItem) => {
    e.stopPropagation();
    setSelectedId(item.id);
    setAutoPlaySignal((n) => n + 1);
    if (window.innerWidth < 1024 && consoleRef.current) {
      consoleRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const handleSelectCard = (item: CatalogDeckItem) => {
    setSelectedId(item.id);
    setAutoPlaySignal(0);
  };

  const masteredCount = masteredIds.size;
  const masteredPct = items.length ? Math.round((masteredCount / items.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Top Command Bar: Missions + Categories + Search + Progress */}
      <div className="border border-neutral-800 bg-void-800/95 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Mission quick-routes */}
          {missions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 mr-1 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-crimson-500" /> RUTA:
              </span>
              <button
                type="button"
                onClick={() => setActiveMission("all")}
                className={`px-2.5 py-1 text-[11px] font-mono uppercase transition-colors border cursor-pointer ${
                  activeMission === "all"
                    ? "border-crimson-600 bg-crimson-600 text-white font-bold"
                    : "border-neutral-800 bg-void-900 text-neutral-400 hover:text-white"
                }`}
              >
                Todas ({items.length})
              </button>
              {missions.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMission(activeMission === m.id ? "all" : m.id)}
                  className={`px-2.5 py-1 text-[11px] font-mono uppercase transition-colors border cursor-pointer ${
                    activeMission === m.id
                      ? "border-crimson-600 bg-crimson-600/20 text-white font-bold"
                      : "border-neutral-800 bg-void-900 text-neutral-400 hover:border-crimson-600/60 hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {/* Search + Compact Progress */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 xl:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full border border-neutral-800 bg-void-900 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-neutral-500 focus:border-crimson-600 focus:outline-none"
              />
            </div>

            {progressStorageKey && (
              <div className="flex items-center gap-2.5 border border-neutral-800 bg-void-900 px-3 py-1.5 shrink-0">
                <Award className="w-4 h-4 text-crimson-500 shrink-0" />
                <div className="text-[11px] font-mono text-neutral-300 whitespace-nowrap">
                  {progressLabel}: <strong className="text-white">{masteredCount}/{items.length}</strong>
                </div>
                <div className="w-16 h-1.5 bg-neutral-800 overflow-hidden">
                  <div className="h-full bg-crimson-600 transition-all duration-300" style={{ width: `${masteredPct}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Category filter tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-neutral-900">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
              activeCategory === "all"
                ? "text-crimson-500 border-b-2 border-crimson-600 font-bold"
                : "text-neutral-500 hover:text-white"
            }`}
          >
            Todos los bloques
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(activeCategory === cat ? "all" : cat)}
              className={`px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                activeCategory === cat
                  ? "text-crimson-500 border-b-2 border-crimson-600 font-bold"
                  : "text-neutral-500 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Responsive Split: Left Radar Grid + Right Sticky Fenix Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right Console renders FIRST on mobile for instant audio & preview access, sticky on right on desktop */}
        {activeItem && (
          <aside
            ref={consoleRef}
            className="lg:col-span-5 xl:col-span-4 lg:order-2 lg:sticky lg:top-20 space-y-4"
          >
            <div className="border border-crimson-600/60 bg-void-800 p-5 space-y-4 shadow-[0_0_30px_rgba(220,38,38,0.14)]">
              {/* Active Header */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-800">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-display font-bold text-xs px-2.5 py-1 bg-crimson-600 text-void-900 shrink-0">
                    {activeItem.code}
                  </span>
                  <span className="text-[11px] font-mono uppercase tracking-widest text-crimson-500 truncate">
                    {activeItem.impactTag}
                  </span>
                </div>
                {masteredIds.has(activeItem.id) && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-green-400 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> DOMINADA
                  </span>
                )}
              </div>

              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-white uppercase tracking-tight leading-snug">
                  {activeItem.title}
                </h2>
                <p className="text-sm text-neutral-300 mt-2 leading-relaxed">
                  {activeItem.hook}
                </p>
              </div>

              {/* Embedded Live Audio + Reel Subtitles */}
              {activeItem.audioUrl && activeItem.audioScript && (
                <GuideAudioPlayer
                  audioUrl={activeItem.audioUrl}
                  title={activeItem.audioTitle || activeItem.title}
                  script={activeItem.audioScript}
                  autoPlaySignal={autoPlaySignal}
                  compact
                  onPlayingChange={setIsAudioPlaying}
                />
              )}

              {/* Why it matters block */}
              <div className="bg-void-900 border-l-2 border-crimson-600 px-3.5 py-3 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-widest text-crimson-500">
                  Por qué te importa hoy
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  {activeItem.whyItMatters}
                </p>
              </div>

              {/* Compact Arsenal Pills */}
              <div className="flex flex-wrap gap-1.5">
                {activeItem.pills.map((pill) => (
                  <span
                    key={pill}
                    className="text-[10px] font-mono uppercase px-2 py-0.5 bg-void-900 border border-neutral-800 text-neutral-400"
                  >
                    {pill}
                  </span>
                ))}
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="pt-2 flex flex-wrap items-center gap-3 pl-1">
                <a href={activeItem.href} className="glitch-btn flex-1 py-3 px-4 text-xs text-center">
                  <span className="glitch-label">
                    {activeItem.ctaLabel || "Entrar al módulo"} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </a>
                {activeItem.secondaryHref && (
                  <a
                    href={activeItem.secondaryHref}
                    className="inline-flex items-center gap-1.5 border border-neutral-700 hover:border-crimson-600 bg-void-900 px-3.5 py-3 text-[11px] font-mono uppercase text-neutral-300 hover:text-white transition-colors"
                    title={activeItem.secondaryLabel || "Abrir checklist"}
                  >
                    <ClipboardCheck className="w-3.5 h-3.5 text-crimson-500" />
                    {activeItem.secondaryLabel || "Checklist"}
                  </a>
                )}
              </div>
            </div>
          </aside>
        )}

        {/* Left Radar Grid: Compact, Scannable, Zero Redundant Copy */}
        <div className="lg:col-span-7 xl:col-span-8 lg:order-1">
          {filteredItems.length === 0 ? (
            <div className="border border-neutral-800 bg-void-800 p-8 text-center space-y-2">
              <p className="font-display text-sm uppercase text-white">Sin resultados para ese filtro</p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setActiveMission("all");
                  setSearch("");
                }}
                className="text-xs font-mono uppercase text-crimson-500 hover:text-white cursor-pointer"
              >
                Restablecer filtros →
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-3">
              {filteredItems.map((item) => {
                const isSelected = activeItem?.id === item.id;
                const isPlayingThis = isSelected && isAudioPlaying;
                const isMastered = masteredIds.has(item.id);

                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectCard(item)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectCard(item);
                      }
                    }}
                    data-active={isSelected ? "true" : "false"}
                    className={`fenix-reticle overflow-hidden p-4 border transition-all cursor-pointer flex flex-col justify-between gap-2.5 group relative ${
                      isSelected
                        ? "border-crimson-600 bg-void-700 shadow-[0_0_20px_rgba(220,38,38,0.2)]"
                        : "border-neutral-800 bg-void-800 hover:border-crimson-600/60 hover:bg-void-700/60"
                    }`}
                  >
                    <span className="fenix-scan-line pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-crimson-600/15 to-transparent opacity-0" />
                    <div className="space-y-1.5 relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`font-display font-bold text-xs px-1.5 py-0.5 shrink-0 ${
                              isSelected ? "bg-crimson-600 text-void-900" : "bg-void-900 border border-neutral-800 text-crimson-500"
                            }`}
                          >
                            {item.code}
                          </span>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 truncate">
                            {item.impactTag}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.vizVariant && (
                            <FenixMicroViz variant={item.vizVariant} active={isPlayingThis} className="!w-9 !h-8" />
                          )}
                          {isMastered && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-400" aria-label="Dominada" />
                          )}
                          {item.audioUrl && (
                            <button
                              type="button"
                              onClick={(e) => handlePlayCard(e, item)}
                              aria-label={`Escuchar audio de ${item.title}`}
                              className={`h-7 w-7 flex items-center justify-center border transition-colors cursor-pointer ${
                                isPlayingThis
                                  ? "border-crimson-500 bg-crimson-600 text-void-900"
                                  : "border-neutral-700 bg-void-900 text-crimson-500 hover:border-crimson-600 hover:bg-crimson-600 hover:text-void-900"
                              }`}
                              title="Escuchar voz Fenix aquí"
                            >
                              {isPlayingThis ? (
                                <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                              ) : (
                                <Play className="w-3 h-3 fill-current ml-0.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      <h3
                        className={`font-display font-bold text-sm leading-snug transition-colors ${
                          isSelected ? "text-white" : "text-neutral-100 group-hover:text-white"
                        }`}
                      >
                        {item.title}
                      </h3>

                      <p className="text-xs text-neutral-400 leading-relaxed line-clamp-2">
                        {item.hook}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-neutral-900 flex items-center justify-between text-[10px] font-mono uppercase">
                      <span className="inline-flex items-center gap-1.5 text-neutral-500 truncate">
                        {isSelected && (
                          <span className={`w-1.5 h-1.5 shrink-0 ${focusLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
                        )}
                        <span className={`tabular-nums whitespace-nowrap ${isSelected ? "text-white font-bold" : "text-neutral-500"}`}>
                          {formatFocusTime(cardFocusTimes[item.id] || 0)}
                        </span>
                        <span className="text-neutral-700">·</span>
                        <span className="truncate">{item.category}</span>
                      </span>
                      <a
                        href={item.href}
                        onClick={(e) => e.stopPropagation()}
                        className="text-crimson-500 hover:text-white transition-colors shrink-0 ml-2"
                      >
                        Abrir →
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
