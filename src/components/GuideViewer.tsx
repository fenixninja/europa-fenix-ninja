import React, { useEffect, useMemo, useState } from "react";
import { marked } from "marked";
import { Scale, Cpu, Layers, AlertTriangle, EyeOff, ClipboardCheck, Zap, ChevronDown, ChevronUp } from "lucide-react";
import DownloadGate from "./DownloadGate";
import GuideAudioPlayer from "./GuideAudioPlayer";
import GuideFlashcards from "./GuideFlashcards";
import GuideQuiz from "./GuideQuiz";
import { GUIDE_INTERACTIONS } from "../data/guideInteractions";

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

type ViewMode = "all" | "legal" | "tech" | "practice";

function renderMd(md: string): string {
  if (!md) return "";
  return marked.parse(md, { async: false }) as string;
}

export default function GuideViewer({ guide }: { guide: GuideData }) {
  const [mode, setMode] = useState<ViewMode>("all");
  const [readPct, setReadPct] = useState(0);
  const [legalOpen, setLegalOpen] = useState(true);
  const [techOpen, setTechOpen] = useState(true);

  const interaction = GUIDE_INTERACTIONS[guide.number];

  const legalHtml = useMemo(() => renderMd(guide.legal_md), [guide.legal_md]);
  const techHtml = useMemo(() => renderMd(guide.tech_md), [guide.tech_md]);
  const notInHtml = useMemo(() => renderMd(guide.not_in_checklists_md), [guide.not_in_checklists_md]);
  const blindHtml = useMemo(() => renderMd(guide.blind_spots_md), [guide.blind_spots_md]);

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

  return (
    <div className="space-y-8">
      {/* Reading progress bar fixed under header */}
      <div className="fixed top-16 left-0 right-0 z-40 h-0.5 bg-neutral-900 pointer-events-none">
        <div
          className="h-full bg-crimson-600 shadow-[0_0_10px_rgba(220,38,38,0.8)] transition-[width] duration-100"
          style={{ width: `${readPct}%` }}
        />
      </div>

      {/* Audio Briefing ElevenLabs */}
      {interaction && (
        <GuideAudioPlayer
          audioUrl={interaction.audioUrl}
          title={interaction.audioTitle}
          script={interaction.audioScript}
        />
      )}

      {/* Sticky Profile & Mode Switcher */}
      <div className="sticky top-[66px] z-30 -mx-4 px-4 py-3 bg-void-900/95 backdrop-blur-md border-y border-neutral-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-500 mr-1">
            Modo ({readPct}%):
          </span>
          <button
            type="button"
            onClick={() => setMode("all")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all border ${
              mode === "all"
                ? "bg-white text-void-900 border-white font-bold"
                : "bg-void-800 text-neutral-400 border-neutral-800 hover:border-neutral-600 hover:text-white"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Completa
          </button>
          <button
            type="button"
            onClick={() => setMode("legal")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all border ${
              mode === "legal"
                ? "bg-crimson-600 text-white border-crimson-600 font-bold shadow-[0_0_15px_rgba(220,38,38,0.4)]"
                : "bg-void-800 text-neutral-400 border-crimson-600/40 hover:border-crimson-600 hover:text-white"
            }`}
          >
            <Scale className="w-3.5 h-3.5" /> Dirección / Legal
          </button>
          <button
            type="button"
            onClick={() => setMode("tech")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all border ${
              mode === "tech"
                ? "bg-white text-void-900 border-white font-bold"
                : "bg-void-800 text-neutral-400 border-neutral-700 hover:border-white hover:text-white"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" /> Ingeniería / ML
          </button>
          {interaction && (
            <button
              type="button"
              onClick={() => setMode("practice")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-all border ${
                mode === "practice"
                  ? "bg-crimson-600 text-white border-crimson-600 font-bold shadow-[0_0_15px_rgba(220,38,38,0.4)]"
                  : "bg-void-800 text-crimson-500 border-crimson-600/50 hover:bg-crimson-600 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" /> Test + Flashcards
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {guide.checklist_id && (
            <a
              href={`/herramientas/checklists?id=${guide.checklist_id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider bg-crimson-600/15 text-crimson-500 border border-crimson-600/50 hover:bg-crimson-600 hover:text-white transition-colors"
            >
              <ClipboardCheck className="w-3.5 h-3.5" /> Evaluar Checklist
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

      {/* Quick Metadata Grid */}
      {mode !== "practice" && Object.keys(guide.meta).length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-fade-in-up">
          {Object.entries(guide.meta)
            .slice(0, 6)
            .map(([k, v]) => (
              <div key={k} className="border border-neutral-800 hover:border-crimson-600/50 bg-void-800 p-3.5 transition-colors">
                <div className="text-[11px] font-mono uppercase tracking-widest text-crimson-500 mb-1">
                  {k}
                </div>
                <div className="text-xs text-neutral-300 leading-relaxed">{v}</div>
              </div>
            ))}
        </div>
      )}

      {/* Legal / Management Section (collapsible) */}
      {(mode === "all" || mode === "legal") && legalHtml && (
        <section className="border border-crimson-600/40 bg-void-800 p-6 sm:p-8 animate-fade-in-up">
          <button
            type="button"
            onClick={() => setLegalOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-2.5 pb-3 border-b border-crimson-600/30 text-left"
          >
            <div className="flex items-center gap-2.5">
              <Scale className="w-5 h-5 text-crimson-500" />
              <h2 className="font-display font-bold text-sm sm:text-base uppercase tracking-wider text-white">
                Para Dirección, Legal y Compliance
              </h2>
            </div>
            <span className="text-xs font-mono text-crimson-500 inline-flex items-center gap-1">
              {legalOpen ? <>OCULTAR <ChevronUp className="w-4 h-4" /></> : <>DESPLEGAR <ChevronDown className="w-4 h-4" /></>}
            </span>
          </button>
          {legalOpen && <div className="prose-ria mt-4" dangerouslySetInnerHTML={{ __html: legalHtml }} />}
        </section>
      )}

      {/* Tech / Engineering Section (collapsible) */}
      {(mode === "all" || mode === "tech") && techHtml && (
        <section className="border border-neutral-700 bg-void-800 p-6 sm:p-8 animate-fade-in-up">
          <button
            type="button"
            onClick={() => setTechOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-2.5 pb-3 border-b border-neutral-700 text-left"
          >
            <div className="flex items-center gap-2.5">
              <Cpu className="w-5 h-5 text-white" />
              <h2 className="font-display font-bold text-sm sm:text-base uppercase tracking-wider text-white">
                Para Desarrolladores, ML/AI, DevOps y Seguridad
              </h2>
            </div>
            <span className="text-xs font-mono text-neutral-400 inline-flex items-center gap-1">
              {techOpen ? <>OCULTAR <ChevronUp className="w-4 h-4" /></> : <>DESPLEGAR <ChevronDown className="w-4 h-4" /></>}
            </span>
          </button>
          {techOpen && <div className="prose-ria mt-4" dangerouslySetInnerHTML={{ __html: techHtml }} />}
        </section>
      )}

      {/* Audit 3D Flashcards */}
      {interaction && (mode === "all" || mode === "practice") && (
        <GuideFlashcards cards={interaction.flashcards} />
      )}

      {/* Interactive Validation Quiz */}
      {interaction && (mode === "all" || mode === "practice") && (
        <GuideQuiz guideNumber={guide.number} questions={interaction.quiz} />
      )}

      {/* Differentiator Boxes: Missing from Checklists & Blind Spots */}
      {mode !== "practice" && (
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
    </div>
  );
}
