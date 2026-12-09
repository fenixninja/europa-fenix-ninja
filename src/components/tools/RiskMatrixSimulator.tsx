import React, { useMemo, useState } from "react";
import { ShieldCheck, AlertTriangle, RotateCcw } from "lucide-react";
import riskData from "../../data/generated/risk_example.json";
import DownloadGate from "../DownloadGate";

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
  if (score <= threshold) return "rgba(46, 204, 113, 0.28)";
  if (score <= 12) return "rgba(242, 92, 31, 0.35)";
  return "rgba(192, 57, 43, 0.55)";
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
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
                idx === caseIdx
                  ? "border-[#F25C1F] bg-[#F25C1F]/15 text-[#F2F2F0]"
                  : "border-white/10 bg-[#141414] text-[#F2F2F0]/70 hover:border-white/30"
              }`}
            >
              <div className="font-mono text-[10px] text-[#32C6C0]">{c.ria_classification}</div>
              <div className="mt-0.5">{c.name}</div>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <DownloadGate assetId={riskData.download_id} label="Excel 05.01" compact />
          <button
            type="button"
            onClick={resetCase}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#F2F2F0]/70 hover:border-[#F25C1F]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Heatmap 5x5 + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 card-cyber p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-brand text-sm uppercase text-[#F2F2F0]">
                Matriz 5×5 (Impacto × Probabilidad)
              </h2>
              <p className="text-xs text-[#F2F2F0]/65">
                Apetito al riesgo máximo aceptable:{" "}
                <strong className="text-[#2ECC71]">≤ {activeCase.appetite_threshold}</strong>
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-white/15 p-0.5 bg-[#0F0F0F]">
              <button
                type="button"
                onClick={() => setMode("inherent")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                  mode === "inherent" ? "bg-[#F25C1F] text-white" : "text-[#F2F2F0]/70"
                }`}
              >
                Riesgo Inherente
              </button>
              <button
                type="button"
                onClick={() => setMode("residual")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                  mode === "residual" ? "bg-[#32C6C0] text-[#0F0F0F]" : "text-[#F2F2F0]/70"
                }`}
              >
                Riesgo Residual
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1.5 text-center text-xs">
            <div className="text-[10px] font-mono text-[#F2F2F0]/50 flex items-end justify-center pb-1">
              Imp \ Prob
            </div>
            {[1, 2, 3, 4, 5].map((p) => (
              <div key={p} className="text-[10px] font-mono text-[#F2F2F0]/70 pb-1">
                P{p}
              </div>
            ))}

            {[5, 4, 3, 2, 1].map((imp) => (
              <React.Fragment key={imp}>
                <div className="text-[10px] font-mono text-[#F2F2F0]/70 flex items-center justify-center">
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
                      className="min-h-[54px] rounded-lg border border-white/10 p-1 flex flex-col items-center justify-center gap-1"
                      style={{ background: cellColor(score, activeCase.appetite_threshold) }}
                    >
                      <span className="text-[10px] font-mono opacity-75">{score}</span>
                      {hits.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-1">
                          {hits.map((h) => (
                            <span
                              key={h.id}
                              className="px-1.5 py-0.5 rounded bg-[#0F0F0F] text-[#F2F2F0] font-mono text-[9px] font-bold border border-white/25"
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
          <div className="rounded-2xl border border-white/15 bg-[#141414] p-5">
            <div className="flex items-center gap-2 mb-2">
              {overThreshold === 0 ? (
                <ShieldCheck className="w-5 h-5 text-[#2ECC71]" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-[#F25C1F]" />
              )}
              <h3 className="font-brand text-xs uppercase text-[#F2F2F0]">
                Estado frente al apetito al riesgo
              </h3>
            </div>
            <p className="text-sm text-[#F2F2F0]/80">
              En vista <strong className="text-[#F25C1F]">{mode === "inherent" ? "Inherente" : "Residual"}</strong>,{" "}
              <strong className={overThreshold === 0 ? "text-[#2ECC71]" : "text-[#EF4444]"}>
                {overThreshold} de {activeCase.risks.length}
              </strong>{" "}
              riesgos superan el umbral aceptable ({activeCase.appetite_threshold}).
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141414] p-5 space-y-2.5">
            <div className="font-brand text-xs uppercase text-[#32C6C0]">
              Escala oficial de Impacto (Pestaña Leyenda 05.01)
            </div>
            {riskData.impact_scales.map((sc) => (
              <div key={sc.score} className="text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0">
                <span className="font-mono font-bold text-[#F25C1F]">I{sc.score} · {sc.level}:</span>{" "}
                <span className="text-[#F2F2F0]/75">{sc.fundamental_rights}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Editable Risks List */}
      <div className="space-y-3">
        <h3 className="font-brand text-sm uppercase text-[#F2F2F0]">
          Riesgos identificados ({activeCase.risks.length}) — Ajusta controles y puntuación
        </h3>
        {activeCase.risks.map((r) => {
          const inh = r.inherent_impact * r.inherent_prob;
          const res = r.residual_impact * r.residual_prob;
          return (
            <div key={r.id} className="rounded-xl border border-white/10 bg-[#141414] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F25C1F]/20 text-[#F25C1F]">
                    {r.id}
                  </span>
                  <span className="text-xs font-mono text-[#32C6C0]">{r.component} ({r.category})</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-[#F25C1F]">Inherente: {inh}</span>
                  <span>→</span>
                  <span className={res <= activeCase.appetite_threshold ? "text-[#2ECC71]" : "text-[#EF4444]"}>
                    Residual: {res}
                  </span>
                </div>
              </div>

              <h4 className="text-sm font-bold text-[#F2F2F0]">{r.threat}</h4>
              <p className="text-xs text-[#F2F2F0]/75 leading-relaxed">{r.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/10 text-xs">
                <label className="space-y-1">
                  <span className="text-[#F2F2F0]/60 block">Impacto Inherente ({r.inherent_impact})</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={r.inherent_impact}
                    onChange={(e) => updateRisk(r.id, { inherent_impact: Number(e.target.value) })}
                    className="w-full accent-[#F25C1F]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#F2F2F0]/60 block">Prob. Inherente ({r.inherent_prob})</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={r.inherent_prob}
                    onChange={(e) => updateRisk(r.id, { inherent_prob: Number(e.target.value) })}
                    className="w-full accent-[#F25C1F]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#F2F2F0]/60 block">Impacto Residual ({r.residual_impact})</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={r.residual_impact}
                    onChange={(e) => updateRisk(r.id, { residual_impact: Number(e.target.value) })}
                    className="w-full accent-[#32C6C0]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#F2F2F0]/60 block">Prob. Residual ({r.residual_prob})</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={r.residual_prob}
                    onChange={(e) => updateRisk(r.id, { residual_prob: Number(e.target.value) })}
                    className="w-full accent-[#32C6C0]"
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
