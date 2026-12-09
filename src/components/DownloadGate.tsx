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
        className={`inline-flex items-center gap-2 border transition-all font-mono uppercase tracking-wider ${
          compact
            ? "px-3 py-1.5 text-[11px] font-semibold border-crimson-600/50 bg-crimson-600/10 text-white hover:bg-crimson-600 hover:text-white"
            : "px-4 py-2.5 text-xs font-semibold border-neutral-800 bg-void-900 text-white hover:border-crimson-600 hover:bg-crimson-600/15"
        } ${className}`}
        title={`${asset.title} (${sizeLabel} · ${asset.license})`}
      >
        {isPdf ? (
          <FileText className="w-4 h-4 text-crimson-500 shrink-0" />
        ) : (
          <FileSpreadsheet className="w-4 h-4 text-white shrink-0" />
        )}
        <span className="truncate">{label || `Descargar ${extLabel}`}</span>
        <span className="text-[11px] text-neutral-400 shrink-0">({sizeLabel})</span>
        {DOWNLOAD_GATE_MODE === "auth" ? (
          <Lock className="w-3.5 h-3.5 text-crimson-500 shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 text-crimson-500 shrink-0" />
        )}
      </a>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-md border border-crimson-600/60 bg-void-800 p-6 shadow-[0_0_30px_rgba(220,38,38,0.25)]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-crimson-500">
                  <ShieldCheck className="w-4 h-4" /> Acceso con registro
                </span>
                <h3 className="font-display font-bold text-base uppercase text-white mt-1">{asset.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-neutral-400 hover:text-white"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-neutral-400 mb-4">
              Introduce tu correo profesional para desbloquear la descarga directa ({extLabel} // {sizeLabel}).
            </p>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@empresa.com"
                className="w-full border border-neutral-800 bg-void-900 px-3.5 py-2.5 text-sm text-white focus:border-crimson-600 focus:outline-none"
              />
              <button type="submit" className="glitch-btn w-full py-2.5 text-xs">
                <span className="glitch-label">Solicitar enlace de descarga</span>
              </button>
              {statusMsg && (
                <p className="text-xs font-mono text-crimson-400 bg-crimson-600/10 border border-crimson-600/40 p-2.5">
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
