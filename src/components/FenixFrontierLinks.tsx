import React, { useRef, useState } from "react";
import { ArrowUpRight, FileBadge2, Github, Globe, Linkedin } from "lucide-react";

const GLYPHS = "0101#X/[]";

function useBinaryScramble(target: string) {
  const [text, setText] = useState(target);
  const timerRef = useRef<number | null>(null);

  const trigger = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    let step = 0;
    const total = target.length + 4;
    timerRef.current = window.setInterval(() => {
      step += 1;
      const locked = Math.max(0, step - 3);
      const next = target
        .split("")
        .map((ch, idx) => {
          if (ch === " " || ch === "·") return ch;
          if (idx < locked) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");
      setText(next);
      if (step >= total) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setText(target);
      }
    }, 28);
  };

  const reset = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setText(target);
  };

  return { text, trigger, reset };
}

export default function FenixFrontierLinks() {
  const cvScramble = useBinaryScramble("VER DOSSIER");
  const ninjaScramble = useBinaryScramble("NINJA");
  const binarioScramble = useBinaryScramble("BINARIO");
  const spotRef = useRef<HTMLDivElement | null>(null);

  const handleSpotMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = spotRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pl-1">
      {/* 1. CTA Principal: LinkedIn */}
      <a
        href="https://www.linkedin.com/in/fenixbinario/"
        target="_blank"
        rel="noopener noreferrer"
        className="glitch-btn px-5 py-2.5 text-xs"
      >
        <span className="glitch-label">
          <Linkedin className="w-3.5 h-3.5" />
          LinkedIn
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </a>

      {/* 2. Botón CV con Border Beam giratorio + Expansión suave + Scramble binario */}
      <a
        href="https://fenixbinario.com/aboutme/"
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={cvScramble.trigger}
        onMouseLeave={cvScramble.reset}
        className="fenix-border-beam group inline-block transition-shadow"
        title="Ver CV y dossier completo en fenixbinario.com"
      >
        <span className="relative overflow-hidden flex items-center gap-2 bg-void-900 px-3.5 py-2.5 text-xs font-mono uppercase font-bold text-white">
          <span className="fenix-scan-line pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-crimson-500/20 to-transparent opacity-0" />
          <FileBadge2 className="w-3.5 h-3.5 text-crimson-500 shrink-0 relative z-10" />
          <span className="relative z-10">CV</span>
          <span className="relative z-10 max-w-0 overflow-hidden opacity-0 group-hover:max-w-[130px] group-hover:opacity-100 transition-all duration-300 whitespace-nowrap text-crimson-400">
            · {cvScramble.text}
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-crimson-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0 relative z-10" />
        </span>
      </a>

      {/* 3. Módulo Split-Channel 2-en-1 para los 2 GitHub con Spotlight Magnético */}
      <div
        ref={spotRef}
        onMouseMove={handleSpotMove}
        className="fenix-spotlight inline-flex items-stretch border border-neutral-800 hover:border-crimson-600/60 bg-void-900 text-xs font-mono uppercase transition-colors"
      >
        <span className="inline-flex items-center justify-center px-2.5 text-neutral-400 border-r border-neutral-800 relative z-10">
          <Github className="w-3.5 h-3.5 text-crimson-500" />
        </span>

        <a
          href="https://github.com/fenixninja"
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={ninjaScramble.trigger}
          onMouseLeave={ninjaScramble.reset}
          className="relative z-10 inline-flex items-center gap-1 px-3 py-2.5 text-neutral-300 hover:text-white hover:bg-crimson-600/20 border-r border-neutral-800 transition-colors"
          title="GitHub @fenixninja"
        >
          <span className="w-[42px] text-center">{ninjaScramble.text}</span>
          <ArrowUpRight className="w-3 h-3 text-crimson-500" />
        </a>

        <a
          href="https://github.com/fenixbinario"
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={binarioScramble.trigger}
          onMouseLeave={binarioScramble.reset}
          className="relative z-10 inline-flex items-center gap-1 px-3 py-2.5 text-neutral-300 hover:text-white hover:bg-crimson-600/20 transition-colors"
          title="GitHub @fenixbinario"
        >
          <span className="w-[58px] text-center">{binarioScramble.text}</span>
          <ArrowUpRight className="w-3 h-3 text-crimson-500" />
        </a>
      </div>

      {/* 4. Chip compacto fenix.ninja */}
      <a
        href="https://fenix.ninja"
        target="_blank"
        rel="noopener noreferrer"
        className="fenix-reticle inline-flex items-center gap-1.5 border border-neutral-800 hover:border-white bg-void-900 px-3 py-2.5 text-xs font-mono uppercase text-neutral-400 hover:text-white transition-colors"
        title="Web principal fenix.ninja"
      >
        <Globe className="w-3.5 h-3.5 text-neutral-500" />
        <span>fenix.ninja</span>
        <ArrowUpRight className="w-3 h-3" />
      </a>
    </div>
  );
}
