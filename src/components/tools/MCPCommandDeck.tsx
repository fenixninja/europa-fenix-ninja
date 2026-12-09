import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FileCode2,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";
import { formatFocusTime, useFocusTimer } from "../../lib/useFocusTimer";
import FenixMicroViz from "../FenixMicroViz";

type TabId = "install" | "simulator" | "catalog";
type IdeId = "cursor" | "claude" | "antigravity" | "vscode" | "windsurf";
type OsId = "linux" | "macos" | "windows";
type SimId = "saas_llm" | "notify_aesia" | "crisis_art73";

const MCP_GITHUB_REPO = "https://github.com/fenixninja/eu-ai-act-mcp";

const IDE_SPECS: {
  id: IdeId;
  name: string;
  tag: string;
  paths: Record<OsId, string>;
  note: string;
}[] = [
  {
    id: "cursor",
    name: "Cursor",
    tag: "IDE // .cursor/mcp.json",
    paths: {
      linux: "~/.cursor/mcp.json (o .cursor/mcp.json en tu repo)",
      macos: "~/.cursor/mcp.json (o .cursor/mcp.json en tu repo)",
      windows: "%USERPROFILE%\\.cursor\\mcp.json",
    },
    note: "Abre Settings → MCP → Add new global MCP server y pega el bloque.",
  },
  {
    id: "claude",
    name: "Claude Desktop",
    tag: "APP // claude_desktop_config.json",
    paths: {
      linux: "~/.config/Claude/claude_desktop_config.json",
      macos: "~/Library/Application Support/Claude/claude_desktop_config.json",
      windows: "%APPDATA%\\Claude\\claude_desktop_config.json",
    },
    note: "Guarda el archivo y reinicia Claude Desktop; verás el icono del martillo con las 7 tools.",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    tag: "AGENT // mcp_config.json",
    paths: {
      linux: "~/.gemini/antigravity/mcp_config.json",
      macos: "~/.gemini/antigravity/mcp_config.json",
      windows: "%USERPROFILE%\\.gemini\\antigravity\\mcp_config.json",
    },
    note: "Añádelo desde el gestor MCP o pegándolo en mcp_config.json.",
  },
  {
    id: "vscode",
    name: "VS Code",
    tag: "COPILOT // .vscode/mcp.json",
    paths: {
      linux: ".vscode/mcp.json (en la raíz de tu workspace)",
      macos: ".vscode/mcp.json (en la raíz de tu workspace)",
      windows: ".vscode\\mcp.json (en la raíz de tu workspace)",
    },
    note: "En VS Code utiliza la clave 'servers' en lugar de 'mcpServers' (ya adaptada abajo).",
  },
  {
    id: "windsurf",
    name: "Windsurf",
    tag: "CASCADE // mcp_config.json",
    paths: {
      linux: "~/.codeium/windsurf/mcp_config.json",
      macos: "~/.codeium/windsurf/mcp_config.json",
      windows: "%USERPROFILE%\\.codeium\\windsurf\\mcp_config.json",
    },
    note: "Pégalo en Settings → Cascade → MCP Servers y pulsa Refresh.",
  },
];

const MCP_TOOLS: {
  name: string;
  tag: string;
  desc: string;
  sampleArgs: string;
}[] = [
  {
    name: "classify_ai_system",
    tag: "ART. 2, 5, 25 + EIDF",
    desc: "Clasifica riesgo, rol efectivo (trampa de reclasificación Art. 25), vía Anexo VI/VII y fecha límite.",
    sampleArgs: '{ base_role: "deployer", reclassified_art25: true, high_risk_type: "annex3_other" }',
  },
  {
    name: "check_notification_obligations",
    tag: "AESIA · SEDIA · REGISTRO UE",
    desc: "Separa hecho con IA vs. con IA en producción y devuelve enlaces oficiales verificados + alerta anti-error.",
    sampleArgs: '{ product_mode: "contains_ai", situation: "launch", classification: "annex3_other" }',
  },
  {
    name: "generate_compliance_template",
    tag: "5 PLANTILLAS .MD EN VIVO",
    desc: "Genera Anexo IV, Supervisión Art. 14, Declaración UE + CE digital, Incidente Art. 73 o Sandbox Plan.",
    sampleArgs: '{ template_id: "doc_tecnica", system_name: "MiApp AI", mode: "clean" }',
  },
  {
    name: "search_aesia_measures",
    tag: "508 MEDIDAS L1–L9",
    desc: "Busca en los 12 checklists oficiales de AESIA por artículo o keyword con cuestiones orientativas.",
    sampleArgs: '{ query: "sesgo", checklist_id: "datos", limit: 8 }',
  },
  {
    name: "calculate_incident_deadlines",
    tag: "ART. 73 (2/10/15D) + 6M / 10A",
    desc: "Calcula fecha límite exacta ante AESIA/ENISA, bloqueo forense Art. 73.6 y retención legal.",
    sampleArgs: '{ incident_detected_date: "2026-12-09", severity: "critical_infra_or_widespread" }',
  },
  {
    name: "get_guide_and_blindspots",
    tag: "16 GUÍAS + PUNTOS CIEGOS",
    desc: "Consulta cualquier guía AESIA (enfoque Legal o Ingeniería), puntos ciegos LLMs/RAG y 5 casos patrón.",
    sampleArgs: '{ topic: "blind_spots" }',
  },
  {
    name: "audit_project_gaps",
    tag: "BACKLOG P0 / P1 / P2",
    desc: "Evalúa el perfil técnico de tu repositorio y genera matriz priorizada de brechas + archivos a crear.",
    sampleArgs: '{ system_name: "RecruitBot", uses_rag: true, high_risk_domain: true }',
  },
  {
    name: "simulate_risk_matrix_art9",
    tag: "ART. 9 // MATRIZ 5×5",
    desc: "Simula los 11 riesgos oficiales del Sandbox (RRHH / MDR) o riesgos propios frente al apetito al riesgo.",
    sampleArgs: '{ sandbox_case: "rrhh", appetite_threshold: 9 }',
  },
  {
    name: "scan_project_dependencies",
    tag: "ESCÁNER LOCAL // SRC + SCRIPTS",
    desc: "Escanea manifiestos y endpoints HTTP en src/ y scripts/ separando IA en runtime de contenido sintético offline (Art. 50).",
    sampleArgs: '{ project_path: "/ruta/a/tu/proyecto" }',
  },
  {
    name: "generate_art50_disclosure",
    tag: "ART. 50 // MD · HTML · JSON-LD",
    desc: "Genera avisos y metadatos listos para pegar para chatbots, voz sintética, deepfakes y texto generado con IA.",
    sampleArgs: '{ content_type: "synthetic_audio", format: "json_ld", system_name: "MiWeb" }',
  },
];

const COPYABLE_PROMPTS: {
  id: string;
  title: string;
  chain: string[];
  prompt: string;
}[] = [
  {
    id: "p1",
    title: "Auditar este repositorio completo contra el EU AI Act",
    chain: ["classify_ai_system", "check_notification_obligations", "audit_project_gaps"],
    prompt:
      "Usa el MCP europa-ria para auditar el repositorio abierto: comprueba si solo está hecho con IA o ejecuta IA en producción, clasifica su riesgo y rol efectivo (incluyendo Art. 25), dime si debo notificar a AESIA o al Registro UE y dame una matriz P0/P1/P2 de brechas.",
  },
  {
    id: "p2",
    title: "Crear mi carpeta docs/ria/ con Anexo IV + Art. 14",
    chain: ["generate_compliance_template"],
    prompt:
      "Usa generate_compliance_template del MCP europa-ria para crear docs/ria/01-documentacion-tecnica-anexo-iv.md y docs/ria/02-supervision-humana-art-14.md rellenando la arquitectura, modelos y logs reales que ves en este repositorio.",
  },
  {
    id: "p3",
    title: "Revisar si mi RAG / LLM tiene puntos ciegos críticos",
    chain: ["get_guide_and_blindspots", "search_aesia_measures"],
    prompt:
      "Consulta get_guide_and_blindspots (topic='blind_spots') y search_aesia_measures (query='ciberseguridad') en europa-ria y compáralo con nuestra implementación actual de LLM/RAG para señalar qué controles nos faltan.",
  },
  {
    id: "p4",
    title: "Activar protocolo de crisis por incidente grave (Art. 73)",
    chain: ["calculate_incident_deadlines", "generate_compliance_template"],
    prompt:
      "Hemos detectado hoy un incidente grave en producción. Usa calculate_incident_deadlines y generate_compliance_template (template_id='incidente_reg') de europa-ria para darme nuestra fecha límite exacta ante AESIA, el checklist de bloqueo forense y el borrador para el REG.",
  },
];

interface SimLogLine {
  ts: string;
  kind: "USER" | "CALL" | "MCP" | "FILE";
  text: string;
}

const SIMULATIONS: Record<
  SimId,
  {
    label: string;
    badge: string;
    promptToCopy: string;
    lines: SimLogLine[];
  }
> = {
  saas_llm: {
    label: "01 // Auditar SaaS con LLM + RAG",
    badge: "RECLASIFICACIÓN ART. 25 + BRECHAS P0",
    promptToCopy: COPYABLE_PROMPTS[0].prompt,
    lines: [
      { ts: "00:00.05", kind: "USER", text: "«Audita este repo (TalentFlow SaaS): usa OpenAI API + RAG interno para puntuar CVs.»" },
      { ts: "00:00.28", kind: "CALL", text: "→ europa-ria.classify_ai_system({ base_role: 'deployer', reclassified_art25: true, high_risk_type: 'annex3_other', uses_llm_or_art50: true })" },
      { ts: "00:00.41", kind: "MCP", text: "✓ VEREDICTO: ALTO RIESGO — ANEXO III.4 (RRHH) | Rol efectivo: PROVEEDOR por Art. 25 (marca propia + finalidad alto riesgo) | Plazo: Dic. 2027" },
      { ts: "00:00.62", kind: "CALL", text: "→ europa-ria.audit_project_gaps({ system_name: 'TalentFlow', uses_third_party_llm_api: true, uses_rag: true, high_risk_domain: true })" },
      { ts: "00:00.79", kind: "MCP", text: "✓ 5 brechas detectadas: [P0] Falta Anexo IV · [P0] Sin Kill-Switch Art. 14 · [P0] Logs < 6 meses · [P1] Sin defensa Prompt Injection/RAG" },
      { ts: "00:01.05", kind: "FILE", text: "★ Propuesto crear: docs/ria/01-documentacion-tecnica-anexo-iv.md + docs/ria/02-supervision-humana-art-14.md (0 bytes enviados fuera de tu PC)" },
    ],
  },
  notify_aesia: {
    label: "02 // ¿Notifico mi App a AESIA o UE?",
    badge: "ESCUDO ANTI-ERROR + ENLACES VERIFICADOS",
    promptToCopy:
      "Usa check_notification_obligations del MCP europa-ria: nuestra app fue programada con Cursor pero no ejecuta IA en producción. ¿Debemos registrar algo en AESIA o en Europa?",
    lines: [
      { ts: "00:00.04", kind: "USER", text: "«Hemos creado esta web usando Cursor y Claude, sin modelos de IA en producción. ¿Notificamos a AESIA?»" },
      { ts: "00:00.22", kind: "CALL", text: "→ europa-ria.check_notification_obligations({ product_mode: 'made_with_ai', situation: 'launch' })" },
      { ts: "00:00.34", kind: "MCP", text: "✓ VEREDICTO: NO REQUIERE NOTIFICACIÓN // SOLO HECHO CON IA (Sin registro en AESIA ni en EU Database)" },
      { ts: "00:00.51", kind: "MCP", text: "✓ REGLA ANTI-ERROR: No envíes documentación ni checklists de oficio. Solo revisa Art. 50 si publicas contenido sintético/deepfakes." },
      { ts: "00:00.68", kind: "FILE", text: "★ Nota de descargo generada en local para tu repo: docs/ria/nota-no-aplicabilidad.md" },
    ],
  },
  crisis_art73: {
    label: "03 // Crisis: Fallo Grave Art. 73",
    badge: "PLAZO 2 DÍAS + BLOQUEO FORENSE + REG",
    promptToCopy: COPYABLE_PROMPTS[3].prompt,
    lines: [
      { ts: "00:00.03", kind: "USER", text: "«Fallo grave detectado hoy en sistema de infraestructura crítica. Dame plazo exacto y borrador para AESIA.»" },
      { ts: "00:00.19", kind: "CALL", text: "→ europa-ria.calculate_incident_deadlines({ incident_detected_date: '2026-12-09', severity: 'critical_infra_or_widespread' })" },
      { ts: "00:00.31", kind: "MCP", text: "⚠ LÍMITE LEGAL INNEGOCIABLE: 2026-12-11 (2 días naturales) vía REG (https://reg.redsara.es) → AESIA / ENISA" },
      { ts: "00:00.47", kind: "MCP", text: "⚠ FREEZE FORENSE (Art. 73.6): NO parchees ni reentrenes el modelo antes de notificar; congela logs y pesos con SHA-256." },
      { ts: "00:00.69", kind: "CALL", text: "→ europa-ria.generate_compliance_template({ template_id: 'incidente_reg', mode: 'clean' })" },
      { ts: "00:00.88", kind: "FILE", text: "★ Borrador listo creado en: docs/ria/04-notificacion-incidente-grave-aesia-art-73.md" },
    ],
  },
};

export default function MCPCommandDeck() {
  const [activeTab, setActiveTab] = useState<TabId>("install");
  const [selectedIde, setSelectedIde] = useState<IdeId>("cursor");
  const [selectedOs, setSelectedOs] = useState<OsId>("linux");
  const [copiedJson, setCopiedJson] = useState(false);
  const [downloadedJson, setDownloadedJson] = useState(false);
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);

  // Live WALA Simulator state
  const [simId, setSimId] = useState<SimId>("saas_llm");
  const [visibleLines, setVisibleLines] = useState<number>(6);
  const [isRunningSim, setIsRunningSim] = useState(false);

  const tabs = useMemo(() => ["install", "simulator", "catalog"], []);
  const { times, totalSeconds, isLive } = useFocusTimer("tool-mcp", activeTab, tabs);

  const ideSpec = useMemo(() => IDE_SPECS.find((i) => i.id === selectedIde) || IDE_SPECS[0], [selectedIde]);

  const configJson = useMemo(() => {
    const serverEntry = {
      "europa-ria": {
        command: "npx",
        args: ["-y", "github:fenixninja/eu-ai-act-mcp"],
      },
    };
    const root = selectedIde === "vscode" ? { servers: serverEntry } : { mcpServers: serverEntry };
    return JSON.stringify(root, null, 2);
  }, [selectedIde]);

  const runSimulation = (target: SimId) => {
    setSimId(target);
    setVisibleLines(0);
    setIsRunningSim(true);
  };

  useEffect(() => {
    if (!isRunningSim) return;
    const total = SIMULATIONS[simId].lines.length;
    if (visibleLines >= total) {
      setIsRunningSim(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisibleLines((n) => n + 1);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [isRunningSim, visibleLines, simId]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(configJson);
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([configJson], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = selectedIde === "claude" ? "claude_desktop_config.json" : "mcp.json";
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedJson(true);
    window.setTimeout(() => setDownloadedJson(false), 1800);
  };

  const handleCopyPrompt = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPromptId(id);
      window.setTimeout(() => setCopiedPromptId(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const currentSim = SIMULATIONS[simId];

  return (
    <div className="border border-neutral-800 bg-void-800/95">
      {/* Cockpit Tab Header (Zero Long Scroll) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 bg-void-900/90 px-2 pt-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("install")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
              activeTab === "install"
                ? "border-crimson-600 text-white bg-void-800 font-bold"
                : "border-transparent text-neutral-500 hover:text-white"
            }`}
          >
            {activeTab === "install" && (
              <span className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
            )}
            <Cpu className="w-3.5 h-3.5 text-crimson-500" />
            <span>01 // Instalar en 10s</span>
            <span className="text-[10px] tabular-nums text-neutral-500 ml-0.5">{formatFocusTime(times.install || 0)}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("simulator");
              runSimulation(simId);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
              activeTab === "simulator"
                ? "border-crimson-600 text-white bg-void-800 font-bold"
                : "border-transparent text-neutral-500 hover:text-white"
            }`}
          >
            {activeTab === "simulator" && (
              <span className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
            )}
            <Terminal className="w-3.5 h-3.5 text-crimson-500" />
            <span>02 // Simulador en Vivo</span>
            <span className="text-[10px] tabular-nums text-neutral-500 ml-0.5">{formatFocusTime(times.simulator || 0)}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("catalog")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
              activeTab === "catalog"
                ? "border-crimson-600 text-white bg-void-800 font-bold"
                : "border-transparent text-neutral-500 hover:text-white"
            }`}
          >
            {activeTab === "catalog" && (
              <span className={`w-1.5 h-1.5 ${isLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
            )}
            <Wrench className="w-3.5 h-3.5 text-crimson-500" />
            <span>03 // 10 Tools + Prompts</span>
            <span className="text-[10px] tabular-nums text-neutral-500 ml-0.5">{formatFocusTime(times.catalog || 0)}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 pb-1.5 pr-1">
          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border border-neutral-800 bg-void-800 hover:border-crimson-500 px-2.5 py-1 text-[10px] font-mono uppercase text-neutral-300 hover:text-white transition-colors"
          >
            <FileCode2 className="w-3 h-3 text-crimson-500" /> /llms.txt
          </a>
          <a
            href={MCP_GITHUB_REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border border-crimson-600/50 bg-crimson-600/15 hover:bg-crimson-600 px-2.5 py-1 text-[10px] font-mono uppercase font-bold text-crimson-300 hover:text-white transition-colors"
          >
            <ExternalLink className="w-3 h-3" /> GitHub MCP
          </a>
          <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-mono text-green-400 pl-1">
            <Lock className="w-3 h-3" /> {formatFocusTime(totalSeconds)}
          </span>
        </div>
      </div>

      {/* COCKPIT BODY */}
      <div className="p-4 sm:p-5 animate-fade-in-up" key={activeTab}>
        {/* ==================== TAB 1: INSTALL IN 10 SECONDS ==================== */}
        {activeTab === "install" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: IDE & OS Selector + JSON Snippet with Border Beam */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 font-bold">
                  1. ELIGE TU EDITOR / AGENTE + SISTEMA OPERATIVO
                </span>
                <div className="inline-flex border border-neutral-800 bg-void-900 p-0.5">
                  {(["linux", "macos", "windows"] as OsId[]).map((os) => (
                    <button
                      key={os}
                      type="button"
                      onClick={() => setSelectedOs(os)}
                      className={`px-2 py-0.5 text-[10px] font-mono uppercase cursor-pointer ${
                        selectedOs === os ? "bg-crimson-600 text-white font-bold" : "text-neutral-500 hover:text-white"
                      }`}
                    >
                      {os}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {IDE_SPECS.map((ide) => {
                  const isSel = ide.id === selectedIde;
                  return (
                    <button
                      key={ide.id}
                      type="button"
                      data-active={isSel ? "true" : "false"}
                      onClick={() => setSelectedIde(ide.id)}
                      className={`fenix-reticle border px-2.5 py-2 text-center transition-all cursor-pointer ${
                        isSel
                          ? "border-crimson-600 bg-void-700 text-white font-bold shadow-[0_0_14px_rgba(220,38,38,0.2)]"
                          : "border-neutral-800 bg-void-900 text-neutral-400 hover:border-crimson-600/50 hover:text-white"
                      }`}
                    >
                      <span className="block text-xs font-mono">{ide.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Rotating Laser Beam JSON Card */}
              <div className="fenix-border-beam">
                <div className="bg-void-900">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-neutral-800 bg-void-800/80">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase text-crimson-400 block font-bold">
                        {ideSpec.tag}
                      </span>
                      <span className="text-[11px] font-mono text-neutral-300 block truncate">
                        Ruta: {ideSpec.paths[selectedOs]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyJson}
                        className="inline-flex items-center gap-1 border border-crimson-600 bg-crimson-600 hover:bg-crimson-500 px-3 py-1.5 text-[10px] font-mono uppercase font-bold text-white transition-colors cursor-pointer"
                      >
                        {copiedJson ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedJson ? "Copiado" : "Copiar JSON"}
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadJson}
                        className="inline-flex items-center gap-1 border border-neutral-700 bg-void-900 hover:border-crimson-500 px-2.5 py-1.5 text-[10px] font-mono uppercase text-neutral-300 hover:text-white transition-colors cursor-pointer"
                      >
                        {downloadedJson ? <Check className="w-3 h-3 text-green-400" /> : <Download className="w-3 h-3" />}
                        .JSON
                      </button>
                    </div>
                  </div>

                  <pre className="fenix-scroll p-4 text-xs font-mono text-green-300 overflow-x-auto leading-relaxed">
                    {configJson}
                  </pre>
                  <div className="px-4 py-2 border-t border-neutral-800/80 bg-void-800/40 text-[11px] text-neutral-400">
                    {ideSpec.note}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Tactical Local Privacy Diagram + Instant Simulator CTA */}
            <div className="lg:col-span-5 space-y-4">
              <div className="border border-neutral-800 bg-void-900 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-green-400 font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                      ARQUITECTURA LOCAL STDIO // 0 BYTES OUT
                    </span>
                    <h3 className="font-display font-bold text-sm text-white uppercase mt-1">
                      Tu código nunca sale de tu máquina
                    </h3>
                  </div>
                  <FenixMicroViz variant="kernel-nodes" active />
                </div>

                {/* SVG Architecture Micro-Diagram */}
                <div className="border border-neutral-800 bg-void-800/80 p-3 font-mono text-[10px] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-center">
                    <div className="flex-1 border border-neutral-700 bg-void-900 py-2 px-1 text-white">
                      TU REPO<br />
                      <span className="text-[9px] text-neutral-500">código real</span>
                    </div>
                    <span className="text-crimson-500 font-bold">⇄</span>
                    <div className="flex-1 border border-crimson-600 bg-crimson-950/30 py-2 px-1 text-white font-bold">
                      MCP LOCAL<br />
                      <span className="text-[9px] text-crimson-300">10 tools · 508 MG</span>
                    </div>
                    <span className="text-green-400 font-bold">⇄</span>
                    <div className="flex-1 border border-neutral-700 bg-void-900 py-2 px-1 text-white">
                      TU IDE/LLM<br />
                      <span className="text-[9px] text-neutral-500">tu sesión</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-neutral-400 leading-relaxed">
                    • Sin API keys propias · Sin backend externo · Sin coste de servidor.<br />
                    • Empaquetado en &lt; 1 MB con las 16 guías AESIA, 508 medidas y 5 plantillas .MD listas.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("simulator");
                      runSimulation("saas_llm");
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 border border-crimson-600 bg-crimson-600/15 hover:bg-crimson-600 px-3 py-2 text-[11px] font-mono uppercase font-bold text-white transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> Ver Simulador en Vivo
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("catalog")}
                    className="inline-flex items-center justify-center gap-1.5 border border-neutral-700 bg-void-800 hover:border-crimson-500 px-3 py-2 text-[11px] font-mono uppercase text-neutral-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-crimson-500" /> 10 Tools
                  </button>
                </div>
              </div>

              <div className="border border-green-700/35 bg-green-950/15 p-3.5 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                <p className="text-xs text-neutral-300 leading-relaxed">
                  <strong className="text-green-400 font-mono uppercase text-[10px] block">
                    Bonus // /llms.txt activo
                  </strong>
                  Si solo quieres pasar el mapa completo de <code className="text-green-300">europa.fenix.ninja</code> a
                  cualquier agente web, apunta a <code className="text-white">https://europa.fenix.ninja/llms.txt</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: LIVE WALA MCP SIMULATOR ==================== */}
        {activeTab === "simulator" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 font-bold">
                  DEMO INTERACTIVA SIN INSTALAR // FLUJO REAL JSON-RPC STDIO
                </span>
                <h2 className="font-display font-bold text-base sm:text-lg text-white uppercase tracking-tight">
                  Así audita tu IDE un repositorio real con `europa-ria`
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {(Object.keys(SIMULATIONS) as SimId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => runSimulation(id)}
                    className={`px-3 py-1.5 text-[10px] font-mono uppercase border transition-colors cursor-pointer ${
                      simId === id
                        ? "border-crimson-600 bg-crimson-600 text-white font-bold"
                        : "border-neutral-800 bg-void-900 text-neutral-300 hover:border-crimson-600/60 hover:text-white"
                    }`}
                  >
                    {SIMULATIONS[id].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Terminal Console */}
            <div className="fenix-border-beam">
              <div className="bg-void-900">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-neutral-800 bg-void-800/80">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isRunningSim ? "bg-crimson-500 animate-ping" : "bg-green-400"}`} />
                    <span className="text-[11px] font-mono uppercase font-bold text-white">
                      europa-ria@stdio // {currentSim.badge}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => runSimulation(simId)}
                      className="inline-flex items-center gap-1 border border-neutral-700 bg-void-900 hover:border-crimson-500 px-2.5 py-1 text-[10px] font-mono uppercase text-neutral-300 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Repetir
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt("sim", currentSim.promptToCopy)}
                      className="inline-flex items-center gap-1 border border-crimson-600 bg-crimson-600 hover:bg-crimson-500 px-2.5 py-1 text-[10px] font-mono uppercase font-bold text-white cursor-pointer"
                    >
                      {copiedPromptId === "sim" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedPromptId === "sim" ? "Prompt copiado" : "Copiar Prompt"}
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-0.5 w-full bg-void-800">
                  <div
                    className="h-full bg-crimson-600 transition-all duration-300"
                    style={{ width: `${Math.round((visibleLines / currentSim.lines.length) * 100)}%` }}
                  />
                </div>

                <div className="fenix-scroll p-4 space-y-2.5 font-mono text-xs h-[320px] overflow-y-auto">
                  {currentSim.lines.slice(0, visibleLines).map((line, i) => {
                    const badgeCls =
                      line.kind === "USER"
                        ? "bg-neutral-800 text-neutral-200"
                        : line.kind === "CALL"
                          ? "bg-amber-950/60 text-amber-300 border border-amber-500/40"
                          : line.kind === "MCP"
                            ? "bg-crimson-950/60 text-crimson-300 border border-crimson-600/50"
                            : "bg-green-950/60 text-green-300 border border-green-600/50";
                    return (
                      <div key={i} className="flex items-start gap-2.5 animate-fade-in-up">
                        <span className="text-[10px] text-neutral-600 tabular-nums shrink-0 mt-0.5">[{line.ts}]</span>
                        <span className={`px-1.5 py-0.5 text-[9px] uppercase font-bold shrink-0 ${badgeCls}`}>
                          {line.kind}
                        </span>
                        <span className="text-neutral-200 leading-relaxed break-words">{line.text}</span>
                      </div>
                    );
                  })}
                  {isRunningSim && (
                    <div className="text-crimson-400 text-[11px] animate-pulse">▍ ejecutando tool determinista local...</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: 7 TOOLS + COPYABLE PROMPTS ==================== */}
        {activeTab === "catalog" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: 7 Tools */}
            <div className="lg:col-span-7 space-y-2.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 font-bold block">
                10 TOOLS DETERMINISTAS + 5 RESOURCES (ria://)
              </span>
              <div className="fenix-scroll space-y-2 max-h-[430px] overflow-y-auto pr-1">
                {MCP_TOOLS.map((t) => (
                  <div
                    key={t.name}
                    data-spotlight-dock
                    className="fenix-reticle fenix-spotlight border border-neutral-800 bg-void-900 p-3 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <code className="text-xs font-mono font-bold text-white">{t.name}()</code>
                      <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 border border-crimson-600/40 bg-crimson-950/30 text-crimson-300">
                        {t.tag}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">{t.desc}</p>
                    <code className="block text-[10px] text-neutral-500 truncate">{t.sampleArgs}</code>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Copyable IDE Prompts */}
            <div className="lg:col-span-5 space-y-2.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-crimson-500 font-bold block">
                4 PROMPTS LISTOS PARA TU CHAT (COPIAR EN 1 CLIC)
              </span>
              <div className="space-y-2.5">
                {COPYABLE_PROMPTS.map((p) => (
                  <div key={p.id} className="border border-neutral-800 bg-void-900 p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-bold text-white leading-snug">{p.title}</h3>
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(p.id, p.prompt)}
                        className="inline-flex items-center gap-1 border border-neutral-700 bg-void-800 hover:border-crimson-500 px-2 py-1 text-[10px] font-mono uppercase text-neutral-200 hover:text-white shrink-0 cursor-pointer"
                      >
                        {copiedPromptId === p.id ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                        {copiedPromptId === p.id ? "OK" : "Copiar"}
                      </button>
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-relaxed">“{p.prompt}”</p>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {p.chain.map((c) => (
                        <span key={c} className="text-[9px] font-mono px-1.5 py-0.5 bg-void-800 border border-neutral-800 text-crimson-400">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
