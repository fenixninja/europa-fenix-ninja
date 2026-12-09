import React, { useMemo, useState } from "react";
import { marked } from "marked";
import { Scale, Cpu, Layers, AlertTriangle, EyeOff, ClipboardCheck } from "lucide-react";
import DownloadGate from "./DownloadGate";

export interface GuideData {
  number: string;
  slug: string;
  title: string;
  full_title: string;
  category: string;
  meta: Record<string, string>;
  legal_md: string;
  tech_md: string;
  not_in_checklists_md: string;
  blind_spots_md: string;
  checklist_id: string | null;
  pdf_download_id: string | null;
}

type ViewMode = "all" | "legal" | "tech";

function renderMd(md: string): string {
  if (!md) return "";
  return marked.parse(md, { async: false }) as string;
}

export default function GuideViewer({ guide }: { guide: GuideData }) {
  const [mode, setMode] = useState<ViewMode>("all");

  const legalHtml = useMemo(() => renderMd(guide.legal_md), [guide.legal_md]);
  const techHtml = useMemo(() => renderMd(guide.tech_md), [guide.tech_md]);
  const notInHtml = useMemo(() => renderMd(guide.not_in_checklists_md), [guide.not_in_checklists_md]);
  const blindHtml = useMemo(() => renderMd(guide.blind_spots_md), [guide.blind_spots_md]);

  return (
    <div className="space-y-8">
      {/* Sticky Profile Switcher */}
      <div className="sticky top-16 z-30 -mx-4 px-4 py-3 bg-[#0F0F0F]/95 backdrop-blur-md border-y border-[#F25C1F]/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-[#F2F2F0]/60 mr-1">
            Perfil de lectura:
          </span>
          <button
            type="button"
            onClick={() => setMode("all")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === "all"
                ? "bg-[#F2F2F0] text-[#0F0F0F]"
                : "bg-[#1A1A1A] text-[#F2F2F0]/75 border border-white/10 hover:border-white/30"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Completa
          </button>
          <button
            type="button"
            onClick={() => setMode("legal")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === "legal"
                ? "bg-[#F25C1F] text-white shadow-lg shadow-[#F25C1F]/25"
                : "bg-[#1A1A1A] text-[#F2F2F0]/75 border border-[#F25C1F]/30 hover:border-[#F25C1F]"
            }`}
          >
            <Scale className="w-3.5 h-3.5" /> Dirección / Legal / Compliance
          </button>
          <button
            type="button"
            onClick={() => setMode("tech")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === "tech"
                ? "bg-[#32C6C0] text-[#0F0F0F] shadow-lg shadow-[#32C6C0]/25"
                : "bg-[#1A1A1A] text-[#F2F2F0]/75 border border-[#32C6C0]/30 hover:border-[#32C6C0]"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" /> Ingeniería / ML / DevOps
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {guide.checklist_id && (
            <a
              href={`/herramientas/checklists?id=${guide.checklist_id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#32C6C0]/15 text-[#32C6C0] border border-[#32C6C0]/40 hover:bg-[#32C6C0] hover:text-[#0F0F0F] transition-colors"
            >
              <ClipboardCheck className="w-3.5 h-3.5" /> Evaluar Checklist Online
            </a>
          )}
          {guide.pdf_download_id && (
            <DownloadGate assetId={guide.pdf_download_id} label="Guía PDF" compact />
          )}
          {guide.checklist_id && (
            <DownloadGate assetId={`xlsx-${guide.checklist_id}`} label="Checklist XLSX" compact />
          )}
        </div>
      </div>

      {/* Quick Metadata Grid */}
      {Object.keys(guide.meta).length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(guide.meta)
            .slice(0, 6)
            .map(([k, v]) => (
              <div key={k} className="rounded-xl border border-white/10 bg-[#161616] p-3.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#F25C1F] mb-1">
                  {k}
                </div>
                <div className="text-xs text-[#F2F2F0]/85 leading-relaxed">{v}</div>
              </div>
            ))}
        </div>
      )}

      {/* Legal / Management Section */}
      {(mode === "all" || mode === "legal") && legalHtml && (
        <section className="rounded-2xl border border-[#F25C1F]/30 bg-[#141414] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-[#F25C1F]/25">
            <Scale className="w-5 h-5 text-[#F25C1F]" />
            <h2 className="font-brand text-sm sm:text-base uppercase tracking-wide text-[#F2F2F0]">
              Para Dirección, Legal y Compliance
            </h2>
          </div>
          <div className="prose-ria" dangerouslySetInnerHTML={{ __html: legalHtml }} />
        </section>
      )}

      {/* Tech / Engineering Section */}
      {(mode === "all" || mode === "tech") && techHtml && (
        <section className="rounded-2xl border border-[#32C6C0]/30 bg-[#141414] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-[#32C6C0]/25">
            <Cpu className="w-5 h-5 text-[#32C6C0]" />
            <h2 className="font-brand text-sm sm:text-base uppercase tracking-wide text-[#F2F2F0]">
              Para Desarrolladores, ML/AI, DevOps y Seguridad
            </h2>
          </div>
          <div className="prose-ria" dangerouslySetInnerHTML={{ __html: techHtml }} />
        </section>
      )}

      {/* Differentiator Boxes: Missing from Checklists & Blind Spots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {notInHtml && (
          <section className="rounded-2xl border border-[#F25C1F]/40 bg-gradient-to-br from-[#F25C1F]/10 to-[#141414] p-6">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-[#F25C1F]" />
              <h3 className="font-brand text-xs sm:text-sm uppercase text-[#F2F2F0]">
                Lo que SÍ está aquí y NO en los checklists
              </h3>
            </div>
            <div className="prose-ria text-sm" dangerouslySetInnerHTML={{ __html: notInHtml }} />
          </section>
        )}

        {blindHtml && (
          <section className="rounded-2xl border border-[#C0392B]/50 bg-gradient-to-br from-[#C0392B]/12 to-[#141414] p-6">
            <div className="flex items-center gap-2 mb-3">
              <EyeOff className="w-5 h-5 text-[#EF4444]" />
              <h3 className="font-brand text-xs sm:text-sm uppercase text-[#F2F2F0]">
                Puntos ciegos y lagunas reales
              </h3>
            </div>
            <div className="prose-ria text-sm" dangerouslySetInnerHTML={{ __html: blindHtml }} />
          </section>
        )}
      </div>
    </div>
  );
}
