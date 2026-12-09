import React, { useEffect, useMemo, useState } from "react";
import { marked } from "marked";
import {
  Scale,
  Cpu,
  Layers,
  AlertTriangle,
  EyeOff,
  ClipboardCheck,
  Zap,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Headphones,
  BookOpen,
  Crosshair,
  ArrowRight,
  Tag,
  Info,
  X,
  Download,
  ChevronDown,
} from "lucide-react";
import DownloadGate from "./DownloadGate";
import GuideAudioPlayer from "./GuideAudioPlayer";
import GuideFlashcards from "./GuideFlashcards";
import GuideQuiz from "./GuideQuiz";
import { GUIDE_INTERACTIONS } from "../data/guideInteractions";
import {
  computeLiveRadarScores,
  getAxisForGuide,
  readGuideProgressMap,
  updateGuideProgress,
  type GuideProgressRecord,
} from "../lib/radarProgress";
import { formatFocusTime, useFocusTimer } from "../lib/useFocusTimer";

export interface GuideData {
  number: string;
  slug: string;
  title: string;
  full_title: string;
  category: string;
  meta: Record<string, string>;
  legal_md: string;
  tech_md: string;
  not_in_checklists_md: string;
  blind_spots_md: string;
  checklist_id: string | null;
  pdf_download_id: string | null;
}

export interface CompactGuideNav {
  number: string;
  slug: string;
  shortTitle: string;
  impactTag: string;
  category: string;
}

interface Props {
  guide: GuideData;
  allGuides?: CompactGuideNav[];
  impactTag?: string;
  missions?: string[];
}

type ViewTab = "legal" | "tech" | "practice" | "blindspots" | "all";

const MISSION_LABELS: Record<string, string> = {
  tech: "Ingeniería / ML",
  legal: "Dirección / Legal",
  urgent: "Riesgos Urgentes",
};

function renderMd(md: string): string {
  if (!md) return "";
  return marked.parse(md, { async: false }) as string;
}

export default function GuideViewer({ guide, allGuides = [], impactTag, missions = [] }: Props) {
  // Default to focused 'legal' tab instead of stacking 4 screens of text
  const [tab, setTab] = useState<ViewTab>("legal");
  const [showMeta, setShowMeta] = useState(false);
  const [showResources, setShowResources] = useState(false);
  const [readPct, setReadPct] = useState(0);
  const [progressMap, setProgressMap] = useState<Record<string, GuideProgressRecord>>({});
  const [radarScore, setRadarScore] = useState<number>(0);

  const coreTabs: ViewTab[] = useMemo(() => ["legal", "tech", "practice", "blindspots"], []);
  const { times, totalSeconds, isLive, colonVisible, exploredCount } = useFocusTimer(
    `guia-${guide.number}`,
    tab,
    coreTabs
  );

  const interaction = GUIDE_INTERACTIONS[guide.number];
  const radarAxis = useMemo(() => getAxisForGuide(guide.number), [guide.number]);

  const legalHtml = useMemo(() => renderMd(guide.legal_md), [guide.legal_md]);
  const techHtml = useMemo(() => renderMd(guide.tech_md), [guide.tech_md]);
  const notInHtml = useMemo(() => renderMd(guide.not_in_checklists_md), [guide.not_in_checklists_md]);
  const blindHtml = useMemo(() => renderMd(guide.blind_spots_md), [guide.blind_spots_md]);

  const currentIdx = allGuides.findIndex((g) => g.number === guide.number);
  const prevGuide = currentIdx > 0 ? allGuides[currentIdx - 1] : null;
  const nextGuide = currentIdx >= 0 && currentIdx < allGuides.length - 1 ? allGuides[currentIdx + 1] : null;

  const relatedGuides = useMemo(() => {
    return allGuides.filter(
      (g) => g.number !== guide.number && radarAxis.guideNums.includes(g.number)
    );
  }, [allGuides, guide.number, radarAxis.guideNums]);

  useEffect(() => {
    const sync = () => {
      setProgressMap(readGuideProgressMap());
      const { values } = computeLiveRadarScores();
      setRadarScore(values[radarAxis.id] ?? 0);
    };
    sync();
    window.addEventListener("guide-progress-updated", sync);
    return () => window.removeEventListener("guide-progress-updated", sync);
  }, [radarAxis.id]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setReadPct(0);
        return;
      }
      setReadPct(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Keyboard shortcuts 1-4 to switch focus tabs instantly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "1") setTab("legal");
      else if (e.key === "2") setTab("tech");
      else if (e.key === "3" && interaction) setTab("practice");
      else if (e.key === "4") setTab("blindspots");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [interaction]);

  const rec = progressMap[guide.number] || {};
  const audioDone = Boolean(rec.audioDone);
  const readDone = Boolean(rec.readDone);
  const quizDone = Boolean(rec.mastered);
  const milestonesDone = (audioDone ? 1 : 0) + (readDone ? 1 : 0) + (quizDone ? 1 : 0);

  const toggleReadDone = () => {
    updateGuideProgress(guide.number, { readDone: !readDone });
  };

  const handleAudioListened = () => {
    if (!audioDone) {
      updateGuideProgress(guide.number, { audioDone: true });
    }
  };

  return (
    <div className="space-y-6">
      {/* Reading progress bar fixed under header */}
      <div className="fixed top-16 left-0 right-0 z-40 h-0.5 bg-neutral-900 pointer-events-none">
        <div
          className="h-full bg-crimson-600 shadow-[0_0_10px_rgba(220,38,38,0.8)] transition-[width] duration-100"
          style={{ width: `${readPct}%` }}
        />
      </div>

      {/* TOP QUICK-NAVIGATION BAR (Jump between modules without scrolling to footer) */}
      {allGuides.length > 0 && (
        <div className="border border-neutral-800 bg-void-800/95 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {prevGuide ? (
              <a
                href={`/guias/${prevGuide.slug}`}
                className="inline-flex items-center gap-1 border border-neutral-800 hover:border-crimson-600 bg-void-900 px-2.5 py-1.5 text-[11px] font-mono uppercase text-neutral-300 hover:text-white transition-colors"
                title={prevGuide.shortTitle}
              >
                <ChevronLeft className="w-3.5 h-3.5 text-crimson-500" /> {prevGuide.number}
              </a>
            ) : (
              <span className="inline-flex items-center gap-1 border border-neutral-900 bg-void-900/50 px-2.5 py-1.5 text-[11px] font-mono uppercase text-neutral-600">
                <ChevronLeft className="w-3.5 h-3.5" /> 01
              </span>
            )}

            <select
              aria-label="Cambiar de módulo"
              value={guide.slug}
              onChange={(e) => {
                window.location.href = `/guias/${e.target.value}`;
              }}
              className="border border-neutral-800 bg-void-900 px-3 py-1.5 text-xs font-mono text-white focus:border-crimson-600 focus:outline-none max-w-[240px] sm:max-w-[340px]"
            >
              {allGuides.map((g) => {
                const done = progressMap[g.number]?.mastered;
                return (
                  <option key={g.number} value={g.slug}>
                    {g.number} {done ? "✓ " : "· "}{g.shortTitle}
                  </option>
                );
              })}
            </select>

            {nextGuide ? (
              <a
                href={`/guias/${nextGuide.slug}`}
                className="inline-flex items-center gap-1 border border-neutral-800 hover:border-crimson-600 bg-void-900 px-2.5 py-1.5 text-[11px] font-mono uppercase text-neutral-300 hover:text-white transition-colors"
                title={nextGuide.shortTitle}
              >
                {nextGuide.number} <ChevronRight className="w-3.5 h-3.5 text-crimson-500" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1 border border-neutral-900 bg-void-900/50 px-2.5 py-1.5 text-[11px] font-mono uppercase text-neutral-600">
                16 <ChevronRight className="w-3.5 h-3.5" />
              </span>
            )}
          </div>

          {/* Clickable Tag Navigation */}
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-neutral-500 mr-0.5 hidden sm:block" />
            <a
              href={`/guias?cat=${encodeURIComponent(guide.category)}`}
              className="text-[10px] font-mono uppercase px-2 py-1 border border-neutral-800 bg-void-900 text-neutral-300 hover:border-crimson-600 hover:text-white transition-colors"
              title="Ver todos los módulos de esta categoría"
            >
              {guide.category}
            </a>
            {impactTag && (
              <a
                href={`/guias?q=${encodeURIComponent(impactTag)}`}
                className="text-[10px] font-mono uppercase px-2 py-1 border border-crimson-600/40 bg-crimson-600/10 text-crimson-500 hover:bg-crimson-600 hover:text-white transition-colors"
                title="Filtrar por esta etiqueta"
              >
                {impactTag}
              </a>
            )}
            {missions.map((m) => (
              <a
                key={m}
                href={`/guias?mission=${encodeURIComponent(m)}`}
                className="text-[10px] font-mono uppercase px-2 py-1 border border-neutral-800 bg-void-900 text-neutral-400 hover:border-white hover:text-white transition-colors"
              >
                {MISSION_LABELS[m] || m}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* LIVE RADAR PILLAR + 3 MICRO-MILESTONES BAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 3 Micro-Milestones */}
        <div className="lg:col-span-7 border border-neutral-800 bg-void-800 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
              PROGRESO DEL MÓDULO {guide.number}
            </span>
            <span className="text-xs font-mono font-bold text-crimson-500">
              {milestonesDone} / 3 HITOS
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div
              className={`border px-3 py-2 flex items-center gap-2 text-[11px] font-mono uppercase ${
                audioDone
                  ? "border-green-500/60 bg-green-500/10 text-green-400"
                  : "border-neutral-800 bg-void-900 text-neutral-400"
              }`}
            >
              <Headphones className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{audioDone ? "Audio ✓" : "1. Audio"}</span>
            </div>

            <button
              type="button"
              onClick={toggleReadDone}
              className={`border px-3 py-2 flex items-center gap-2 text-[11px] font-mono uppercase transition-colors cursor-pointer text-left ${
                readDone
                  ? "border-green-500/60 bg-green-500/10 text-green-400"
                  : "border-neutral-800 bg-void-900 text-neutral-300 hover:border-crimson-600 hover:text-white"
              }`}
              title="Haz clic para marcar esta lectura como comprendida y subir tu Radar"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{readDone ? "Leído ✓" : "2. Marcar leído"}</span>
            </button>

            <button
              type="button"
              onClick={() => setTab("practice")}
              className={`border px-3 py-2 flex items-center gap-2 text-[11px] font-mono uppercase transition-colors cursor-pointer text-left ${
                quizDone
                  ? "border-green-500/60 bg-green-500/10 text-green-400"
                  : "border-crimson-600/40 bg-crimson-600/10 text-crimson-400 hover:bg-crimson-600 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{quizDone ? "Test ✓" : "3. Hacer Test"}</span>
            </button>
          </div>
        </div>

        {/* Live Radar Pillar Widget */}
        <div className="lg:col-span-5 border border-crimson-600/40 bg-void-800 p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-crimson-500">
              <Crosshair className="w-3.5 h-3.5 animate-pulse" />
              <span>PILAR RADAR: {radarAxis.label} ({radarAxis.shortRef})</span>
            </div>
            <span className="font-display font-bold text-base text-white">{radarScore}%</span>
          </div>
          <div className="h-2 w-full bg-void-900 border border-neutral-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-crimson-700 via-crimson-600 to-crimson-500 transition-all duration-500"
              style={{ width: `${Math.max(4, radarScore)}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
            <span className="text-neutral-500">Completa hitos aquí para subir este eje</span>
            <a href="/" className="text-crimson-500 hover:text-white uppercase font-bold">
              Ver Radar →
            </a>
          </div>
        </div>
      </div>

      {/* Audio Fenix (ElevenLabs v4 + Reel Subtitles) */}
      {interaction && (
        <GuideAudioPlayer
          audioUrl={interaction.audioUrl}
          title={interaction.audioTitle}
          script={interaction.audioScript}
          onListened={handleAudioListened}
        />
      )}

      {/* STICKY TACTICAL FOCUS HUD (4 Steps + Live Focus Timers + Total Capsule + Compact Resources) */}
      <div className="sticky top-[66px] z-30 -mx-4 bg-void-900/95 backdrop-blur-md border-y border-neutral-800">
        <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: 4 Guided Steps with per-tab Focus Timers */}
          <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Secciones del módulo">
            {[
              { id: "legal" as ViewTab, num: "01", label: "Legal", Icon: Scale, show: true },
              { id: "tech" as ViewTab, num: "02", label: "Ingeniería", Icon: Cpu, show: true },
              { id: "practice" as ViewTab, num: "03", label: "Práctica", Icon: Zap, show: Boolean(interaction) },
              { id: "blindspots" as ViewTab, num: "04", label: "P. Ciegos", Icon: EyeOff, show: true },
            ]
              .filter((s) => s.show)
              .map((step) => {
                const active = tab === step.id;
                const sec = times[step.id] || 0;
                const done = sec >= 20 || (step.id === "practice" && quizDone);
                const StepIcon = step.Icon;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(step.id)}
                    className={`px-3 py-2 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer border-b-2 flex items-center gap-2 ${
                      active
                        ? "border-crimson-600 bg-crimson-600/12 text-white font-bold shadow-[inset_0_-8px_16px_-10px_rgba(220,38,38,0.65)]"
                        : "border-transparent text-neutral-400 hover:text-white hover:bg-void-800/70"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {active ? (
                        <span className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-500"}`} />
                      ) : done ? (
                        <CheckCircle2 className="w-3 h-3 text-green-400" />
                      ) : (
                        <StepIcon className="w-3.5 h-3.5 text-neutral-500" />
                      )}
                      <span className={active ? "text-crimson-400" : "text-neutral-600"}>{step.num}</span>
                      <span>{step.label}</span>
                    </span>
                    <span
                      className={`text-[10px] tabular-nums pl-1.5 border-l ${
                        active
                          ? "border-crimson-600/40 text-white"
                          : "border-neutral-800 text-neutral-500"
                      }`}
                    >
                      {formatFocusTime(sec)}
                    </span>
                  </button>
                );
              })}

            <button
              type="button"
              onClick={() => setTab("all")}
              className={`px-2 py-2 text-[11px] font-mono uppercase transition-all cursor-pointer border-b-2 ${
                tab === "all"
                  ? "border-white text-white bg-void-800"
                  : "border-transparent text-neutral-600 hover:text-white"
              }`}
              title="Ver todas las secciones apiladas"
              aria-label="Ver todo"
            >
              <Layers className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right: Minimalist Total Focus Capsule + Info + Compact Resources Toggle */}
          <div className="flex items-center gap-2">
            {/* Total Focus Telemetry Capsule */}
            <div
              className="flex items-center gap-2 border border-neutral-800 bg-void-900 px-2.5 py-1.5 select-none"
              title={isLive ? "Tiempo total de foco real en este módulo (se pausa al salir de la pestaña)" : "Cronómetro en pausa"}
            >
              <span
                className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`}
              />
              <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 hidden sm:inline">
                {isLive ? "FOCUS" : "PAUSA"}
              </span>
              <span className="text-xs font-mono font-bold tabular-nums text-white tracking-wider">
                {formatFocusTime(totalSeconds).replace(":", isLive && !colonVisible ? " " : ":")}
              </span>
            </div>

            {Object.keys(guide.meta).length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setShowResources(false);
                  setShowMeta((m) => !m);
                }}
                className={`h-8 w-8 inline-flex items-center justify-center border transition-colors cursor-pointer ${
                  showMeta
                    ? "border-crimson-600 bg-crimson-600/20 text-white"
                    : "border-neutral-800 bg-void-800 text-neutral-400 hover:border-white hover:text-white"
                }`}
                title="Ver ficha oficial AESIA (NIPO, versión y licencia)"
                aria-label="Ficha oficial"
              >
                <Info className="w-3.5 h-3.5 text-crimson-500" />
              </button>
            )}

            {(guide.checklist_id || guide.pdf_download_id) && (
              <button
                type="button"
                onClick={() => {
                  setShowMeta(false);
                  setShowResources((r) => !r);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                  showResources
                    ? "border-crimson-600 bg-crimson-600 text-white font-bold"
                    : "border-neutral-800 bg-void-800 text-neutral-300 hover:border-crimson-600 hover:text-white"
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Recursos</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showResources ? "rotate-180" : ""}`} />
              </button>
            )}
          </div>
        </div>

        {/* 2px Focus Exploration Progress Line */}
        <div className="h-[2px] w-full bg-neutral-900">
          <div
            className="h-full bg-gradient-to-r from-crimson-700 via-crimson-600 to-crimson-500 transition-all duration-500"
            style={{ width: `${Math.max(6, Math.round((exploredCount / 4) * 100))}%` }}
          />
        </div>
      </div>

      {/* Collapsible Resources Drawer (Checklist Web + PDF + XLSX) */}
      {showResources && (
        <div className="border border-crimson-600/40 bg-void-800 p-4 flex flex-wrap items-center justify-between gap-3 animate-fade-in-up">
          <div className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 font-bold">
            Descargas y Herramientas del Módulo {guide.number}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {guide.checklist_id && (
              <a
                href={`/herramientas/checklists?id=${guide.checklist_id}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider bg-crimson-600/15 text-crimson-400 border border-crimson-600/50 hover:bg-crimson-600 hover:text-white transition-colors"
              >
                <ClipboardCheck className="w-3.5 h-3.5" /> Evaluar Checklist Web
              </a>
            )}
            {guide.pdf_download_id && (
              <DownloadGate assetId={guide.pdf_download_id} label="Guía PDF" compact />
            )}
            {guide.checklist_id && (
              <DownloadGate assetId={`xlsx-${guide.checklist_id}`} label="Checklist XLSX" compact />
            )}
          </div>
        </div>
      )}

      {/* Collapsible Official Metadata Drawer (triggered from ⓘ Ficha button) */}
      {showMeta && Object.keys(guide.meta).length > 0 && (
        <div className="border border-neutral-800 bg-void-800 p-4 space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-900">
            <span className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 font-bold">
              Ficha oficial AESIA / SEDIA
            </span>
            <button
              type="button"
              onClick={() => setShowMeta(false)}
              className="text-neutral-500 hover:text-white cursor-pointer"
              aria-label="Cerrar ficha oficial"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {Object.entries(guide.meta).map(([k, v]) => (
              <div key={k} className="border border-neutral-900 bg-void-900 p-2.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-crimson-500 mb-0.5">{k}</div>
                <div className="text-xs text-neutral-300 leading-snug">{v.replace(/\*+/g, "")}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1: LEGAL / DIRECCIÓN */}
      {(tab === "legal" || tab === "all") && (
        <div className="space-y-5 animate-fade-in-up">
          {legalHtml && (
            <section className="border border-crimson-600/40 bg-void-800 p-6 sm:p-8">
              <div className="flex items-center gap-2.5 pb-3 border-b border-crimson-600/30 mb-4">
                <Scale className="w-5 h-5 text-crimson-500" />
                <h2 className="font-display font-bold text-sm sm:text-base uppercase tracking-wider text-white">
                  Para Dirección, Legal y Compliance
                </h2>
              </div>
              <div className="prose-ria" dangerouslySetInnerHTML={{ __html: legalHtml }} />
              {tab === "legal" && (
                <div className="mt-6 pt-4 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={toggleReadDone}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 border text-xs font-mono uppercase cursor-pointer transition-colors ${
                      readDone
                        ? "border-green-500/60 bg-green-500/15 text-green-400"
                        : "border-neutral-700 bg-void-900 text-neutral-200 hover:border-crimson-600"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {readDone ? "Lectura marcada como comprendida" : "Marcar lectura comprendida"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("tech")}
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase font-bold text-crimson-500 hover:text-white cursor-pointer"
                  >
                    Siguiente paso: Vista Ingeniería / ML <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* TAB 2: INGENIERÍA / ML */}
      {(tab === "tech" || tab === "all") && techHtml && (
        <section className="border border-neutral-700 bg-void-800 p-6 sm:p-8 animate-fade-in-up">
          <div className="flex items-center gap-2.5 pb-3 border-b border-neutral-700 mb-4">
            <Cpu className="w-5 h-5 text-white" />
            <h2 className="font-display font-bold text-sm sm:text-base uppercase tracking-wider text-white">
              Para Desarrolladores, ML/AI, DevOps y Seguridad
            </h2>
          </div>
          <div className="prose-ria" dangerouslySetInnerHTML={{ __html: techHtml }} />
          {tab === "tech" && (
            <div className="mt-6 pt-4 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleReadDone}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 border text-xs font-mono uppercase cursor-pointer transition-colors ${
                  readDone
                    ? "border-green-500/60 bg-green-500/15 text-green-400"
                    : "border-neutral-700 bg-void-900 text-neutral-200 hover:border-crimson-600"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {readDone ? "Lectura marcada como comprendida" : "Marcar lectura comprendida"}
              </button>
              <button
                type="button"
                onClick={() => setTab("practice")}
                className="glitch-btn px-5 py-2.5 text-xs cursor-pointer"
              >
                <span className="glitch-label">
                  Ponerme a prueba y subir Radar <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: FLASHCARDS & TEST */}
      {interaction && (tab === "practice" || tab === "all") && (
        <div className="space-y-6 animate-fade-in-up">
          <GuideFlashcards cards={interaction.flashcards} />
          <GuideQuiz guideNumber={guide.number} questions={interaction.quiz} />

          {quizDone && nextGuide && (
            <div className="border border-green-500/50 bg-green-500/10 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono uppercase font-bold text-green-400">
                  ✓ MÓDULO {guide.number} DOMINADO // PILAR {radarAxis.label.toUpperCase()}: {radarScore}%
                </div>
                <p className="text-sm text-white mt-1">
                  Continúa tu racha con el siguiente módulo: <strong>{nextGuide.number}. {nextGuide.shortTitle}</strong>
                </p>
              </div>
              <a href={`/guias/${nextGuide.slug}`} className="glitch-btn px-5 py-2.5 text-xs shrink-0">
                <span className="glitch-label">
                  Ir al Módulo {nextGuide.number} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </a>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: OMISIONES & PUNTOS CIEGOS */}
      {(tab === "blindspots" || tab === "all") && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in-up">
          {notInHtml && (
            <section className="border border-crimson-600/40 bg-gradient-to-br from-crimson-900/15 to-void-800 p-6">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-crimson-500" />
                <h3 className="font-display font-bold text-xs sm:text-sm uppercase text-white">
                  Lo que SÍ está aquí y NO en los checklists
                </h3>
              </div>
              <div className="prose-ria text-sm" dangerouslySetInnerHTML={{ __html: notInHtml }} />
            </section>
          )}

          {blindHtml && (
            <section className="border border-crimson-600/60 bg-gradient-to-br from-crimson-900/25 to-void-800 p-6">
              <div className="flex items-center gap-2 mb-3">
                <EyeOff className="w-5 h-5 text-crimson-500" />
                <h3 className="font-display font-bold text-xs sm:text-sm uppercase text-white">
                  Puntos ciegos y lagunas reales
                </h3>
              </div>
              <div className="prose-ria text-sm" dangerouslySetInnerHTML={{ __html: blindHtml }} />
            </section>
          )}
        </div>
      )}

      {/* RELATED MODULES IN SAME RADAR PILLAR */}
      {relatedGuides.length > 0 && (
        <div className="border border-neutral-800 bg-void-800/80 p-4 space-y-2.5">
          <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
            Otros módulos que impulsan el pilar <strong className="text-crimson-500">{radarAxis.label}</strong>:
          </div>
          <div className="flex flex-wrap gap-2">
            {relatedGuides.map((rg) => {
              const done = progressMap[rg.number]?.mastered;
              return (
                <a
                  key={rg.number}
                  href={`/guias/${rg.slug}`}
                  className="inline-flex items-center gap-2 border border-neutral-800 hover:border-crimson-600 bg-void-900 px-3 py-1.5 text-xs text-neutral-200 hover:text-white transition-colors"
                >
                  <span className="font-mono font-bold text-crimson-500">{rg.number}</span>
                  <span>{rg.shortTitle}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
