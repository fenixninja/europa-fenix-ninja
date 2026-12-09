import React, { useEffect, useState } from "react";
import { Award, Volume2 } from "lucide-react";
import { GUIDE_PROGRESS_STORAGE_KEY, type GuideMasteryRecord } from "./GuideQuiz";

interface Props {
  totalGuides: number;
}

export default function GuidesProgressBanner({ totalGuides }: Props) {
  const [masteredNumbers, setMasteredNumbers] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      try {
        const raw = localStorage.getItem(GUIDE_PROGRESS_STORAGE_KEY);
        if (!raw) return;
        const map = JSON.parse(raw) as Record<string, GuideMasteryRecord>;
        const done = Object.entries(map)
          .filter(([, rec]) => rec?.mastered)
          .map(([num]) => num)
          .sort();
        setMasteredNumbers(done);
      } catch {
        // Ignore storage errors
      }
    };
    sync();
    window.addEventListener("guide-progress-updated", sync);
    return () => window.removeEventListener("guide-progress-updated", sync);
  }, []);

  const pct = Math.round((masteredNumbers.length / totalGuides) * 100);

  return (
    <div className="border border-neutral-800 bg-void-800 p-5 mb-10 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Award className="w-5 h-5 text-crimson-500" />
          <div>
            <div className="font-display font-bold text-xs uppercase tracking-widest text-white">
              Progreso de Dominio del EU AI Act
            </div>
            <div className="text-xs font-mono text-neutral-400 flex items-center gap-2 mt-0.5">
              <span>{masteredNumbers.length} / {totalGuides} guías dominadas ({pct}%)</span>
              <span className="text-neutral-700">|</span>
              <span className="inline-flex items-center gap-1 text-crimson-500">
                <Volume2 className="w-3.5 h-3.5" /> 16 Audio Briefings + Tests + Flashcards
              </span>
            </div>
          </div>
        </div>

        {masteredNumbers.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {masteredNumbers.map((num) => (
              <span
                key={num}
                className="text-[10px] font-mono font-bold px-2 py-0.5 bg-green-500/15 border border-green-500/50 text-green-400"
              >
                G{num} ✓
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="h-1.5 w-full bg-void-900 border border-neutral-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-crimson-600 to-crimson-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
