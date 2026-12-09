import { useEffect, useMemo, useRef, useState } from "react";

const FOCUS_STORAGE_KEY = "europa_fenix_focus_time_v1";

export function formatFocusTime(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function loadScopeTimes(scopeKey: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(FOCUS_STORAGE_KEY);
    if (!raw) return {};
    const all = JSON.parse(raw) as Record<string, Record<string, number>>;
    return all[scopeKey] || {};
  } catch {
    return {};
  }
}

function saveScopeTimes(scopeKey: string, times: Record<string, number>): void {
  try {
    const raw = localStorage.getItem(FOCUS_STORAGE_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>) : {};
    all[scopeKey] = times;
    localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage errors
  }
}

export interface ScopeFocusEntry {
  scopeKey: string;
  seconds: number;
}

export function getAllFocusBreakdown(): { grandTotal: number; scopes: ScopeFocusEntry[] } {
  try {
    const raw = localStorage.getItem(FOCUS_STORAGE_KEY);
    if (!raw) return { grandTotal: 0, scopes: [] };
    const all = JSON.parse(raw) as Record<string, Record<string, number>>;
    const scopes: ScopeFocusEntry[] = [];
    let grandTotal = 0;
    for (const [scopeKey, buckets] of Object.entries(all)) {
      if (!buckets || typeof buckets !== "object") continue;
      // Avoid double-counting page:/guias/XX with guia-XX in grand total
      const sum = Object.values(buckets).reduce((a, b) => a + (Number(b) || 0), 0);
      if (sum <= 0) continue;
      scopes.push({ scopeKey, seconds: sum });
      grandTotal += sum;
    }
    scopes.sort((a, b) => b.seconds - a.seconds);
    return { grandTotal, scopes };
  } catch {
    return { grandTotal: 0, scopes: [] };
  }
}

export function clearAllFocusTimes(): void {
  try {
    localStorage.removeItem(FOCUS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Reusable per-section Focus Timer hook.
 * - Ticks only the currently active bucket; freezes all others.
 * - Auto-pauses when browser tab is hidden or window loses focus.
 * - Persists accumulated seconds per scopeKey in localStorage.
 */
export function useFocusTimer(scopeKey: string, activeBucket: string, coreBuckets: string[]) {
  const [times, setTimes] = useState<Record<string, number>>({});
  const [isLive, setIsLive] = useState<boolean>(true);
  const [colonVisible, setColonVisible] = useState<boolean>(true);
  const activeRef = useRef(activeBucket);
  const liveRef = useRef(true);

  activeRef.current = activeBucket;

  // Hydrate persisted focus times for this module/page
  useEffect(() => {
    setTimes(loadScopeTimes(scopeKey));
  }, [scopeKey]);

  // Track real window/tab attention
  useEffect(() => {
    const updateLive = () => {
      const visible = typeof document !== "undefined" ? document.visibilityState === "visible" : true;
      const focused = typeof document !== "undefined" && typeof document.hasFocus === "function" ? document.hasFocus() : true;
      const live = visible && focused;
      liveRef.current = live;
      setIsLive(live);
    };

    updateLive();
    document.addEventListener("visibilitychange", updateLive);
    window.addEventListener("focus", updateLive);
    window.addEventListener("blur", updateLive);

    return () => {
      document.removeEventListener("visibilitychange", updateLive);
      window.removeEventListener("focus", updateLive);
      window.removeEventListener("blur", updateLive);
    };
  }, []);

  // 1-second precision focus ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!liveRef.current) return;
      setColonVisible((c) => !c);
      setTimes((prev) => {
        const key = activeRef.current;
        const next = { ...prev, [key]: (prev[key] || 0) + 1 };
        saveScopeTimes(scopeKey, next);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [scopeKey]);

  const totalSeconds = useMemo(
    () => Object.values(times).reduce((acc, v) => acc + (v || 0), 0),
    [times]
  );

  const exploredCount = useMemo(
    () => coreBuckets.filter((b) => (times[b] || 0) >= 20).length,
    [times, coreBuckets]
  );

  return {
    times,
    totalSeconds,
    isLive,
    colonVisible,
    exploredCount,
  };
}
