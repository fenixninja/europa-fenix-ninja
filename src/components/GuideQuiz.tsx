import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, XCircle, RotateCcw, Zap } from "lucide-react";
import type { QuizQuestion } from "../data/guideInteractions";

export const GUIDE_PROGRESS_STORAGE_KEY = "europa_fenix_guide_progress_v1";

export interface GuideMasteryRecord {
  score: number;
  total: number;
  mastered: boolean;
  updatedAt: string;
}

interface Props {
  guideNumber: string;
  questions: QuizQuestion[];
}

export default function GuideQuiz({ guideNumber, questions }: Props) {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [savedMastery, setSavedMastery] = useState<GuideMasteryRecord | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(GUIDE_PROGRESS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, GuideMasteryRecord>;
        if (parsed[guideNumber]) {
          setSavedMastery(parsed[guideNumber]);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [guideNumber]);

  const answeredCount = Object.keys(selected).length;
  const correctCount = questions.reduce(
    (acc, q, idx) => acc + (selected[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const finished = answeredCount === questions.length;
  const masteredNow = finished && correctCount >= Math.ceil(questions.length * 0.66);

  useEffect(() => {
    if (!finished) return;
    const record: GuideMasteryRecord = {
      score: correctCount,
      total: questions.length,
      mastered: masteredNow,
      updatedAt: new Date().toISOString(),
    };
    setSavedMastery(record);
    try {
      const raw = localStorage.getItem(GUIDE_PROGRESS_STORAGE_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, GuideMasteryRecord>) : {};
      map[guideNumber] = record;
      localStorage.setItem(GUIDE_PROGRESS_STORAGE_KEY, JSON.stringify(map));
      window.dispatchEvent(new CustomEvent("guide-progress-updated"));
    } catch {
      // Ignore storage errors
    }
  }, [finished, correctCount, masteredNow, guideNumber, questions.length]);

  const reset = () => {
    setSelected({});
  };

  return (
    <section className="border border-neutral-800 bg-void-800 p-6 sm:p-8 space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-crimson-500">
            <Zap className="w-4 h-4" /> SIMULACRO DE VALIDACIÓN // 100% LOCAL
          </div>
          <h2 className="font-display font-bold text-base sm:text-lg uppercase tracking-tight text-white mt-1">
            Test Rápido de la Guía {guideNumber}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {savedMastery?.mastered && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-500/15 border border-green-500/50 text-green-400 text-xs font-mono uppercase font-bold">
              <Award className="w-3.5 h-3.5" /> GUÍA DOMINADA ({savedMastery.score}/{savedMastery.total})
            </span>
          )}
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 px-3 py-1 border border-neutral-800 text-xs font-mono uppercase text-neutral-400 hover:border-crimson-600 hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reintentar
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const picked = selected[qIdx];
          const hasPicked = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div key={q.question} className="border border-neutral-800 bg-void-900 p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                  <span className="font-mono text-crimson-500 mr-2">0{qIdx + 1}.</span>
                  {q.question}
                </h3>
                <span className="text-[10px] font-mono uppercase text-neutral-500 shrink-0">{q.article}</span>
              </div>

              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isThisPicked = picked === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;
                  let cls =
                    "border-neutral-800 bg-void-800 text-neutral-300 hover:border-crimson-600 hover:text-white";
                  if (hasPicked) {
                    if (isThisCorrect) {
                      cls = "border-green-500 bg-green-500/15 text-white";
                    } else if (isThisPicked && !isThisCorrect) {
                      cls = "border-crimson-500 bg-crimson-600/20 text-crimson-300";
                    } else {
                      cls = "border-neutral-900 bg-void-900 text-neutral-500 opacity-70";
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={hasPicked}
                      onClick={() => setSelected((prev) => ({ ...prev, [qIdx]: optIdx }))}
                      className={`w-full text-left border px-4 py-3 text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${cls}`}
                    >
                      <span>{opt}</span>
                      {hasPicked && isThisCorrect && <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />}
                      {hasPicked && isThisPicked && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-crimson-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasPicked && (
                <div
                  className={`p-3 text-xs leading-relaxed border ${
                    isCorrect
                      ? "border-green-500/40 bg-green-500/10 text-neutral-200"
                      : "border-crimson-600/50 bg-crimson-600/10 text-neutral-200"
                  }`}
                >
                  <strong className={isCorrect ? "text-green-400 font-mono uppercase" : "text-crimson-400 font-mono uppercase"}>
                    {isCorrect ? "✓ CORRECTO" : "✗ REVISAR"} ({q.article}):{" "}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {finished && (
        <div
          className={`p-4 border flex flex-wrap items-center justify-between gap-3 ${
            masteredNow
              ? "border-green-500/60 bg-green-500/10"
              : "border-crimson-600/60 bg-crimson-600/10"
          }`}
        >
          <div className="text-sm text-white">
            <strong className="font-display uppercase mr-2">
              Resultado: {correctCount} / {questions.length}
            </strong>
            <span className="text-xs text-neutral-300">
              {masteredNow
                ? "Has superado el simulacro. Progreso guardado en tu navegador."
                : "Necesitas al menos 2/3 aciertos para marcar esta guía como dominada."}
            </span>
          </div>
          <a
            href="/guias"
            className="text-xs font-mono uppercase tracking-widest text-crimson-500 hover:text-white transition-colors"
          >
            Ver progreso global →
          </a>
        </div>
      )}
    </section>
  );
}
