import React, { useState } from "react";
import { Download, Copy, Check, GitBranch, ListTodo, FileText, Terminal, FileSpreadsheet } from "lucide-react";
import { downloadExcelWorkbook, type ExcelSheetSpec } from "../lib/excelExport";

type TargetSystem = "git" | "jira" | "notion";

interface Props {
  title?: string;
  getMarkdown: () => string;
  filename: string;
  getExcelSheets?: () => ExcelSheetSpec[];
  excelFilename?: string;
  gitPath: string;
  gitHint: string;
  jiraHint: string;
  notionHint: string;
}

const SYSTEMS: { id: TargetSystem; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "git", label: "Git / Docs as Code", Icon: GitBranch },
  { id: "jira", label: "Jira / Linear", Icon: ListTodo },
  { id: "notion", label: "Notion / Legal", Icon: FileText },
];

export default function ToolDeliverableHelper({
  title = "Entregable e integración en tu sistema",
  getMarkdown,
  filename,
  getExcelSheets,
  excelFilename,
  gitPath,
  gitHint,
  jiraHint,
  notionHint,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [excelDone, setExcelDone] = useState(false);
  const [activeTarget, setActiveTarget] = useState<TargetSystem>("git");

  const handleExcelDownload = async () => {
    if (!getExcelSheets) return;
    try {
      const targetName = excelFilename || filename.replace(/\.md$/i, ".xlsx");
      await downloadExcelWorkbook(targetName, getExcelSheets());
      setExcelDone(true);
      window.setTimeout(() => setExcelDone(false), 1800);
    } catch {
      // Ignore export error
    }
  };

  const handleDownload = () => {
    const md = getMarkdown();
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 1800);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getMarkdown());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-secure context
    }
  };

  return (
    <div className="border border-crimson-600/40 bg-void-800/95 p-4 space-y-3">
      {/* Top Row: Title + Dual Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-crimson-500 shrink-0" />
          <span className="text-[11px] font-mono uppercase tracking-widest text-white font-bold">
            {title}
          </span>
          <span className="hidden sm:inline text-[10px] font-mono text-neutral-500">
            // {filename}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 border border-crimson-600 bg-crimson-600 hover:bg-crimson-500 px-3.5 py-1.5 text-[11px] font-mono uppercase font-bold text-white transition-colors cursor-pointer"
          >
            {downloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            {downloaded ? "Descargado" : "Descargar .MD"}
          </button>
          {getExcelSheets && (
            <button
              type="button"
              onClick={handleExcelDownload}
              className="inline-flex items-center gap-1.5 border border-green-600/60 bg-green-600/15 hover:bg-green-600 px-3.5 py-1.5 text-[11px] font-mono uppercase font-bold text-green-400 hover:text-white transition-colors cursor-pointer"
            >
              {excelDone ? <Check className="w-3.5 h-3.5" /> : <FileSpreadsheet className="w-3.5 h-3.5" />}
              {excelDone ? "Excel generado" : "Descargar Excel (.xlsx)"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 border border-neutral-700 bg-void-900 hover:border-crimson-600 px-3.5 py-1.5 text-[11px] font-mono uppercase font-bold text-neutral-200 hover:text-white transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-crimson-500" />}
            {copied ? "Copiado al portapapeles" : "Copiar .MD"}
          </button>
        </div>
      </div>

      {/* Interactive 3-Destination Integration Micro-Guide */}
      <div className="pt-2.5 border-t border-neutral-900 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mr-1">
            Cómo integrarlo:
          </span>
          {SYSTEMS.map(({ id, label, Icon }) => {
            const isActive = activeTarget === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTarget(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase border transition-colors cursor-pointer ${
                  isActive
                    ? "border-crimson-600 bg-crimson-600/20 text-white font-bold"
                    : "border-neutral-800 bg-void-900 text-neutral-400 hover:border-neutral-600 hover:text-white"
                }`}
              >
                <Icon className="w-3 h-3 text-crimson-500" />
                {label}
              </button>
            );
          })}
        </div>

        <div className="bg-void-900 border-l-2 border-crimson-600 px-3.5 py-2.5 text-xs text-neutral-300 leading-relaxed">
          {activeTarget === "git" && (
            <div className="space-y-1">
              <div>
                <span className="text-[10px] font-mono uppercase text-crimson-400 mr-2">RUTA RECOMENDADA:</span>
                <code className="font-mono text-[11px] text-white bg-void-800 border border-neutral-800 px-1.5 py-0.5">
                  {gitPath}
                </code>
              </div>
              <p className="text-neutral-300">{gitHint}</p>
            </div>
          )}
          {activeTarget === "jira" && <p>{jiraHint}</p>}
          {activeTarget === "notion" && <p>{notionHint}</p>}
        </div>
      </div>
    </div>
  );
}
