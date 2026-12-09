import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Play, Pause, RotateCcw, FastForward, Volume2, VolumeX, FileText, ChevronDown, ChevronUp, Subtitles } from "lucide-react";

const AUTO_VOICE_KEY = "fenix_auto_voice_v1";

function readAutoVoicePref(): boolean {
  try {
    const raw = localStorage.getItem(AUTO_VOICE_KEY);
    if (raw === "false") return false;
    return true;
  } catch {
    return true;
  }
}

interface Props {
  audioUrl: string;
  title: string;
  script: string;
  eyebrow?: string;
  autoPlaySignal?: number;
  autoPlayOnMount?: boolean;
  compact?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  onListened?: () => void;
}

interface TimedWord {
  text: string;
  startRatio: number;
  endRatio: number;
  chunkIdx: number;
}

const SPEEDS = [1, 1.25, 1.5, 2];

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function buildTimedSubtitles(rawScript: string): { cleanText: string; words: TimedWord[]; chunks: TimedWord[][] } {
  const cleanText = rawScript.replace(/\[[^\]]+\]\s*/g, "").replace(/\s+/g, " ").trim();
  const tokens = cleanText.split(" ").filter(Boolean);

  // Compute phonetic/punctuation weights for natural Spanish pacing
  const weights = tokens.map((tok) => {
    const letters = tok.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ0-9]/g, "").length;
    let w = Math.max(2.2, letters * 0.95);
    if (tok.includes("...")) w += 8.5;
    else if (/[.?!]$/.test(tok)) w += 6.5;
    else if (/[,;:—]$/.test(tok)) w += 3.5;
    return w;
  });

  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

  // Group into Reel-style chunks (5-7 words, breaking naturally on punctuation)
  const chunks: TimedWord[][] = [];
  const words: TimedWord[] = [];
  let acc = 0;
  let currentChunk: TimedWord[] = [];

  tokens.forEach((tok, idx) => {
    const startRatio = acc / totalWeight;
    acc += weights[idx];
    const endRatio = acc / totalWeight;

    const item: TimedWord = {
      text: tok,
      startRatio,
      endRatio,
      chunkIdx: chunks.length,
    };
    words.push(item);
    currentChunk.push(item);

    const endsSentence = /[.?!]$/.test(tok) || tok.includes("...");
    const endsClause = /[,;:]$/.test(tok);
    const shouldBreak =
      currentChunk.length >= 7 ||
      (endsSentence && currentChunk.length >= 3) ||
      (endsClause && currentChunk.length >= 5);

    if (shouldBreak) {
      chunks.push(currentChunk);
      currentChunk = [];
    }
  });

  if (currentChunk.length > 0) {
    chunks.push(currentChunk);
  }

  return { cleanText, words, chunks };
}

export default function GuideAudioPlayer({
  audioUrl,
  title,
  script,
  eyebrow = "VOZ FENIX // AUDIO",
  autoPlaySignal = 0,
  autoPlayOnMount = true,
  compact = false,
  onPlayingChange,
  onListened,
}: Props) {
  const instanceId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const prevUrlRef = useRef<string>(audioUrl);
  const listenedFiredRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [showScript, setShowScript] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [autoVoice, setAutoVoice] = useState(true);
  const [waitingUnlock, setWaitingUnlock] = useState(false);

  const { cleanText, words, chunks } = useMemo(() => buildTimedSubtitles(script), [script]);

  useEffect(() => {
    setAutoVoice(readAutoVoicePref());
    const onPrefChange = (ev: Event) => {
      const val = (ev as CustomEvent<boolean>).detail;
      if (typeof val === "boolean") setAutoVoice(val);
    };
    window.addEventListener("fenix-auto-voice-changed", onPrefChange);
    return () => window.removeEventListener("fenix-auto-voice-changed", onPrefChange);
  }, []);

  // Single-audio lock: pause this player if another GuideAudioPlayer starts playing
  useEffect(() => {
    const onOtherPlaying = (ev: Event) => {
      const otherId = (ev as CustomEvent<{ id: string }>).detail?.id;
      if (otherId && otherId !== instanceId && audioRef.current) {
        audioRef.current.pause();
        setWaitingUnlock(false);
      }
    };
    window.addEventListener("fenix-audio-playing", onOtherPlaying);
    return () => window.removeEventListener("fenix-audio-playing", onOtherPlaying);
  }, [instanceId]);

  const toggleAutoVoice = () => {
    const next = !autoVoice;
    setAutoVoice(next);
    if (!next) setWaitingUnlock(false);
    try {
      localStorage.setItem(AUTO_VOICE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("fenix-auto-voice-changed", { detail: next }));
  };

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const syncDuration = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration);
      }
    };

    const syncAll = () => {
      syncDuration();
      const ct = el.currentTime || 0;
      setCurrentTime(ct);
      if (!listenedFiredRef.current && Number.isFinite(el.duration) && el.duration > 0 && ct / el.duration >= 0.7) {
        listenedFiredRef.current = true;
        onListened?.();
      }
    };

    const onPlay = () => {
      syncDuration();
      setPlaying(true);
      setWaitingUnlock(false);
      onPlayingChange?.(true);
      window.dispatchEvent(new CustomEvent("fenix-audio-playing", { detail: { id: instanceId } }));
    };
    const onPause = () => {
      setPlaying(false);
      onPlayingChange?.(false);
    };
    const onEnd = () => {
      setPlaying(false);
      onPlayingChange?.(false);
      syncDuration();
      setCurrentTime(el.duration || 0);
      if (!listenedFiredRef.current) {
        listenedFiredRef.current = true;
        onListened?.();
      }
    };

    // Hydrate immediately if metadata is already loaded before React mounted
    syncAll();

    el.addEventListener("loadedmetadata", syncDuration);
    el.addEventListener("durationchange", syncDuration);
    el.addEventListener("canplay", syncDuration);
    el.addEventListener("timeupdate", syncAll);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onEnd);

    return () => {
      el.removeEventListener("loadedmetadata", syncDuration);
      el.removeEventListener("durationchange", syncDuration);
      el.removeEventListener("canplay", syncDuration);
      el.removeEventListener("timeupdate", syncAll);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnd);
    };
  }, [audioUrl]);

  // Reset when track changes & auto-play seamlessly (with canplay retry + first-interaction unlock fallback)
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    let cancelled = false;
    listenedFiredRef.current = false;

    const urlChanged = prevUrlRef.current !== audioUrl;
    prevUrlRef.current = audioUrl;

    if (urlChanged) {
      el.pause();
      el.currentTime = 0;
      setCurrentTime(0);
      setPlaying(false);
      setWaitingUnlock(false);
      onPlayingChange?.(false);
      el.load();
    }

    const stopOnNav = () => {
      cancelled = true;
      el.pause();
    };
    document.addEventListener("astro:before-swap", stopOnNav, { once: true });

    const shouldAutoPlay = autoPlaySignal > 0 || (autoPlayOnMount && readAutoVoicePref());
    if (!shouldAutoPlay) {
      return () => {
        cancelled = true;
        document.removeEventListener("astro:before-swap", stopOnNav);
        el.pause();
      };
    }

    const unlockAndPlay = (ev: Event) => {
      // Never collide with clicks inside the player itself (Play/Pause/Auto/Seek buttons)
      if (ev.target instanceof Node && containerRef.current?.contains(ev.target)) {
        return;
      }
      window.removeEventListener("click", unlockAndPlay);
      window.removeEventListener("keydown", unlockAndPlay);
      if (cancelled || !audioRef.current) return;
      if (!readAutoVoicePref() && autoPlaySignal === 0) {
        setWaitingUnlock(false);
        return;
      }
      setWaitingUnlock(false);
      audioRef.current.play().catch(() => {
        if (!cancelled) setPlaying(false);
      });
    };

    const tryPlay = () => {
      if (cancelled || !audioRef.current) return;
      const audioEl = audioRef.current;
      // Ensure browser starts loading if preload was deferred
      if (audioEl.readyState === 0 && audioEl.networkState === 0) {
        audioEl.load();
      }
      const promise = audioEl.play();
      if (promise !== undefined) {
        promise.catch((err: unknown) => {
          if (cancelled) return;
          const name = err instanceof Error ? err.name : "";
          if (name === "AbortError" && audioRef.current) {
            audioRef.current.addEventListener("canplay", tryPlay, { once: true });
            return;
          }
          setPlaying(false);
          setWaitingUnlock(true);
          window.addEventListener("click", unlockAndPlay);
          window.addEventListener("keydown", unlockAndPlay, { once: true });
        });
      }
    };

    // Always invoke play() immediately: calling play() triggers buffering and uses active user gesture
    tryPlay();

    return () => {
      cancelled = true;
      el.removeEventListener("canplay", tryPlay);
      document.removeEventListener("astro:before-swap", stopOnNav);
      window.removeEventListener("click", unlockAndPlay);
      window.removeEventListener("keydown", unlockAndPlay);
      el.pause();
    };
  }, [audioUrl, autoPlaySignal, autoPlayOnMount]);

  // Smooth 60fps progress & subtitle loop while playing
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    const tick = () => {
      const el = audioRef.current;
      if (el) {
        if (Number.isFinite(el.duration) && el.duration > 0) {
          setDuration(el.duration);
        }
        setCurrentTime(el.currentTime || 0);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    setWaitingUnlock(false);
    if (!el.paused) {
      el.pause();
    } else {
      el.play().catch(() => setPlaying(false));
    }
  };

  const skip = (delta: number) => {
    const el = audioRef.current;
    if (!el) return;
    const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration;
    const next = Math.max(0, Math.min(dur || 0, el.currentTime + delta));
    el.currentTime = next;
    setCurrentTime(next);
  };

  const cycleSpeed = () => {
    const next = (speedIdx + 1) % SPEEDS.length;
    setSpeedIdx(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEEDS[next];
    }
  };

  const ratio = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;
  const pct = ratio * 100;

  // Find active word & Reel chunk
  const activeWordIdx = useMemo(() => {
    if (words.length === 0) return -1;
    if (ratio <= 0 && !playing) return 0;
    const idx = words.findIndex((w) => ratio >= w.startRatio && ratio < w.endRatio);
    return idx === -1 ? words.length - 1 : idx;
  }, [words, ratio, playing]);

  const activeChunk = useMemo(() => {
    if (activeWordIdx < 0 || !words[activeWordIdx]) return chunks[0] || [];
    return chunks[words[activeWordIdx].chunkIdx] || chunks[0] || [];
  }, [activeWordIdx, words, chunks]);

  return (
    <div ref={containerRef} className={`border border-crimson-600/50 bg-void-800 ${compact ? "p-4" : "p-5"} shadow-[0_0_24px_rgba(220,38,38,0.12)] animate-fade-in-up`}>
      <audio ref={audioRef} src={audioUrl} preload="auto" />

      <div className={`flex flex-col ${compact ? "gap-3" : "md:flex-row md:items-center justify-between gap-4"}`}>
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pausar audio" : "Reproducir audio"}
            className={`${compact ? "h-10 w-10" : "h-12 w-12"} shrink-0 bg-crimson-600 text-void-900 hover:bg-white transition-colors flex items-center justify-center shadow-[0_0_18px_rgba(220,38,38,0.45)] cursor-pointer`}
          >
            {playing ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-crimson-500">
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{eyebrow}</span>
              {waitingUnlock && !playing && (
                <span className="px-1.5 py-0.5 bg-crimson-600/20 border border-crimson-600 text-[9px] text-white animate-pulse whitespace-nowrap">
                  CLIC PARA ACTIVAR VOZ
                </span>
              )}
              <span className="inline-flex items-end gap-0.5 h-3 ml-1 shrink-0" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={`w-0.5 bg-crimson-500 transition-all ${
                      playing ? "eq-bar" : "h-1 opacity-40"
                    }`}
                    style={playing ? { animationDelay: `${bar * 0.14}s` } : undefined}
                  />
                ))}
              </span>
            </div>
            <div className={`font-display font-bold ${compact ? "text-xs" : "text-sm"} text-white uppercase tracking-tight truncate mt-0.5`}>
              {title}
            </div>
          </div>
        </div>

        <div className={`flex flex-wrap items-center gap-1.5 ${compact ? "w-full justify-between pt-2 border-t border-neutral-900" : "shrink-0"}`}>
          <button
            type="button"
            onClick={() => skip(-10)}
            className="px-2.5 py-1.5 border border-neutral-800 bg-void-900 text-xs font-mono text-neutral-300 hover:border-crimson-600 hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
            title="Retroceder 10 segundos"
          >
            <RotateCcw className="w-3 h-3" /> -10s
          </button>
          <button
            type="button"
            onClick={() => skip(10)}
            className="px-2.5 py-1.5 border border-neutral-800 bg-void-900 text-xs font-mono text-neutral-300 hover:border-crimson-600 hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
            title="Avanzar 10 segundos"
          >
            +10s <FastForward className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={cycleSpeed}
            className="px-2.5 py-1.5 border border-crimson-600/40 bg-crimson-600/10 text-xs font-mono font-bold text-crimson-500 hover:bg-crimson-600 hover:text-white transition-colors cursor-pointer"
            title="Cambiar velocidad"
          >
            {SPEEDS[speedIdx]}x
          </button>
          <button
            type="button"
            onClick={() => setCaptionsOn((c) => !c)}
            className={`px-2.5 py-1.5 border text-xs font-mono uppercase transition-colors inline-flex items-center gap-1 cursor-pointer ${
              captionsOn
                ? "border-crimson-600 bg-crimson-600/20 text-white"
                : "border-neutral-800 bg-void-900 text-neutral-500 hover:text-white"
            }`}
            title="Activar o desactivar subtítulos estilo Reel"
          >
            <Subtitles className="w-3.5 h-3.5" /> CC
          </button>
          <button
            type="button"
            onClick={toggleAutoVoice}
            className={`px-2.5 py-1.5 border text-xs font-mono uppercase transition-colors inline-flex items-center gap-1 cursor-pointer ${
              autoVoice
                ? "border-crimson-600 bg-crimson-600/20 text-white"
                : "border-neutral-800 bg-void-900 text-neutral-500 hover:text-white"
            }`}
            title="Activar o desactivar reproducción automática al navegar"
          >
            {autoVoice ? <Volume2 className="w-3 h-3 text-crimson-500" /> : <VolumeX className="w-3 h-3" />}
            Auto
          </button>
          <button
            type="button"
            onClick={() => setShowScript((s) => !s)}
            className="px-2.5 py-1.5 border border-neutral-800 bg-void-900 text-xs font-mono text-neutral-300 hover:border-white hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
          >
            <FileText className="w-3 h-3" />
            Texto
            {showScript ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Seek bar (60fps smooth + playhead) */}
      <div className="mt-4 flex items-center gap-3">
        <span className="text-[11px] font-mono text-neutral-300 w-10 tabular-nums">{fmtTime(currentTime)}</span>
        <div
          role="slider"
          aria-label="Progreso del audio"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          className="relative flex-1 h-2.5 bg-void-900 border border-neutral-800 hover:border-crimson-600/60 cursor-pointer group"
          onClick={(e) => {
            const el = audioRef.current;
            if (!el) return;
            const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration;
            if (!dur) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            el.currentTime = clickRatio * dur;
            setCurrentTime(clickRatio * dur);
          }}
        >
          <div
            className="h-full bg-gradient-to-r from-crimson-700 via-crimson-600 to-crimson-500 shadow-[0_0_12px_rgba(220,38,38,0.65)]"
            style={{ width: `${pct}%` }}
          />
          {duration > 0 && (
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-4 bg-white border border-crimson-600 shadow-[0_0_8px_rgba(220,38,38,0.85)] pointer-events-none"
              style={{ left: `${pct}%` }}
            />
          )}
        </div>
        <span className="text-[11px] font-mono text-neutral-400 w-10 text-right tabular-nums">
          {fmtTime(duration)}
        </span>
      </div>

      {/* Subtítulos estilo Reel / Karaoke en vivo */}
      {captionsOn && (playing || currentTime > 0) && activeChunk.length > 0 && (
        <div
          className="mt-4 border border-crimson-600/35 bg-void-900/95 px-4 py-3.5 text-center min-h-[60px] flex items-center justify-center relative overflow-hidden"
          aria-live="polite"
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-crimson-600" />
          <p className="font-display font-bold text-sm sm:text-base md:text-lg tracking-wide leading-snug flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            {activeChunk.map((w, i) => {
              const isPast = ratio >= w.endRatio;
              const isActive = ratio >= w.startRatio && ratio < w.endRatio;
              return (
                <span
                  key={`${w.chunkIdx}-${i}`}
                  className={`transition-all duration-150 ${
                    isActive
                      ? "text-crimson-500 scale-105 drop-shadow-[0_0_12px_rgba(239,68,68,0.75)]"
                      : isPast
                        ? "text-white"
                        : "text-neutral-500"
                  }`}
                >
                  {w.text}
                </span>
              );
            })}
          </p>
        </div>
      )}

      {/* Full text toggle */}
      {showScript && (
        <div className="mt-4 pt-3 border-t border-neutral-800 text-xs text-neutral-300 leading-relaxed">
          <div className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 mb-1">
            Texto completo
          </div>
          <p>{cleanText}</p>
        </div>
      )}
    </div>
  );
}
