import React, { useState } from "react";
import { Download, Lock, FileSpreadsheet, FileText, X, ShieldCheck } from "lucide-react";
import { DOWNLOAD_GATE_MODE, resolveDownload, requestAuthorizedDownload } from "../lib/downloadGate";

interface Props {
  assetId: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

export default function DownloadGate({ assetId, label, compact = false, className = "" }: Props) {
  const res = resolveDownload(assetId);
  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!res.asset) {
    return null;
  }

  const asset = res.asset;
  const isPdf = asset.kind === "pdf";
  const extLabel = isPdf ? "PDF" : "XLSX";
  const sizeLabel = asset.size_kb >= 1024 ? `${(asset.size_kb / 1024).toFixed(1)} MB` : `${asset.size_kb} KB`;

  const handleClick = (e: React.MouseEvent) => {
    if (DOWNLOAD_GATE_MODE === "auth") {
      e.preventDefault();
      setModalOpen(true);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const authRes = await requestAuthorizedDownload({ assetId, email });
    if (authRes.allowed && authRes.url) {
      window.location.href = authRes.url;
      setModalOpen(false);
    } else {
      setStatusMsg(authRes.reason || "Acceso pendiente de activación.");
    }
  };

  return (
    <>
      <a
        href={res.allowed ? res.url : "#"}
        download={res.allowed ? asset.filename : undefined}
        onClick={handleClick}
        className={`inline-flex items-center gap-2 rounded-lg border transition-all ${
          compact
            ? "px-3 py-1.5 text-xs font-semibold border-[#F25C1F]/40 bg-[#F25C1F]/10 text-[#F2F2F0] hover:bg-[#F25C1F] hover:text-white"
            : "px-4 py-2.5 text-sm font-semibold border-[#F25C1F]/40 bg-[#1A1A1A] text-[#F2F2F0] hover:border-[#F25C1F] hover:bg-[#F25C1F]/15"
        } ${className}`}
        title={`${asset.title} (${sizeLabel} · ${asset.license})`}
      >
        {isPdf ? (
          <FileText className="w-4 h-4 text-[#F25C1F] shrink-0" />
        ) : (
          <FileSpreadsheet className="w-4 h-4 text-[#32C6C0] shrink-0" />
        )}
        <span className="truncate">{label || `Descargar ${extLabel}`}</span>
        <span className="text-[11px] opacity-65 shrink-0">({sizeLabel})</span>
        {DOWNLOAD_GATE_MODE === "auth" ? (
          <Lock className="w-3.5 h-3.5 text-[#F25C1F] shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 opacity-80 shrink-0" />
        )}
      </a>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#F25C1F]/40 bg-[#141414] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F25C1F]">
                  <ShieldCheck className="w-4 h-4" /> Acceso con registro
                </span>
                <h3 className="text-lg font-bold text-[#F2F2F0] mt-1">{asset.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#F2F2F0]/60 hover:text-white"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#F2F2F0]/75 mb-4">
              Introduce tu correo profesional para desbloquear la descarga directa ({extLabel} · {sizeLabel}).
            </p>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@empresa.com"
                className="w-full rounded-lg border border-white/15 bg-[#0F0F0F] px-3.5 py-2.5 text-sm text-[#F2F2F0] focus:border-[#F25C1F] focus:outline-none"
              />
              <button type="submit" className="glitch-btn w-full py-2.5 text-sm">
                <span className="glitch-label">Solicitar enlace de descarga</span>
              </button>
              {statusMsg && (
                <p className="text-xs text-[#32C6C0] bg-[#32C6C0]/10 border border-[#32C6C0]/30 rounded-lg p-2.5">
                  {statusMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
