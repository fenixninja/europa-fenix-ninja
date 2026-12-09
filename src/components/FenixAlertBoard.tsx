import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Copy, Check, EyeOff, ShieldAlert, RotateCcw } from "lucide-react";
import { formatFocusTime, useFocusTimer } from "../lib/useFocusTimer";

export type AlertKind = "omission" | "blindspot";
export type TriageStatus = "pending" | "affected" | "covered";

export interface AlertBoardItem {
  id: string;
  kind: AlertKind;
  title: string;
  detail: string;
  chips?: string[];
}

interface Props {
  storageKey: string;
  items: AlertBoardItem[];
  contextTitle?: string;
}

function cleanInlineMd(text: string): string {
  return text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTechChips(raw: string): string[] {
  const found = new Set<string>();
  const backticks = raw.match(/`([^`]{2,28})`/g) || [];
  for (const b of backticks) {
    found.add(b.slice(1, -1).trim());
  }
  const refs = raw.match(/\b(?:Art\.?\s*\d+(?:\.\d+)?|Anexo\s+[IVX]+|RGPD|ISO\s*\d+|prEN\s*\d+|AESIA|EIDF|FRIA)\b/g) || [];
  for (const r of refs) {
    found.add(r.trim());
  }
  return Array.from(found).slice(0, 4);
}

/**
 * Parses markdown numbered/bulleted lists (e.g. blind_spots_md / not_in_checklists_md)
 * into structured AlertBoardItem[] cards without losing any content.
 */
export function parseMarkdownAlerts(md: string, kind: AlertKind, prefix: string): AlertBoardItem[] {
  if (!md || !md.trim()) return [];
  const lines = md.trim().split("\n");
  const rawEntries: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const isListStart = /^(\d+\.\s+|[-*]\s+)/.test(trimmed);
    if (isListStart) {
      rawEntries.push(trimmed.replace(/^(\d+\.\s+|[-*]\s+)/, ""));
    } else if (rawEntries.length > 0) {
      rawEntries[rawEntries.length - 1] += " " + trimmed;
    } else {
      rawEntries.push(trimmed);
    }
  }

  // Filter out pure intro sentences if followed by list items
  const filtered =
    rawEntries.length > 1 && !rawEntries[0].includes("**") && rawEntries[0].endsWith(":")
      ? rawEntries.slice(1)
      : rawEntries;

  return filtered.map((entry, idx) => {
    const chips = extractTechChips(entry);
    // Pattern: **Title:** detail OR **Title**: detail OR Title: detail
    const boldMatch = entry.match(/^\*\*(.+?)\*\*\s*:?\s*(.*)$/);
    if (boldMatch) {
      const title = cleanInlineMd(boldMatch[1]).replace(/:$/, "");
      const detail = cleanInlineMd(boldMatch[2] || "");
      return {
        id: `${prefix}-${kind}-${idx + 1}`,
        kind,
        title,
        detail: detail || title,
        chips,
      };
    }

    const colonIdx = entry.indexOf(":");
    if (colonIdx > 8 && colonIdx < 110) {
      return {
        id: `${prefix}-${kind}-${idx + 1}`,
        kind,
        title: cleanInlineMd(entry.slice(0, colonIdx)),
        detail: cleanInlineMd(entry.slice(colonIdx + 1)),
        chips,
      };
    }

    const cleaned = cleanInlineMd(entry);
    return {
      id: `${prefix}-${kind}-${idx + 1}`,
      kind,
      title: cleaned.length > 90 ? `${cleaned.slice(0, 86)}…` : cleaned,
      detail: cleaned,
      chips,
    };
  });
}

export default function FenixAlertBoard({ storageKey, items, contextTitle = "Puntos Ciegos EU AI Act" }: Props) {
  const [statusMap, setStatusMap] = useState<Record<string, TriageStatus>>({});
  const [filter, setFilter] = useState<"all" | "omission" | "blindspot" | "affected" | "pending">("all");
  const [focusedCardId, setFocusedCardId] = useState<string>(items[0]?.id || "board");
  const [copied, setCopied] = useState(false);

  const itemIds = useMemo(() => items.map((i) => i.id), [items]);
  const { times: cardFocusTimes, isLive: focusLive } = useFocusTimer(`alerts:${storageKey}`, focusedCardId, itemIds);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setStatusMap(JSON.parse(raw));
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  const setItemStatus = (id: string, nextStatus: TriageStatus) => {
    setStatusMap((prev) => {
      const current = prev[id] || "pending";
      const updated: Record<string, TriageStatus> = {
        ...prev,
        [id]: current === nextStatus ? "pending" : nextStatus,
      };
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const resetAll = () => {
    setStatusMap({});
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
  };

  const counts = useMemo(() => {
    let omissions = 0;
    let blindspots = 0;
    let affected = 0;
    let covered = 0;
    for (const it of items) {
      if (it.kind === "omission") omissions++;
      else blindspots++;
      const st = statusMap[it.id] || "pending";
      if (st === "affected") affected++;
      if (st === "covered") covered++;
    }
    return {
      total: items.length,
      omissions,
      blindspots,
      affected,
      covered,
      pending: items.length - affected - covered,
    };
  }, [items, statusMap]);

  const visibleItems = useMemo(() => {
    return items.filter((it) => {
      const st = statusMap[it.id] || "pending";
      if (filter === "omission") return it.kind === "omission";
      if (filter === "blindspot") return it.kind === "blindspot";
      if (filter === "affected") return st === "affected";
      if (filter === "pending") return st === "pending";
      return true;
    });
  }, [items, statusMap, filter]);

  const copySummary = async () => {
    const target =
      counts.affected > 0
        ? items.filter((it) => statusMap[it.id] === "affected")
        : items;

    const lines = [
      `# ${contextTitle} — Informe de Exposición (europa.fenix.ninja)`,
      ``,
      `- **Total analizados:** ${counts.total}`,
      `- **Marcados como "Me afecta":** ${counts.affected}`,
      `- **Cubiertos / N/A:** ${counts.covered}`,
      ``,
      `## Riesgos y Puntos Ciegos Prioritarios`,
      ...target.map((it, i) => `${i + 1}. **${it.title}**: ${it.detail}`),
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (items.length === 0) return null;

  const affectedPct = counts.total ? Math.round((counts.affected / counts.total) * 100) : 0;

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Top Triage Telemetry & Filter Bar */}
      <div className="border border-neutral-800 bg-void-800 p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-2.5 py-1 text-[11px] font-mono uppercase border transition-colors cursor-pointer ${
                filter === "all"
                  ? "border-crimson-600 bg-crimson-600 text-white font-bold"
                  : "border-neutral-800 bg-void-900 text-neutral-400 hover:text-white"
              }`}
            >
              Todos ({counts.total})
            </button>
            {counts.omissions > 0 && (
              <button
                type="button"
                onClick={() => setFilter("omission")}
                className={`px-2.5 py-1 text-[11px] font-mono uppercase border transition-colors cursor-pointer ${
                  filter === "omission"
                    ? "border-crimson-600 bg-crimson-600/20 text-white font-bold"
                    : "border-neutral-800 bg-void-900 text-neutral-400 hover:text-white"
                }`}
              >
                Omisiones ({counts.omissions})
              </button>
            )}
            {counts.blindspots > 0 && (
              <button
                type="button"
                onClick={() => setFilter("blindspot")}
                className={`px-2.5 py-1 text-[11px] font-mono uppercase border transition-colors cursor-pointer ${
                  filter === "blindspot"
                    ? "border-crimson-600 bg-crimson-600/20 text-white font-bold"
                    : "border-neutral-800 bg-void-900 text-neutral-400 hover:text-white"
                }`}
              >
                Lagunas ({counts.blindspots})
              </button>
            )}
            <button
              type="button"
              onClick={() => setFilter("affected")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono uppercase border transition-colors cursor-pointer ${
                filter === "affected"
                  ? "border-crimson-500 bg-crimson-600/25 text-crimson-300 font-bold"
                  : "border-neutral-800 bg-void-900 text-crimson-500 hover:border-crimson-600"
              }`}
            >
              <AlertTriangle className="w-3 h-3" /> Me afecta ({counts.affected})
            </button>
            <button
              type="button"
              onClick={() => setFilter("pending")}
              className={`px-2.5 py-1 text-[11px] font-mono uppercase border transition-colors cursor-pointer ${
                filter === "pending"
                  ? "border-white bg-white text-void-900 font-bold"
                  : "border-neutral-800 bg-void-900 text-neutral-400 hover:text-white"
              }`}
            >
              Pendientes ({counts.pending})
            </button>
          </div>

          {/* Exposure Telemetry + Copy MD */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 border border-neutral-800 bg-void-900 px-3 py-1.5 text-[11px] font-mono">
              <ShieldAlert className="w-3.5 h-3.5 text-crimson-500" />
              <span className="text-neutral-400">EXPOSICIÓN:</span>
              <strong className={counts.affected > 0 ? "text-crimson-400" : "text-white"}>
                {counts.affected}/{counts.total}
              </strong>
            </div>

            <button
              type="button"
              onClick={copySummary}
              className="inline-flex items-center gap-1.5 border border-crimson-600/50 bg-crimson-600/10 hover:bg-crimson-600 px-3 py-1.5 text-[11px] font-mono uppercase text-crimson-400 hover:text-white transition-colors cursor-pointer"
              title="Copiar informe Markdown para pegar en Jira, Notion o correo"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copiado .MD" : "Copiar .MD"}
            </button>

            {(counts.affected > 0 || counts.covered > 0) && (
              <button
                type="button"
                onClick={resetAll}
                className="h-8 w-8 inline-flex items-center justify-center border border-neutral-800 bg-void-900 text-neutral-500 hover:border-crimson-600 hover:text-white transition-colors cursor-pointer"
                title="Reiniciar triaje"
                aria-label="Reiniciar triaje"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 10-Segment Tactical LED Exposure Meter */}
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[10px] font-mono uppercase text-neutral-500 shrink-0">
            NIVEL LED
          </span>
          <div className="flex-1 grid grid-cols-10 gap-1" aria-label={`Exposición ${affectedPct}%`}>
            {Array.from({ length: 10 }, (_, idx) => {
              const litCount = Math.ceil((affectedPct / 100) * 10);
              const isLit = idx < litCount;
              const segColor =
                idx < 3
                  ? "bg-green-500/70 border-green-500/60"
                  : idx < 6
                    ? "bg-amber-500/75 border-amber-500/60"
                    : "bg-crimson-500/85 border-crimson-500 shadow-[0_0_8px_rgba(239,68,68,0.65)]";
              return (
                <div
                  key={idx}
                  className={`h-2 border transition-all duration-300 ${
                    isLit ? segColor : "bg-void-900 border-neutral-800"
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[10px] font-mono tabular-nums text-neutral-400 shrink-0 w-9 text-right">
            {affectedPct}%
          </span>
        </div>
      </div>

      {/* Full-width Responsive 2-Column Interactive Cards */}
      {visibleItems.length === 0 ? (
        <div className="border border-neutral-800 bg-void-800 p-8 text-center space-y-2">
          <p className="font-display text-sm uppercase text-white">No hay elementos en este filtro</p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="text-xs font-mono uppercase text-crimson-500 hover:text-white cursor-pointer"
          >
            Ver todos los puntos ciegos →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleItems.map((item, idx) => {
            const st = statusMap[item.id] || "pending";
            const isAffected = st === "affected";
            const isCovered = st === "covered";
            const code = String(idx + 1).padStart(2, "0");

            const isFocused = focusedCardId === item.id;
            return (
              <article
                key={item.id}
                onClick={() => setFocusedCardId(item.id)}
                onMouseEnter={() => setFocusedCardId(item.id)}
                className={`relative overflow-hidden border p-5 flex flex-col justify-between gap-4 transition-all duration-300 group cursor-pointer ${
                  isAffected
                    ? "border-crimson-500 bg-gradient-to-br from-crimson-900/25 via-void-800 to-void-900 shadow-[0_0_24px_rgba(220,38,38,0.25)]"
                    : isCovered
                      ? "border-green-500/40 bg-void-900/80 opacity-75 hover:opacity-100"
                      : "border-neutral-800 hover:border-crimson-600/70 bg-void-800 hover:-translate-y-0.5"
                }`}
              >
                {/* Corner brackets + scanline */}
                <span
                  className={`pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 transition-colors ${
                    isAffected ? "border-crimson-500" : isCovered ? "border-green-500/60" : "border-neutral-700 group-hover:border-crimson-500"
                  }`}
                />
                <span className="fenix-scan-line pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-crimson-600/15 to-transparent opacity-0" />

                <div className="space-y-2.5 relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-display font-bold text-xs px-2 py-0.5 ${
                          isAffected
                            ? "bg-crimson-600 text-void-900"
                            : isCovered
                              ? "bg-green-500/20 text-green-400 border border-green-500/40"
                              : "bg-void-900 border border-neutral-800 text-crimson-500"
                        }`}
                      >
                        {code}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-crimson-400">
                        {item.kind === "omission" ? (
                          <>
                            <AlertTriangle className="w-3 h-3" /> OMISIONES EN CHECKLISTS
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" /> LAGUNA REAL
                          </>
                        )}
                      </span>
                    </div>

                    {isAffected && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase text-crimson-400">
                        <span className="w-1.5 h-1.5 bg-crimson-500 animate-pulse" /> PRIORITARIO
                      </span>
                    )}
                    {isCovered && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase text-green-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> CUBIERTO
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white leading-snug">
                    {item.title}
                  </h3>

                  {item.detail && item.detail !== item.title && (
                    <p className="text-sm text-neutral-300 leading-relaxed">
                      {item.detail}
                    </p>
                  )}

                  {item.chips && item.chips.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.chips.map((chip) => (
                        <span
                          key={chip}
                          className="text-[10px] font-mono px-2 py-0.5 bg-void-900 border border-neutral-800 text-crimson-400"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Interactive Triage Actions */}
                <div className="pt-3 border-t border-neutral-900 flex items-center justify-between gap-2 relative z-10">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase text-neutral-500 whitespace-nowrap">
                    {isFocused && (
                      <span className={`w-1.5 h-1.5 shrink-0 ${focusLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
                    )}
                    <span className={`tabular-nums ${isFocused ? "text-white font-bold" : "text-neutral-500"}`}>
                      {formatFocusTime(cardFocusTimes[item.id] || 0)}
                    </span>
                    <span className="hidden sm:inline text-neutral-600">· ¿Te afecta?</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setItemStatus(item.id, "affected")}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase border transition-colors cursor-pointer ${
                        isAffected
                          ? "border-crimson-500 bg-crimson-600 text-white"
                          : "border-neutral-800 bg-void-900 text-neutral-300 hover:border-crimson-600 hover:text-crimson-400"
                      }`}
                    >
                      <AlertTriangle className="w-3 h-3" /> Me afecta
                    </button>
                    <button
                      type="button"
                      onClick={() => setItemStatus(item.id, "covered")}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase border transition-colors cursor-pointer ${
                        isCovered
                          ? "border-green-500 bg-green-500/20 text-green-400"
                          : "border-neutral-800 bg-void-900 text-neutral-400 hover:border-green-500/60 hover:text-green-400"
                      }`}
                    >
                      <Check className="w-3 h-3" /> Cubierto
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
