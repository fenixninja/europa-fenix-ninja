import React, { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, RotateCcw, FastForward, Volume2, VolumeX, FileText, ChevronDown, ChevronUp, Subtitles } from "lucide-react";
import { getAudioEngine, type AudioSnapshot } from "../lib/audioEngine";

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

  const weights = tokens.map((tok) => {
    const letters = tok.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ0-9]/g, "").length;
    let w = Math.max(2.2, letters * 0.95);
    if (tok.includes("...")) w += 8.5;
    else if (/[.?!]$/.test(tok)) w += 6.5;
    else if (/[,;:—]$/.test(tok)) w += 3.5;
    return w;
  });

  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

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
  const listenedFiredRef = useRef(false);
  const [snap, setSnap] = useState<AudioSnapshot>({
    url: "",
    playing: false,
    currentTime: 0,
    duration: 0,
    playbackRate: 1,
    waitingUnlock: false,
    autoVoice: true,
  });
  const [speedIdx, setSpeedIdx] = useState(0);
  const [showScript, setShowScript] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);

  const { cleanText, words, chunks } = useMemo(() => buildTimedSubtitles(script), [script]);

  const isThisTrack = snap.url === audioUrl;
  const playing = isThisTrack && snap.playing;
  const currentTime = isThisTrack ? snap.currentTime : 0;
  const duration = isThisTrack ? snap.duration : 0;
  const waitingUnlock = isThisTrack && snap.waitingUnlock && !playing;
  const autoVoice = snap.autoVoice;

  // Subscribe to singleton audio engine
  useEffect(() => {
    const engine = getAudioEngine();
    const unsub = engine.subscribe((next) => {
      setSnap(next);
      const activePlaying = next.url === audioUrl && next.playing;
      onPlayingChange?.(activePlaying);
      if (
        next.url === audioUrl &&
        !listenedFiredRef.current &&
        next.duration > 0 &&
        next.currentTime / next.duration >= 0.7
      ) {
        listenedFiredRef.current = true;
        onListened?.();
      }
    });
    return unsub;
  }, [audioUrl]);

  // Auto-play on mount / track change / explicit card signal
  useEffect(() => {
    listenedFiredRef.current = false;
    const engine = getAudioEngine();
    if (autoPlaySignal > 0) {
      engine.playUrl(audioUrl, true);
    } else if (autoPlayOnMount) {
      engine.autoPlayIfAllowed(audioUrl);
    }
  }, [audioUrl, autoPlaySignal, autoPlayOnMount]);

  // Smooth 60fps progress & subtitle loop while this track is playing
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    const engine = getAudioEngine();
    const tick = () => {
      setSnap(engine.getSnapshot());
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const togglePlay = () => {
    getAudioEngine().toggle(audioUrl);
  };

  const skip = (delta: number) => {
    getAudioEngine().skip(audioUrl, delta);
  };

  const cycleSpeed = () => {
    const next = (speedIdx + 1) % SPEEDS.length;
    setSpeedIdx(next);
    getAudioEngine().setPlaybackRate(SPEEDS[next]);
  };

  const toggleAutoVoice = () => {
    getAudioEngine().setAutoVoice(!autoVoice);
  };

  const ratio = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;
  const pct = ratio * 100;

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
    <div
      data-fenix-audio-player
      data-audio-src={audioUrl}
      data-audio-playing={playing ? "true" : "false"}
      className={`border border-crimson-600/50 bg-void-800 ${compact ? "p-4" : "p-5"} shadow-[0_0_24px_rgba(220,38,38,0.12)] animate-fade-in-up`}
    >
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
              {waitingUnlock && (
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
            if (!duration) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            getAudioEngine().seek(audioUrl, clickRatio * duration);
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
        <span className="text-[11px] font-mono text-neutral-500 w-10 text-right tabular-nums">
          {fmtTime(duration)}
        </span>
      </div>

      {/* Reel-style Karaoke Live Subtitles */}
      {captionsOn && activeChunk.length > 0 && (
        <div className="mt-4 border border-neutral-800/90 border-l-2 border-l-crimson-600 bg-void-900/95 px-4 py-3.5 min-h-[64px] flex items-center justify-center text-center">
          <p className="font-display text-sm sm:text-base md:text-lg font-bold tracking-wide leading-snug flex flex-wrap justify-center gap-x-1.5 gap-y-1">
            {activeChunk.map((w, idx) => {
              const globalIdx = words.indexOf(w);
              const isCurrent = playing && globalIdx === activeWordIdx;
              const isPast = playing && globalIdx < activeWordIdx;
              return (
                <span
                  key={`${w.text}-${idx}`}
                  className={
                    isCurrent
                      ? "text-crimson-500 scale-105 transition-transform duration-100 drop-shadow-[0_0_10px_rgba(239,68,68,0.85)]"
                      : isPast
                        ? "text-white transition-colors duration-150"
                        : playing
                          ? "text-neutral-500 transition-colors duration-150"
                          : "text-neutral-300"
                  }
                >
                  {w.text}
                </span>
              );
            })}
          </p>
        </div>
      )}

      {showScript && (
        <div className="mt-4 pt-4 border-t border-neutral-800 text-sm text-neutral-300 leading-relaxed">
          {cleanText}
        </div>
      )}
    </div>
  );
}
