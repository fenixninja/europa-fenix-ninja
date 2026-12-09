import React, { useState } from "react";
import { RotateCw, CheckCircle2, ShieldQuestion } from "lucide-react";
import type { AuditFlashcard } from "../data/guideInteractions";

interface Props {
  cards: AuditFlashcard[];
}

export default function GuideFlashcards({ cards }: Props) {
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});

  const toggle = (idx: number) => {
    setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const reviewedCount = Object.values(flipped).filter(Boolean).length;

  return (
    <section className="space-y-4 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <ShieldQuestion className="w-5 h-5 text-crimson-500 shrink-0" />
          <h2 className="font-display font-bold text-sm sm:text-base uppercase tracking-wider text-white">
            Flashcards de Auditoría <span className="text-gradient-crimson">AESIA</span>
          </h2>
          <span className="inline-flex items-center -skew-x-12 border border-crimson-600/60 bg-crimson-600/15 px-2.5 py-0.5 shadow-[0_0_12px_rgba(220,38,38,0.28)]">
            <span className="skew-x-12 inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-crimson-400">
              <span className="w-1.5 h-1.5 bg-crimson-500 animate-pulse" />
              <RotateCw className="w-3 h-3 text-crimson-500" />
              Clic para girar
            </span>
          </span>
        </div>
        <span className="text-xs font-mono uppercase text-neutral-400">
          REVISADAS: <strong className="text-crimson-500">{reviewedCount}/{cards.length}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card, idx) => {
          const isFlipped = !!flipped[idx];
          return (
            <button
              key={card.tag}
              type="button"
              onClick={() => toggle(idx)}
              className="flip-card text-left w-full min-h-[210px] focus:outline-none group"
              aria-pressed={isFlipped}
            >
              <div className={`flip-card-inner ${isFlipped ? "is-flipped" : ""}`}>
                {/* Front */}
                <div className="flip-card-face border border-neutral-800 group-hover:border-crimson-600 bg-void-800 p-5 flex flex-col justify-between transition-colors">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 mb-2">
                      {card.tag}
                    </div>
                    <p className="text-sm font-bold text-white leading-snug">{card.question}</p>
                  </div>
                  <div className="pt-3 border-t border-neutral-900 flex items-center justify-between text-[11px] font-mono uppercase text-neutral-500 group-hover:text-crimson-500">
                    <span>VER EVIDENCIA EXIGIDA</span>
                    <RotateCw className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Back */}
                <div className="flip-card-face flip-card-back border border-crimson-600 bg-gradient-to-br from-crimson-900/25 to-void-900 p-5 flex flex-col justify-between shadow-[0_0_20px_rgba(220,38,38,0.2)]">
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-crimson-400 mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5" /> RESPUESTA Y EVIDENCIA
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">{card.evidence}</p>
                  </div>
                  <div className="pt-3 border-t border-crimson-600/30 flex items-center justify-between text-[11px] font-mono uppercase text-neutral-400">
                    <span>VOLVER A LA PREGUNTA</span>
                    <RotateCw className="w-3.5 h-3.5" />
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
