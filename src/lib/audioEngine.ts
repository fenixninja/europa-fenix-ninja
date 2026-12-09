/**
 * Single Global HTMLAudioElement Engine for europa.fenix.ninja.
 *
 * Why a singleton on window?
 * 1. Physically guarantees only ONE voice can ever play at a time across all Astro islands.
 * 2. Persists across Astro ClientRouter soft navigations so once Brave/Chrome/Safari
 *    unlocks this audio element on the first user gesture, every subsequent page
 *    auto-plays seamlessly without re-triggering autoplay blocks.
 * 3. Zero race conditions between Play button clicks, unlock listeners, and React effects.
 */

export const AUTO_VOICE_KEY = "fenix_auto_voice_v1";

export interface AudioSnapshot {
  url: string;
  playing: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  waitingUnlock: boolean;
  autoVoice: boolean;
}

type Listener = (snap: AudioSnapshot) => void;

class FenixAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private url = "";
  private waitingUnlock = false;
  private autoVoice = true;
  private unlocked = false;
  private listeners = new Set<Listener>();
  private unlockBound = false;
  private navBound = false;

  private ensureInit(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = "auto";
      this.autoVoice = this.readAutoPref();

      const emit = () => this.emit();
      this.audio.addEventListener("loadedmetadata", emit);
      this.audio.addEventListener("durationchange", emit);
      this.audio.addEventListener("canplay", emit);
      this.audio.addEventListener("timeupdate", emit);
      this.audio.addEventListener("play", () => {
        this.unlocked = true;
        this.waitingUnlock = false;
        this.emit();
      });
      this.audio.addEventListener("pause", emit);
      this.audio.addEventListener("ended", emit);
    }

    if (!this.navBound && typeof document !== "undefined") {
      this.navBound = true;
      document.addEventListener("astro:before-swap", () => {
        if (this.audio && !this.audio.paused) {
          this.audio.pause();
        }
      });
    }

    return this.audio;
  }

  private readAutoPref(): boolean {
    try {
      return localStorage.getItem(AUTO_VOICE_KEY) !== "false";
    } catch {
      return true;
    }
  }

  private bindGlobalUnlock(): void {
    if (this.unlockBound || typeof window === "undefined") return;
    this.unlockBound = true;

    const onGesture = (ev: Event) => {
      // Ignore clicks directly inside an audio player (handled by its own Play/Pause buttons)
      const target = ev.target as HTMLElement | null;
      if (target && target.closest?.("[data-fenix-audio-player]")) {
        return;
      }
      this.unbindGlobalUnlock();
      if (!this.waitingUnlock || !this.autoVoice || !this.url) return;
      this.playUrl(this.url, true);
    };

    (window as unknown as { __fenixUnlockHandler?: (e: Event) => void }).__fenixUnlockHandler = onGesture;
    window.addEventListener("click", onGesture);
    window.addEventListener("keydown", onGesture, { once: true });
  }

  private unbindGlobalUnlock(): void {
    if (!this.unlockBound || typeof window === "undefined") return;
    this.unlockBound = false;
    const handler = (window as unknown as { __fenixUnlockHandler?: (e: Event) => void }).__fenixUnlockHandler;
    if (handler) {
      window.removeEventListener("click", handler);
      window.removeEventListener("keydown", handler);
    }
  }

  public getSnapshot(): AudioSnapshot {
    const a = this.audio;
    return {
      url: this.url,
      playing: a ? !a.paused && !a.ended : false,
      currentTime: a ? a.currentTime || 0 : 0,
      duration: a && Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 0,
      playbackRate: a ? a.playbackRate || 1 : 1,
      waitingUnlock: this.waitingUnlock,
      autoVoice: this.autoVoice,
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public subscribe(fn: Listener): () => void {
    this.ensureInit();
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  public setAutoVoice(next: boolean): void {
    this.autoVoice = next;
    if (!next) {
      this.waitingUnlock = false;
      this.unbindGlobalUnlock();
    }
    try {
      localStorage.setItem(AUTO_VOICE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
    this.emit();
  }

  public playUrl(targetUrl: string, fromUserGesture = false): void {
    const a = this.ensureInit();
    if (!a || !targetUrl) return;

    if (fromUserGesture) {
      this.unlocked = true;
      this.waitingUnlock = false;
      this.unbindGlobalUnlock();
    }

    if (this.url !== targetUrl) {
      a.pause();
      this.url = targetUrl;
      a.src = targetUrl;
      a.currentTime = 0;
    }

    const p = a.play();
    if (p !== undefined) {
      p.catch((err: unknown) => {
        const name = err instanceof Error ? err.name : "";
        if (name === "AbortError") {
          // Transient interruption while switching src; ignore cleanly
          return;
        }
        // Blocked by browser autoplay policy (NotAllowedError)
        this.waitingUnlock = true;
        this.bindGlobalUnlock();
        this.emit();
      });
    }
    this.emit();
  }

  public autoPlayIfAllowed(targetUrl: string): void {
    this.ensureInit();
    if (!this.autoVoice) return;
    this.playUrl(targetUrl, this.unlocked);
  }

  public toggle(targetUrl: string): void {
    const a = this.ensureInit();
    if (!a) return;
    this.unlocked = true;
    this.waitingUnlock = false;
    this.unbindGlobalUnlock();

    if (this.url === targetUrl && !a.paused) {
      a.pause();
      this.emit();
    } else {
      this.playUrl(targetUrl, true);
    }
  }

  public seek(targetUrl: string, seconds: number): void {
    const a = this.ensureInit();
    if (!a || this.url !== targetUrl) return;
    const dur = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 0;
    if (!dur) return;
    a.currentTime = Math.max(0, Math.min(dur, seconds));
    this.emit();
  }

  public skip(targetUrl: string, delta: number): void {
    const a = this.ensureInit();
    if (!a || this.url !== targetUrl) return;
    this.seek(targetUrl, (a.currentTime || 0) + delta);
  }

  public setPlaybackRate(rate: number): void {
    const a = this.ensureInit();
    if (!a) return;
    a.playbackRate = rate;
    this.emit();
  }

  public pauseIfActive(targetUrl: string): void {
    const a = this.audio;
    if (!a || this.url !== targetUrl) return;
    a.pause();
    this.emit();
  }
}

export function getAudioEngine(): FenixAudioEngine {
  if (typeof window === "undefined") {
    return new FenixAudioEngine();
  }
  const w = window as unknown as { __fenixAudioEngine?: FenixAudioEngine };
  if (!w.__fenixAudioEngine) {
    w.__fenixAudioEngine = new FenixAudioEngine();
  }
  return w.__fenixAudioEngine;
}
