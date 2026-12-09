import React, { useEffect, useMemo, useState } from "react";
import { Search, CheckCircle2, FileSpreadsheet, FileText, RotateCcw, PackageOpen } from "lucide-react";
import type { DownloadAsset } from "../data/downloads";
import DownloadGate from "./DownloadGate";
import FenixMicroViz, { getGuideMicroViz } from "./FenixMicroViz";
import { formatFocusTime, useFocusTimer } from "../lib/useFocusTimer";

const DOWNLOADED_KEY = "fenix_downloaded_assets_v1";

type FilterKind = "all" | "checklist" | "example" | "pdf";

interface Props {
  assets: DownloadAsset[];
}

export default function DownloadsVault({ assets }: Props) {
  const [filter, setFilter] = useState<FilterKind>("all");
  const [search, setSearch] = useState("");
  const [downloadedIds, setDownloadedIds] = useState<string[]>([]);

  const filterKeys = useMemo(() => ["all", "checklist", "example", "pdf"], []);
  const { times: filterFocus, isLive } = useFocusTimer("downloads-vault", filter, filterKeys);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DOWNLOADED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setDownloadedIds(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const markDownloaded = (id: string) => {
    setDownloadedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(DOWNLOADED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const markAllDownloaded = () => {
    const allIds = assets.map((a) => a.id);
    setDownloadedIds(allIds);
    try {
      localStorage.setItem(DOWNLOADED_KEY, JSON.stringify(allIds));
    } catch {
      // Ignore storage errors
    }
  };

  const resetDownloaded = () => {
    setDownloadedIds([]);
    try {
      localStorage.removeItem(DOWNLOADED_KEY);
    } catch {
      // Ignore
    }
  };

  const counts = useMemo(() => {
    return {
      all: assets.length,
      checklist: assets.filter((a) => a.kind === "checklist").length,
      example: assets.filter((a) => a.kind === "example").length,
      pdf: assets.filter((a) => a.kind === "pdf").length,
    };
  }, [assets]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (filter !== "all" && a.kind !== filter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        (a.guide_num && a.guide_num.toLowerCase().includes(q)) ||
        a.id.toLowerCase().includes(q)
      );
    });
  }, [assets, filter, search]);

  const donePct = assets.length ? Math.round((downloadedIds.length / assets.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Command Bar: Filters + Search + Downloaded Ring */}
      <div className="border border-neutral-800 bg-void-800 p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: `Todos (${counts.all})` },
                { id: "checklist", label: `Checklists Excel (${counts.checklist})` },
                { id: "example", label: `Ejemplo 05.01 (${counts.example})` },
                { id: "pdf", label: `PDF Oficiales (${counts.pdf})` },
              ] as { id: FilterKind; label: string }[]
            ).map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setFilter(btn.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono uppercase border transition-colors cursor-pointer ${
                    active
                      ? "border-crimson-600 bg-crimson-600 text-white font-bold"
                      : "border-neutral-800 bg-void-900 text-neutral-400 hover:border-crimson-600/60 hover:text-white"
                  }`}
                >
                  <span>{btn.label}</span>
                  <span className={`text-[10px] tabular-nums ${active ? "text-white/80" : "text-neutral-600"}`}>
                    {formatFocusTime(filterFocus[btn.id] || 0)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/downloads/europa-fenix-paquete-oficial-aesia.zip"
              download="europa-fenix-paquete-oficial-aesia.zip"
              onClick={markAllDownloaded}
              className="inline-flex items-center gap-2 border border-crimson-600 bg-crimson-600 hover:bg-crimson-500 px-3.5 py-2 text-[11px] font-mono uppercase font-bold text-white transition-colors shadow-[0_0_16px_rgba(220,38,38,0.35)]"
            >
              <PackageOpen className="w-4 h-4 shrink-0" />
              Descargar Todo (.ZIP · 29)
            </a>
            <FenixMicroViz variant="ring" value={donePct} />
            <div className="text-xs font-mono">
              <div className="text-neutral-400 uppercase text-[10px] flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
                PAQUETE LOCAL
              </div>
              <div className="text-white font-bold tabular-nums">
                {downloadedIds.length} / {assets.length} descargados
              </div>
            </div>
            {downloadedIds.length > 0 && (
              <button
                type="button"
                onClick={resetDownloaded}
                title="Reiniciar contador de descargas"
                className="h-8 w-8 inline-flex items-center justify-center border border-neutral-800 bg-void-900 text-neutral-500 hover:border-crimson-600 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por guía (ej. 05), artículo, categoría o formato..."
            className="w-full border border-neutral-800 bg-void-900 pl-9 pr-4 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-crimson-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Vault Grid */}
      {visible.length === 0 ? (
        <div className="border border-neutral-800 bg-void-800 p-8 text-center text-xs font-mono text-neutral-400">
          Sin activos para ese filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((asset) => {
            const isExcel = asset.kind !== "pdf";
            const isDone = downloadedIds.includes(asset.id);
            const code =
              asset.kind === "example"
                ? "05.01"
                : asset.guide_num
                  ? asset.guide_num.padStart(2, "0")
                  : "DOC";

            const vizVariant = asset.kind === "example" ? "heatmap" : getGuideMicroViz(asset.guide_num);
            const maxKb = isExcel ? 450 : 1500;
            const sizePct = Math.max(12, Math.min(100, Math.round((asset.size_kb / maxKb) * 100)));
            const sizeLabel = asset.size_kb >= 1024 ? `${(asset.size_kb / 1024).toFixed(1)} MB` : `${asset.size_kb} KB`;

            return (
              <div
                key={asset.id}
                data-active={isDone ? "true" : "false"}
                className={`fenix-reticle relative overflow-hidden border border-l-[3px] p-5 flex flex-col justify-between gap-4 transition-all group ${
                  isExcel ? "border-l-green-500" : "border-l-crimson-600"
                } ${
                  isDone
                    ? "border-green-600/50 bg-void-800"
                    : "border-neutral-800 bg-void-800 hover:border-crimson-600/70 hover:-translate-y-0.5"
                }`}
              >
                <span className="fenix-scan-line pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-crimson-600/15 to-transparent opacity-0" />

                <div className="flex items-start justify-between gap-3 relative z-10">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className={`font-display font-bold text-xs px-2 py-0.5 ${
                          isExcel
                            ? "bg-green-600/15 border border-green-600/40 text-green-400"
                            : "bg-void-900 border border-neutral-800 text-crimson-500"
                        }`}
                      >
                        {code}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 truncate">
                        {asset.kind === "example" ? "EJEMPLO ART. 9" : asset.category}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-white uppercase tracking-tight leading-snug">
                      {asset.title}
                    </h3>
                  </div>

                  <FenixMicroViz variant={vizVariant} accent={isExcel ? "green" : "crimson"} />
                </div>

                <div className="space-y-2.5 relative z-10">
                  {/* Proportional File-Weight Micro-Bar */}
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono uppercase text-neutral-500 shrink-0">
                      {isExcel ? "HOJA .XLSX" : "DOC .PDF"}
                    </span>
                    <div className="flex-1 h-1 bg-void-900 overflow-hidden">
                      <div
                        className={isExcel ? "h-full bg-green-500/70" : "h-full bg-crimson-600/80"}
                        style={{ width: `${sizePct}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-mono tabular-nums text-neutral-400 shrink-0">{sizeLabel}</span>
                  </div>

                  <div className="pt-2.5 border-t border-neutral-900 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase">
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-green-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> DESCARGADO
                        </span>
                      ) : isExcel ? (
                        <span className="inline-flex items-center gap-1 text-green-400/80">
                          <FileSpreadsheet className="w-3.5 h-3.5" /> EXCEL
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-crimson-400/80">
                          <FileText className="w-3.5 h-3.5" /> PDF
                        </span>
                      )}
                    </span>

                    <div onClick={() => markDownloaded(asset.id)}>
                      <DownloadGate
                        assetId={asset.id}
                        label={isExcel ? "Descargar Excel" : "Descargar PDF"}
                        compact
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
