import React, { useState } from "react";
import { RotateCw, CheckCircle2, ShieldQuestion } from "lucide-react";

export interface FenixFlashcardItem {
  tag: string;
  front: string;
  back: string;
}

interface Props {
  title?: string;
  accentTitle?: string;
  hintLabel?: string;
  frontActionLabel?: string;
  backActionLabel?: string;
  backHeaderLabel?: string;
  cards: FenixFlashcardItem[];
}

export default function FenixFlashcardDeck({
  title = "Flashcards de Auditoría",
  accentTitle = "AESIA",
  hintLabel = "Clic para girar",
  frontActionLabel = "Ver evidencia exigida",
  backActionLabel = "Volver a la pregunta",
  backHeaderLabel = "Respuesta y evidencia",
  cards,
}: Props) {
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});

  const toggle = (idx: number) => {
    setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const reviewedCount = Object.values(flipped).filter(Boolean).length;

  return (
    <section className="space-y-4 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <ShieldQuestion className="w-5 h-5 text-crimson-500 shrink-0" />
          <h2 className="font-display font-bold text-sm sm:text-base uppercase tracking-wider text-white">
            {title} {accentTitle && <span className="text-gradient-crimson">{accentTitle}</span>}
          </h2>
          <span className="inline-flex items-center -skew-x-12 border border-crimson-600/60 bg-crimson-600/15 px-2.5 py-0.5 shadow-[0_0_12px_rgba(220,38,38,0.28)]">
            <span className="skew-x-12 inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-crimson-400">
              <span className="w-1.5 h-1.5 bg-crimson-500 animate-pulse" />
              <RotateCw className="w-3 h-3 text-crimson-500" />
              {hintLabel}
            </span>
          </span>
        </div>

        <span className="text-xs font-mono uppercase text-neutral-400">
          REVISADAS: <strong className="text-crimson-500">{reviewedCount}/{cards.length}</strong>
        </span>
      </div>

      {/* 3D Interactive Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cards.map((card, idx) => {
          const isFlipped = !!flipped[idx];
          return (
            <button
              key={`${card.tag}-${idx}`}
              type="button"
              onClick={() => toggle(idx)}
              className="flip-card text-left w-full min-h-[240px] focus:outline-none group cursor-pointer transition-transform duration-300 hover:-translate-y-1"
              aria-pressed={isFlipped}
            >
              <div className={`flip-card-inner ${isFlipped ? "is-flipped" : ""}`}>
                {/* FRONT FACE */}
                <div className="flip-card-face border border-neutral-800 group-hover:border-crimson-600 bg-gradient-to-br from-void-800 via-void-800 to-void-900 p-6 flex flex-col justify-between transition-all duration-300 group-hover:shadow-[0_0_26px_rgba(220,38,38,0.22)]">
                  {/* Cyber corner brackets */}
                  <span className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-neutral-700 group-hover:border-crimson-500 transition-colors" />
                  <span className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-neutral-700 group-hover:border-crimson-500 transition-colors" />
                  {/* Subtle hover scanline sweep */}
                  <span className="fenix-scan-line pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-crimson-600/20 to-transparent opacity-0" />

                  <div className="space-y-3 relative z-10">
                    <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-crimson-400 bg-crimson-600/10 border border-crimson-600/35 px-2.5 py-0.5">
                      {card.tag}
                    </div>
                    <p className="text-base sm:text-[17px] font-semibold text-white leading-relaxed tracking-normal">
                      {card.front}
                    </p>
                  </div>

                  <div className="pt-3 mt-4 border-t border-neutral-800/90 flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-400 group-hover:text-crimson-400 transition-colors relative z-10">
                    <span>{frontActionLabel}</span>
                    <RotateCw className="w-4 h-4 text-crimson-500 transition-transform duration-500 group-hover:rotate-180" />
                  </div>
                </div>

                {/* BACK FACE */}
                <div className="flip-card-face flip-card-back border border-crimson-600 bg-gradient-to-br from-crimson-900/30 via-void-800 to-void-900 p-6 flex flex-col justify-between shadow-[0_0_28px_rgba(220,38,38,0.28)]">
                  <span className="pointer-events-none absolute left-0 top-0 bottom-0 w-1 bg-crimson-600" />
                  <div className="space-y-3 relative z-10">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-crimson-400">
                      <CheckCircle2 className="w-4 h-4 text-crimson-500 shrink-0" /> {backHeaderLabel}
                    </div>
                    <p className="text-sm sm:text-[15px] font-medium text-neutral-100 leading-relaxed">
                      {card.back}
                    </p>
                  </div>

                  <div className="pt-3 mt-4 border-t border-crimson-600/30 flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-neutral-400 group-hover:text-white transition-colors relative z-10">
                    <span>{backActionLabel}</span>
                    <RotateCw className="w-4 h-4 text-crimson-500 transition-transform duration-500 group-hover:-rotate-180" />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
