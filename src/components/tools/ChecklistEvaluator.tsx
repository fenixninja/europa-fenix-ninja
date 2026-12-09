import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Download, RotateCcw, Search, HelpCircle } from "lucide-react";
import checklistsData from "../../data/generated/checklists.json";
import DownloadGate from "../DownloadGate";

interface RowState {
  difficulty: string;
  maturity: string;
}

const STORAGE_KEY = "europa_fenix_checklists_v1";

const PLAN_COLORS: Record<string, string> = {
  "00": "#6B7280",
  "01": "#EF4444",
  "02": "#F25C1F",
  "03": "#2ECC71",
  "04": "#32C6C0",
  "05": "#9CA3AF",
};

export default function ChecklistEvaluator() {
  const checklists = checklistsData.checklists;
  const maturityLevels = checklistsData.maturity_levels;
  const difficultyLevels = checklistsData.difficulty_levels;

  const [selectedId, setSelectedId] = useState<string>(checklists[0].id);
  const [answers, setAnswers] = useState<Record<string, RowState>>({});
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [openRow, setOpenRow] = useState<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qId = params.get("id");
      if (qId && checklists.some((c) => c.id === qId)) {
        setSelectedId(qId);
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setAnswers(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const updateRow = (rowId: string, patch: Partial<RowState>) => {
    setAnswers((prev) => {
      const next = {
        ...prev,
        [rowId]: {
          difficulty: prev[rowId]?.difficulty || "",
          maturity: prev[rowId]?.maturity || "",
          ...patch,
        },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const current = useMemo(
    () => checklists.find((c) => c.id === selectedId) || checklists[0],
    [selectedId]
  );

  const maturityMap = useMemo(() => {
    const m: Record<string, (typeof maturityLevels)[number]> = {};
    for (const lvl of maturityLevels) m[lvl.code] = lvl;
    return m;
  }, []);

  const stats = useMemo(() => {
    const buckets: Record<string, number> = { "00": 0, "01": 0, "02": 0, "03": 0, "04": 0, "05": 0 };
    let answered = 0;
    let scoreSum = 0;
    let scoreCount = 0;

    for (const row of current.rows) {
      const st = answers[row.row_id];
      if (!st?.maturity) {
        buckets["00"]++;
      } else {
        answered++;
        const lvl = maturityMap[st.maturity];
        if (lvl) {
          buckets[lvl.plan_code] = (buckets[lvl.plan_code] || 0) + 1;
          if (lvl.score !== null) {
            scoreSum += lvl.score;
            scoreCount++;
          }
        }
      }
    }

    return {
      total: current.rows.length,
      answered,
      pct: current.rows.length ? Math.round((answered / current.rows.length) * 100) : 0,
      avgScore: scoreCount ? Math.round(scoreSum / scoreCount) : 0,
      buckets,
    };
  }, [current, answers, maturityMap]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return current.rows.filter((row) => {
      const st = answers[row.row_id];
      const planCode = st?.maturity ? maturityMap[st.maturity]?.plan_code || "00" : "00";
      if (planFilter !== "all" && planCode !== planFilter) return false;
      if (!q) return true;
      return (
        row.mg_id.toLowerCase().includes(q) ||
        row.mg_desc.toLowerCase().includes(q) ||
        row.apartado.toLowerCase().includes(q) ||
        row.apartado_desc.toLowerCase().includes(q)
      );
    });
  }, [current, answers, search, planFilter, maturityMap]);

  const exportMarkdown = () => {
    const lines = [
      `# Autoevaluación EU AI Act — ${current.title} (${current.article})`,
      ``,
      `- **Progreso:** ${stats.answered}/${stats.total} (${stats.pct}%)`,
      `- **Madurez media (aplicables):** ${stats.avgScore}%`,
      `- **01. Documentar e implementar:** ${stats.buckets["01"]}`,
      `- **02. Implementar:** ${stats.buckets["02"]}`,
      `- **03. Adaptación completa:** ${stats.buckets["03"]}`,
      `- **04. Documentar:** ${stats.buckets["04"]}`,
      `- **05. No necesaria:** ${stats.buckets["05"]}`,
      ``,
      `| Apartado | MG | Medida | Dificultad | Madurez | Plan de Adaptación |`,
      `| :--- | :--- | :--- | :--- | :--- | :--- |`,
    ];
    for (const row of current.rows) {
      const st = answers[row.row_id];
      const lvl = st?.maturity ? maturityMap[st.maturity] : null;
      lines.push(
        `| ${row.apartado} | ${row.mg_id} | ${row.mg_desc.replace(/\|/g, "/")} | ${st?.difficulty || "-"} | ${lvl ? lvl.code : "Pdte"} | ${lvl ? lvl.plan : "00. Pdte diagnóstico"} |`
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `autoeval-${current.id}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetCurrent = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      for (const row of current.rows) delete next[row.row_id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Checklist Selector Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {checklists.map((c) => {
          const active = c.id === current.id;
          const doneCount = c.rows.filter((r) => answers[r.row_id]?.maturity).length;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedId(c.id);
                setSearch("");
                setPlanFilter("all");
              }}
              className={`text-left rounded-xl border p-3 transition-all ${
                active
                  ? "border-[#F25C1F] bg-[#F25C1F]/15 shadow-lg shadow-[#F25C1F]/10"
                  : "border-white/10 bg-[#141414] hover:border-white/30"
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className={active ? "text-[#F25C1F]" : "text-[#32C6C0]"}>
                  {String(c.order).padStart(2, "0")} · {c.article}
                </span>
                <span className="text-[#F2F2F0]/60">
                  {doneCount}/{c.rows_count}
                </span>
              </div>
              <div className="text-xs font-bold text-[#F2F2F0] mt-1 truncate">{c.title}</div>
            </button>
          );
        })}
      </div>

      {/* Dashboard Summary */}
      <div className="card-cyber p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-[#32C6C0]">
              {current.article} · Guía {current.guide_num} · {current.rows_count} cruces Apartado × MG
            </div>
            <h2 className="font-brand text-lg sm:text-xl text-[#F2F2F0] mt-1">{current.title}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#32C6C0]/50 bg-[#32C6C0]/10 px-3.5 py-2 text-xs font-semibold text-[#32C6C0] hover:bg-[#32C6C0] hover:text-[#0F0F0F]"
            >
              <Download className="w-3.5 h-3.5" /> Exportar Informe (.md)
            </button>
            <DownloadGate assetId={current.download_id} label="Excel oficial" compact />
            <button
              type="button"
              onClick={resetCurrent}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-2 text-xs text-[#F2F2F0]/70 hover:border-[#EF4444] hover:text-[#EF4444]"
              title="Limpiar respuestas de este checklist"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Limpiar
            </button>
          </div>
        </div>

        {/* Metrics & Adaptation Plan Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-center">
          <div className="rounded-xl bg-[#0F0F0F] border border-white/10 p-3">
            <div className="font-brand text-lg text-[#F2F2F0]">{stats.pct}%</div>
            <div className="text-[11px] text-[#F2F2F0]/60">Evaluado</div>
          </div>
          <div className="rounded-xl bg-[#0F0F0F] border border-white/10 p-3">
            <div className="font-brand text-lg text-[#32C6C0]">{stats.avgScore}%</div>
            <div className="text-[11px] text-[#F2F2F0]/60">Madurez media</div>
          </div>
          <div className="rounded-xl bg-[#0F0F0F] border border-[#EF4444]/30 p-3">
            <div className="font-brand text-lg text-[#EF4444]">{stats.buckets["01"]}</div>
            <div className="text-[11px] text-[#F2F2F0]/60">Doc. + Impl.</div>
          </div>
          <div className="rounded-xl bg-[#0F0F0F] border border-[#F25C1F]/30 p-3">
            <div className="font-brand text-lg text-[#F25C1F]">{stats.buckets["02"]}</div>
            <div className="text-[11px] text-[#F2F2F0]/60">Implementar</div>
          </div>
          <div className="rounded-xl bg-[#0F0F0F] border border-[#32C6C0]/30 p-3">
            <div className="font-brand text-lg text-[#32C6C0]">{stats.buckets["04"]}</div>
            <div className="text-[11px] text-[#F2F2F0]/60">Documentar</div>
          </div>
          <div className="rounded-xl bg-[#0F0F0F] border border-[#2ECC71]/30 p-3">
            <div className="font-brand text-lg text-[#2ECC71]">{stats.buckets["03"]}</div>
            <div className="text-[11px] text-[#F2F2F0]/60">Completas</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#F2F2F0]/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por apartado, código MG o texto..."
              className="w-full rounded-lg border border-white/15 bg-[#0F0F0F] pl-9 pr-3 py-2 text-xs text-[#F2F2F0] focus:border-[#F25C1F] focus:outline-none"
            />
          </div>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="rounded-lg border border-white/15 bg-[#0F0F0F] px-3 py-2 text-xs text-[#F2F2F0] focus:border-[#F25C1F] focus:outline-none"
          >
            <option value="all">Todos los planes ({current.rows_count})</option>
            <option value="00">00. Pendiente diagnóstico ({stats.buckets["00"]})</option>
            <option value="01">01. Documentar e implementar ({stats.buckets["01"]})</option>
            <option value="02">02. Implementar ({stats.buckets["02"]})</option>
            <option value="03">03. Adaptación completa ({stats.buckets["03"]})</option>
            <option value="04">04. Documentar ({stats.buckets["04"]})</option>
            <option value="05">05. No necesaria ({stats.buckets["05"]})</option>
          </select>
        </div>
      </div>

      {/* Rows List */}
      <div className="space-y-3">
        {filteredRows.map((row) => {
          const st = answers[row.row_id] || { difficulty: "", maturity: "" };
          const lvl = st.maturity ? maturityMap[st.maturity] : null;
          const planCode = lvl ? lvl.plan_code : "00";
          const planLabel = lvl ? lvl.plan : "00. Pdte diagnóstico";
          const isOpen = openRow === row.row_id;

          return (
            <div key={row.row_id} className="rounded-xl border border-white/10 bg-[#141414] p-4 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F25C1F]/15 text-[#F25C1F] font-bold">
                      {row.mg_id}
                    </span>
                    <span className="text-[11px] font-mono text-[#32C6C0]">
                      Apartado {row.apartado}
                    </span>
                    {row.apartado_desc && (
                      <span className="text-xs text-[#F2F2F0]/55">— {row.apartado_desc}</span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[#F2F2F0]">{row.mg_desc}</p>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                  <select
                    aria-label={`Dificultad ${row.mg_id}`}
                    value={st.difficulty}
                    onChange={(e) => updateRow(row.row_id, { difficulty: e.target.value })}
                    className="rounded-lg border border-white/15 bg-[#0F0F0F] px-2.5 py-2 text-xs text-[#F2F2F0] focus:border-[#F25C1F] focus:outline-none"
                  >
                    <option value="">Dificultad...</option>
                    {difficultyLevels.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={`Madurez ${row.mg_id}`}
                    value={st.maturity}
                    onChange={(e) => updateRow(row.row_id, { maturity: e.target.value })}
                    className="rounded-lg border border-white/15 bg-[#0F0F0F] px-2.5 py-2 text-xs text-[#F2F2F0] max-w-[230px] focus:border-[#32C6C0] focus:outline-none"
                  >
                    <option value="">Nivel madurez (L1–L9)...</option>
                    {maturityLevels.map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                <span
                  className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md"
                  style={{
                    background: `${PLAN_COLORS[planCode]}22`,
                    color: PLAN_COLORS[planCode],
                    border: `1px solid ${PLAN_COLORS[planCode]}55`,
                  }}
                >
                  Plan: {planLabel}
                </span>

                {row.questions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOpenRow(isOpen ? null : row.row_id)}
                    className="inline-flex items-center gap-1 text-xs text-[#32C6C0] hover:underline"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Cuestiones orientativas ({row.questions.length})
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>

              {isOpen && row.questions.length > 0 && (
                <div className="rounded-lg bg-[#0F0F0F] border border-[#32C6C0]/25 p-3.5 text-xs text-[#F2F2F0]/80 space-y-1.5">
                  <div className="font-mono text-[10px] uppercase text-[#32C6C0]">
                    Cuestiones orientativas oficiales ({row.mg_id})
                  </div>
                  <ul className="list-disc pl-4 space-y-1">
                    {row.questions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
