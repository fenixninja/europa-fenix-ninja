import React, { useMemo, useState } from "react";
import { ShieldCheck, AlertTriangle, RotateCcw, Download } from "lucide-react";
import riskData from "../../data/generated/risk_example.json";
import DownloadGate from "../DownloadGate";
import FenixMicroViz from "../FenixMicroViz";
import ToolDeliverableHelper from "../ToolDeliverableHelper";
import type { ExcelSheetSpec } from "../../lib/excelExport";
import { formatFocusTime, useFocusTimer } from "../../lib/useFocusTimer";

interface RiskItem {
  id: string;
  component: string;
  category: string;
  threat: string;
  description: string;
  inherent_impact: number;
  inherent_prob: number;
  residual_impact: number;
  residual_prob: number;
  control: string;
}

function cellColor(score: number, threshold: number): string {
  if (score <= threshold) return "rgba(34, 197, 94, 0.22)";
  if (score <= 12) return "rgba(245, 158, 11, 0.28)";
  return "rgba(220, 38, 38, 0.45)";
}

export default function RiskMatrixSimulator() {
  const [caseIdx, setCaseIdx] = useState(0);
  const [mode, setMode] = useState<"inherent" | "residual">("inherent");
  const [casesState, setCasesState] = useState(() =>
    riskData.cases.map((c) => ({
      ...c,
      risks: c.risks.map((r) => ({ ...r })),
    }))
  );

  const activeCase = casesState[caseIdx];
  const caseKeys = useMemo(() => casesState.map((c) => c.id), [casesState]);
  const { times: caseFocusTimes, isLive: focusLive } = useFocusTimer("tool-risk-matrix", activeCase.id, caseKeys);

  const updateRisk = (riskId: string, patch: Partial<RiskItem>) => {
    setCasesState((prev) =>
      prev.map((c, idx) =>
        idx !== caseIdx
          ? c
          : {
              ...c,
              risks: c.risks.map((r) => (r.id === riskId ? { ...r, ...patch } : r)),
            }
      )
    );
  };

  const resetCase = () => {
    setCasesState((prev) =>
      prev.map((c, idx) =>
        idx !== caseIdx
          ? c
          : {
              ...riskData.cases[idx],
              risks: riskData.cases[idx].risks.map((r) => ({ ...r })),
            }
      )
    );
  };

  const overThreshold = useMemo(() => {
    return activeCase.risks.filter((r) => {
      const s =
        mode === "inherent"
          ? r.inherent_impact * r.inherent_prob
          : r.residual_impact * r.residual_prob;
      return s > activeCase.appetite_threshold;
    }).length;
  }, [activeCase, mode]);

  const buildMarkdown = () => {
    const lines = [
      `# Simulación Matriz de Riesgos Art. 9 — ${activeCase.name}`,
      ``,
      `- **Clasificación RIA:** ${activeCase.ria_classification}`,
      `- **Umbral de apetito al riesgo:** <= ${activeCase.appetite_threshold}`,
      `- **Vista activa:** ${mode === "inherent" ? "Inherente" : "Residual"} (${overThreshold}/${activeCase.risks.length} sobre umbral)`,
      ``,
      `| ID | Componente | Amenaza | Inherente (I×P) | Residual (I×P) | Estado Residual |`,
      `| :--- | :--- | :--- | :---: | :---: | :---: |`,
      ...activeCase.risks.map((r) => {
        const inh = r.inherent_impact * r.inherent_prob;
        const res = r.residual_impact * r.residual_prob;
        return `| ${r.id} | ${r.component} | ${r.threat.replace(/\|/g, "/")} | ${inh} (${r.inherent_impact}x${r.inherent_prob}) | ${res} (${r.residual_impact}x${r.residual_prob}) | ${res <= activeCase.appetite_threshold ? "Aceptable" : "Sobre umbral"} |`;
      }),
      ``,
      `---`,
      `*Generado localmente en tu navegador — europa.fenix.ninja*`,
    ];
    return lines.join("\n");
  };

  const exportMarkdown = () => {
    const blob = new Blob([buildMarkdown()], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `matriz-riesgos-${activeCase.id}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Case Switcher */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {casesState.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCaseIdx(idx)}
              className={`px-4 py-2.5 text-xs font-semibold border transition-all text-left ${
                idx === caseIdx
                  ? "border-crimson-600 bg-crimson-600/15 text-white"
                  : "border-neutral-800 bg-void-800 text-neutral-400 hover:border-neutral-600 hover:text-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-mono text-[10px] text-crimson-500 uppercase">{c.ria_classification}</div>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono tabular-nums whitespace-nowrap">
                  {idx === caseIdx && (
                    <span className={`w-1.5 h-1.5 ${focusLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
                  )}
                  <span className={idx === caseIdx ? "text-white font-bold" : "text-neutral-500"}>
                    {formatFocusTime(caseFocusTimes[c.id] || 0)}
                  </span>
                </span>
              </div>
              <div className="mt-0.5">{c.name}</div>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportMarkdown}
            className="inline-flex items-center gap-1.5 border border-crimson-600/60 bg-crimson-600/10 px-3 py-1.5 text-xs font-mono uppercase text-crimson-500 hover:bg-crimson-600 hover:text-white transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Exportar .MD
          </button>
          <DownloadGate assetId={riskData.download_id} label="Excel 05.01" compact />
          <button
            type="button"
            onClick={resetCase}
            className="inline-flex items-center gap-1 border border-neutral-800 px-3 py-1.5 text-xs font-mono uppercase text-neutral-400 hover:border-crimson-600 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Deliverable & System Integration */}
      <ToolDeliverableHelper
        title="Matriz de Riesgos Art. 9 lista para integrar"
        getMarkdown={buildMarkdown}
        filename={`matriz-riesgos-${activeCase.id}.md`}
        getExcelSheets={(): ExcelSheetSpec[] => [
          {
            name: "Resumen Art 9",
            headers: ["Campo", "Valor"],
            columnWidths: [30, 48],
            rows: [
              ["Caso simulado", activeCase.name],
              ["Clasificación RIA", activeCase.ria_classification],
              ["Umbral apetito al riesgo", `<= ${activeCase.appetite_threshold}`],
              ["Riesgos totales", activeCase.risks.length],
              [
                "Sobre umbral (Inherente)",
                activeCase.risks.filter((r) => r.inherent_impact * r.inherent_prob > activeCase.appetite_threshold).length,
              ],
              [
                "Sobre umbral (Residual)",
                activeCase.risks.filter((r) => r.residual_impact * r.residual_prob > activeCase.appetite_threshold).length,
              ],
            ],
          },
          {
            name: "Matriz 5x5",
            headers: [
              "ID",
              "Componente",
              "Categoría",
              "Amenaza",
              "Control aplicado",
              "Imp. Inh",
              "Prob. Inh",
              "Score Inh",
              "Imp. Res",
              "Prob. Res",
              "Score Res",
              "Estado Residual",
            ],
            columnWidths: [10, 20, 18, 38, 38, 10, 10, 11, 10, 10, 11, 16],
            rows: activeCase.risks.map((r) => {
              const inh = r.inherent_impact * r.inherent_prob;
              const res = r.residual_impact * r.residual_prob;
              return [
                r.id,
                r.component,
                r.category,
                r.threat,
                r.control,
                r.inherent_impact,
                r.inherent_prob,
                inh,
                r.residual_impact,
                r.residual_prob,
                res,
                res <= activeCase.appetite_threshold ? "Aceptable" : "Sobre umbral",
              ];
            }),
          },
        ]}
        gitPath={`docs/compliance/riesgos-art9-${activeCase.id}.md`}
        gitHint="Incluye esta tabla en tu repositorio de ingeniería como evidencia viva del Art. 9 y actualízala antes de cada release mayor o cambio de modelo."
        jiraHint="Convierte cada fila marcada como 'Sobre umbral' en un ticket de mitigación bloqueante para salida a producción."
        notionHint="Pega la tabla comparativa Inherente vs. Residual en la memoria de riesgos para comité de dirección o auditoría externa."
      />

      {/* Heatmap 5x5 + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 card-cyber p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <FenixMicroViz variant="heatmap" className="hidden sm:block" />
              <div>
                <h2 className="font-display font-bold text-sm uppercase tracking-wider text-white">
                  Matriz 5×5 (Impacto × Probabilidad)
                </h2>
                <p className="text-xs text-neutral-400">
                  Apetito al riesgo máximo aceptable:{" "}
                  <strong className="text-green-500">≤ {activeCase.appetite_threshold}</strong>
                </p>
              </div>
            </div>
            <div className="inline-flex border border-neutral-800 p-0.5 bg-void-900">
              <button
                type="button"
                onClick={() => setMode("inherent")}
                className={`px-3 py-1.5 text-xs font-mono uppercase font-semibold transition-colors ${
                  mode === "inherent" ? "bg-crimson-600 text-white" : "text-neutral-400 hover:text-white"
                }`}
              >
                Inherente
              </button>
              <button
                type="button"
                onClick={() => setMode("residual")}
                className={`px-3 py-1.5 text-xs font-mono uppercase font-semibold transition-colors ${
                  mode === "residual" ? "bg-white text-void-900" : "text-neutral-400 hover:text-white"
                }`}
              >
                Residual
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1.5 text-center text-xs">
            <div className="text-[10px] font-mono text-neutral-500 flex items-end justify-center pb-1">
              Imp \ Prob
            </div>
            {[1, 2, 3, 4, 5].map((p) => (
              <div key={p} className="text-[10px] font-mono text-neutral-400 pb-1">
                P{p}
              </div>
            ))}

            {[5, 4, 3, 2, 1].map((imp) => (
              <React.Fragment key={imp}>
                <div className="text-[10px] font-mono text-neutral-400 flex items-center justify-center">
                  I{imp}
                </div>
                {[1, 2, 3, 4, 5].map((prob) => {
                  const score = imp * prob;
                  const hits = activeCase.risks.filter((r) =>
                    mode === "inherent"
                      ? r.inherent_impact === imp && r.inherent_prob === prob
                      : r.residual_impact === imp && r.residual_prob === prob
                  );
                  return (
                    <div
                      key={`${imp}-${prob}`}
                      className="min-h-[54px] border border-neutral-800 p-1 flex flex-col items-center justify-center gap-1"
                      style={{ background: cellColor(score, activeCase.appetite_threshold) }}
                    >
                      <span className="text-[10px] font-mono text-white/80">{score}</span>
                      {hits.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-1">
                          {hits.map((h) => (
                            <span
                              key={h.id}
                              className="px-1.5 py-0.5 bg-void-900 text-white font-mono text-[9px] font-bold border border-neutral-600"
                              title={`${h.id}: ${h.threat}`}
                            >
                              {h.id}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Status & Scales */}
        <div className="lg:col-span-5 space-y-4">
          <div className="border border-neutral-800 bg-void-800 p-5">
            <div className="flex items-center gap-2 mb-2">
              {overThreshold === 0 ? (
                <ShieldCheck className="w-5 h-5 text-green-500" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-crimson-500" />
              )}
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-white">
                Estado frente al apetito al riesgo
              </h3>
            </div>
            <p className="text-sm text-neutral-300">
              En vista <strong className="text-crimson-500">{mode === "inherent" ? "Inherente" : "Residual"}</strong>,{" "}
              <strong className={overThreshold === 0 ? "text-green-500" : "text-crimson-500"}>
                {overThreshold} de {activeCase.risks.length}
              </strong>{" "}
              riesgos superan el umbral aceptable ({activeCase.appetite_threshold}).
            </p>
          </div>

          <div className="border border-neutral-800 bg-void-800 p-5 space-y-2.5">
            <div className="font-display font-bold text-xs uppercase tracking-wider text-crimson-500">
              Escala oficial de Impacto (Leyenda 05.01)
            </div>
            {riskData.impact_scales.map((sc) => (
              <div key={sc.score} className="text-xs border-b border-neutral-900 pb-2 last:border-0 last:pb-0">
                <span className="font-mono font-bold text-white">I{sc.score} // {sc.level}:</span>{" "}
                <span className="text-neutral-400">{sc.fundamental_rights}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Editable Risks List */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-sm uppercase tracking-wider text-white">
          Riesgos identificados ({activeCase.risks.length}) — Ajusta controles y puntuación
        </h3>
        {activeCase.risks.map((r) => {
          const inh = r.inherent_impact * r.inherent_prob;
          const res = r.residual_impact * r.residual_prob;
          return (
            <div key={r.id} className="border border-neutral-800 hover:border-crimson-600/60 bg-void-800 p-5 space-y-3 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 bg-crimson-600/20 border border-crimson-600/40 text-crimson-500">
                    {r.id}
                  </span>
                  <span className="text-xs font-mono text-white">{r.component} ({r.category})</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-crimson-500">Inherente: {inh}</span>
                  <span className="text-neutral-600">→</span>
                  <span className={res <= activeCase.appetite_threshold ? "text-green-500" : "text-crimson-500"}>
                    Residual: {res}
                  </span>
                </div>
              </div>

              <h4 className="text-sm font-bold text-white">{r.threat}</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">{r.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-neutral-900 text-xs">
                <label className="space-y-1">
                  <span className="font-mono text-neutral-500 block">Impacto Inherente ({r.inherent_impact})</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={r.inherent_impact}
                    onChange={(e) => updateRisk(r.id, { inherent_impact: Number(e.target.value) })}
                    className="w-full accent-crimson-600"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-mono text-neutral-500 block">Prob. Inherente ({r.inherent_prob})</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={r.inherent_prob}
                    onChange={(e) => updateRisk(r.id, { inherent_prob: Number(e.target.value) })}
                    className="w-full accent-crimson-600"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-mono text-neutral-500 block">Impacto Residual ({r.residual_impact})</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={r.residual_impact}
                    onChange={(e) => updateRisk(r.id, { residual_impact: Number(e.target.value) })}
                    className="w-full accent-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-mono text-neutral-500 block">Prob. Residual ({r.residual_prob})</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={r.residual_prob}
                    onChange={(e) => updateRisk(r.id, { residual_prob: Number(e.target.value) })}
                    className="w-full accent-white"
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
