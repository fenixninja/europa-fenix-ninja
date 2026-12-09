import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Crosshair,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { formatFocusTime, useFocusTimer } from "../../lib/useFocusTimer";
import FenixMicroViz from "../FenixMicroViz";
import ToolDeliverableHelper from "../ToolDeliverableHelper";
import type { ExcelSheetSpec } from "../../lib/excelExport";
import {
  AGENCY_DIRECTORY,
  CLASSIFIER_STORAGE_KEY,
  INITIAL_NOTIFICATION_ANSWERS,
  NOTIFICATION_STORAGE_KEY,
  TEMPLATE_SPECS,
  buildFullDossierMarkdown,
  buildTemplateMarkdown,
  computeNotificationVerdict,
  type ClassifierSavedState,
  type NotificationAnswers,
  type NotificationMeta,
  type TemplateId,
  type TemplateRenderMode,
} from "../../data/notificationTemplates";

type CockpitTab = "wizard" | "agencies" | "vault";

const INITIAL_META: NotificationMeta = {
  systemName: "",
  organization: "",
  version: "",
  contact: "",
};

function mapClassifierToNotification(c: ClassifierSavedState): NotificationAnswers {
  const role =
    c.reclassified === "yes"
      ? "reclassified_art25"
      : c.baseRole === "provider"
        ? "provider"
        : c.needsFria === "yes"
          ? "deployer_public"
          : "deployer_private";

  const classification =
    c.excluded === "yes"
      ? "excluded"
      : c.prohibited === "yes"
        ? "prohibited"
        : c.highRiskType === "annex3_bio"
          ? "annex3_bio"
          : c.highRiskType === "annex3_other"
            ? "annex3_other"
            : c.highRiskType === "annex1a"
              ? "annex1a"
              : "minimal_or_art50";

  return {
    productMode: "contains_ai",
    situation: "launch",
    role,
    classification,
    friaSector: c.needsFria === "yes" ? "yes" : "no",
  };
}

export default function NotificationAssistant() {
  const [activeTab, setActiveTab] = useState<CockpitTab>("wizard");
  const [answers, setAnswers] = useState<NotificationAnswers>(INITIAL_NOTIFICATION_ANSWERS);
  const [step, setStep] = useState(0);
  const [meta, setMeta] = useState<NotificationMeta>(INITIAL_META);
  const [templateMode, setTemplateMode] = useState<TemplateRenderMode>("example");
  const [activeTemplate, setActiveTemplate] = useState<TemplateId>("doc_tecnica");
  const [onlyMyAgencies, setOnlyMyAgencies] = useState(false);
  const [showShields, setShowShields] = useState(false);
  const [copiedTpl, setCopiedTpl] = useState(false);
  const [downloadedTpl, setDownloadedTpl] = useState(false);
  const [savedClassifier, setSavedClassifier] = useState<ClassifierSavedState | null>(null);
  const [importedBadge, setImportedBadge] = useState(false);
  const [mdScrollPct, setMdScrollPct] = useState(0);
  const preRef = useRef<HTMLPreElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CLASSIFIER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ClassifierSavedState;
        if (parsed && (parsed.excluded || parsed.highRiskType || parsed.prohibited)) {
          setSavedClassifier(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const isComplete =
    answers.productMode === "made_with_ai" ||
    answers.situation === "incident" ||
    answers.situation === "sandbox" ||
    answers.classification === "excluded" ||
    answers.classification === "prohibited" ||
    answers.classification === "minimal_or_art50" ||
    step >= 5;

  const cockpitTabs = useMemo(() => ["wizard", "agencies", "vault"], []);
  const { times: tabFocusTimes, totalSeconds: totalFocusSec, isLive: focusLive } = useFocusTimer(
    "tool-notification",
    activeTab,
    cockpitTabs
  );

  const verdict = useMemo(() => computeNotificationVerdict(answers), [answers]);

  useEffect(() => {
    if (isComplete && verdict.recommendedTemplates.length > 0) {
      setActiveTemplate(verdict.recommendedTemplates[0]);
      try {
        localStorage.setItem(
          NOTIFICATION_STORAGE_KEY,
          JSON.stringify({
            badge: verdict.badge,
            headline: verdict.headline,
            deadline: verdict.deadline,
            targetAgencies: verdict.targetAgencies,
            updatedAt: new Date().toISOString(),
          })
        );
      } catch {
        // Ignore storage errors
      }
    }
  }, [isComplete, verdict]);

  // Reset MD scroll meter when switching template or mode
  useEffect(() => {
    setMdScrollPct(0);
    if (preRef.current) preRef.current.scrollTop = 0;
  }, [activeTemplate, templateMode]);

  const activeTemplateSpec = useMemo(
    () => TEMPLATE_SPECS.find((t) => t.id === activeTemplate) || TEMPLATE_SPECS[0],
    [activeTemplate]
  );

  const activeTemplateMd = useMemo(
    () => buildTemplateMarkdown(activeTemplate, templateMode, meta),
    [activeTemplate, templateMode, meta]
  );

  const mdLineCount = useMemo(() => activeTemplateMd.split("\n").length, [activeTemplateMd]);

  const visibleAgencies = useMemo(() => {
    if (!onlyMyAgencies || !isComplete || verdict.targetAgencies.length === 0) {
      return AGENCY_DIRECTORY;
    }
    return AGENCY_DIRECTORY.filter((ag) => verdict.targetAgencies.includes(ag.id));
  }, [onlyMyAgencies, isComplete, verdict.targetAgencies]);

  const handleImportClassifier = () => {
    if (!savedClassifier) return;
    const mapped = mapClassifierToNotification(savedClassifier);
    setAnswers(mapped);
    setStep(5);
    setImportedBadge(true);
    setActiveTab("wizard");
  };

  const resetAll = () => {
    setAnswers(INITIAL_NOTIFICATION_ANSWERS);
    setStep(0);
    setImportedBadge(false);
    setOnlyMyAgencies(false);
    setActiveTab("wizard");
  };

  const copySingleTemplate = async () => {
    try {
      await navigator.clipboard.writeText(activeTemplateMd);
      setCopiedTpl(true);
      window.setTimeout(() => setCopiedTpl(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const downloadSingleTemplate = () => {
    const blob = new Blob([activeTemplateMd], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = activeTemplateSpec.filename;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedTpl(true);
    window.setTimeout(() => setDownloadedTpl(false), 1800);
  };

  const handleMdScroll = (e: React.UIEvent<HTMLPreElement>) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setMdScrollPct(100);
      return;
    }
    setMdScrollPct(Math.min(100, Math.round((el.scrollTop / max) * 100)));
  };

  const getExcelSheets = (): ExcelSheetSpec[] => [
    {
      name: "Diagnostico_Notificacion",
      headers: ["Campo", "Resultado"],
      rows: [
        ["Sistema", meta.systemName || "(Sin especificar)"],
        ["Organización", meta.organization || "(Sin especificar)"],
        ["Versión", meta.version || "(Sin especificar)"],
        ["Veredicto", verdict.badge],
        ["Titular", verdict.headline],
        ["Plazo / Horizonte", verdict.deadline],
        ["Agencias aplicables", verdict.targetAgencies.join(", ") || "Ninguna (custodia interna)"],
      ],
    },
    {
      name: "Directorio_Oficial",
      headers: ["Agencia", "Estado", "Enlaces Oficiales", "Qué enviar", "Qué NO enviar"],
      rows: AGENCY_DIRECTORY.map((ag) => [
        ag.shortName,
        ag.statusTag,
        ag.links.map((l) => `${l.label}: ${l.url}`).join(" | "),
        ag.whatToSend.join(" · "),
        ag.whatNotToSend,
      ]),
    },
  ];

  const questions: {
    key: keyof NotificationAnswers;
    tag: string;
    title: string;
    hint: string;
    options: { value: string; label: string; desc: string }[];
  }[] = [
    {
      key: "productMode",
      tag: "PASO 1/5 // FILTRO RELÁMPAGO",
      title: "¿Tu producto o servicio está solo HECHO con IA, o EJECUTA IA en producción?",
      hint: "Esta distinción elimina el 80% de falsas alarmas: usar IA para programar no convierte tu web en un sistema de IA regulado.",
      options: [
        {
          value: "made_with_ai",
          label: "Solo está HECHO con herramientas de IA (sin IA funcionando dentro)",
          desc: "Ej.: código escrito con copilotos, diseño o textos generados, pero el producto final no ejecuta modelos de IA.",
        },
        {
          value: "contains_ai",
          label: "CONTIENE o ejecuta un sistema de IA en producción",
          desc: "Ej.: modelo ML propio, chatbot/LLM/RAG, API de IA integrada, scoring, biometría o agente autónomo.",
        },
      ],
    },
    {
      key: "situation",
      tag: "PASO 2/5 // SITUACIÓN Y TRÁMITE",
      title: "¿Qué necesitas hacer hoy con este sistema de IA?",
      hint: "Cada escenario activa un canal oficial distinto (Registro UE, REG ante AESIA o convocatoria Sandbox SEDIA).",
      options: [
        {
          value: "launch",
          label: "Lanzar / comercializar / poner en servicio en la UE",
          desc: "Quiero saber si debo registrar el sistema, pasar por Organismo Notificado o notificar EIDF antes de salir.",
        },
        {
          value: "substantial_mod",
          label: "He hecho una modificación sustancial o cambio de finalidad",
          desc: "He cambiado arquitectura, uso previsto o he puesto mi marca a un sistema de terceros (Art. 25 / Art. 43.4).",
        },
        {
          value: "incident",
          label: "Ha ocurrido un incidente grave en producción (Art. 73)",
          desc: "Fallo con impacto en salud, seguridad, derechos fundamentales o infraestructura crítica (plazo 2 / 10 / 15 días).",
        },
        {
          value: "sandbox",
          label: "Quiero presentar mi proyecto al Sandbox regulatorio español (SEDIA / AESIA)",
          desc: "Busco pruebas supervisadas y acompañamiento regulatorio mediante convocatoria oficial en el BOE.",
        },
      ],
    },
    {
      key: "role",
      tag: "PASO 3/5 // ROL LEGAL EFECTIVO (ARTS. 16, 25 Y 26)",
      title: "¿Cuál es tu rol real frente a este sistema de IA?",
      hint: "Ojo con el Art. 25: poner tu marca o cambiar la finalidad de una API/modelo de tercero te convierte legalmente en Proveedor.",
      options: [
        {
          value: "provider",
          label: "Proveedor original (desarrollo o comercializo bajo mi nombre/marca)",
          desc: "Asumes evaluación de conformidad, Marcado CE y Registro UE si es Alto Riesgo.",
        },
        {
          value: "reclassified_art25",
          label: "Uso IA de un tercero, pero pongo mi marca, hago fine-tuning o cambio su finalidad (Art. 25)",
          desc: "Reclasificación automática a Proveedor legal con todas sus obligaciones.",
        },
        {
          value: "deployer_public",
          label: "Desplegador del Sector Público (autoridad, organismo o servicio público)",
          desc: "En Anexo III debes registrar tu uso en el Registro UE (Art. 49.3) y notificar EIDF a AESIA.",
        },
        {
          value: "deployer_private",
          label: "Desplegador privado (uso el sistema de un proveedor externo sin modificarlo)",
          desc: "Exiges Marcado CE al proveedor; solo notificas EIDF a AESIA si operas crédito, seguros o servicio público.",
        },
      ],
    },
    {
      key: "classification",
      tag: "PASO 4/5 // CATEGORÍA DE RIESGO RIA",
      title: "¿En qué categoría encaja el sistema de IA?",
      hint: "Si tienes dudas, puedes abrir el Clasificador 01 y luego importar aquí el resultado en 1 clic.",
      options: [
        {
          value: "minimal_or_art50",
          label: "Riesgo mínimo o Transparencia Art. 50 (chatbots, copilotos generales, contenido sintético)",
          desc: "No está en Anexo III ni Anexo I.A ni prohibido.",
        },
        {
          value: "annex3_other",
          label: "Alto Riesgo — Anexo III (RRHH, educación, crédito/seguros, servicios esenciales, justicia, migración)",
          desc: "Autoevaluación interna (Anexo VI) + Marcado CE + Registro UE (Art. 49).",
        },
        {
          value: "annex3_critical_infra",
          label: "Alto Riesgo — Anexo III.2 (Infraestructuras críticas: agua, gas, energía, tráfico, infra digital)",
          desc: "Se registra a nivel nacional (AESIA) por seguridad, no en la sección pública de la UE.",
        },
        {
          value: "annex3_bio",
          label: "Alto Riesgo — Anexo III.1 (Identificación biométrica remota 1:N / categorización / emociones)",
          desc: "Organismo Notificado OBLIGATORIO (Anexo VII) mientras no haya normas armonizadas prEN + Registro UE.",
        },
        {
          value: "annex1a",
          label: "Alto Riesgo — Anexo I.A (Producto regulado: sanitario MDR/IVDR, juguete, maquinaria, ascensor, EPI)",
          desc: "Evaluación sectorial integrada con Organismo Notificado y registro sectorial.",
        },
        {
          value: "excluded",
          label: "Excluido del RIA (Art. 2: I+D pura, uso personal, reglas clásicas, open-source no comercial)",
          desc: "Fuera del ámbito del RIA mientras no haya pruebas en condiciones reales ni comercialización alto riesgo.",
        },
        {
          value: "prohibited",
          label: "Práctica prohibida (Art. 5: social scoring, manipulación subliminal, biometría masiva prohibida)",
          desc: "Vetado en la UE desde febrero de 2025.",
        },
      ],
    },
    {
      key: "friaSector",
      tag: "PASO 5/5 // EIDF / FRIA ANTE AESIA (ART. 27)",
      title: "¿El despliegue afecta a sector público, servicios públicos, scoring crediticio o seguros de vida/salud?",
      hint: "En esos casos la Evaluación de Impacto en Derechos Fundamentales (EIDF/FRIA) es obligatoria y se notifica a AESIA antes de usar el sistema.",
      options: [
        {
          value: "yes",
          label: "Sí — Sector público, concesionario de servicio público, crédito o seguros de vida/salud",
          desc: "Activa notificación obligatoria de EIDF / FRIA ante AESIA vía REG.",
        },
        {
          value: "no",
          label: "No — Empresa privada fuera de crédito, seguros y prestación de servicios públicos",
          desc: "No exige notificación de EIDF ante AESIA (sí recomendable como buena práctica interna).",
        },
      ],
    },
  ];

  const currentQ = questions[step];
  const progressPct = isComplete ? 100 : Math.round((step / questions.length) * 100);

  return (
    <div className="border border-neutral-800 bg-void-800/95">
      {/* Compact Tactical Command Header (Zero Long Scroll — 3 Cockpit Tabs) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 bg-void-900/90 px-2 pt-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("wizard")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
              activeTab === "wizard"
                ? "border-crimson-600 text-white bg-void-800 font-bold"
                : "border-transparent text-neutral-500 hover:text-white"
            }`}
          >
            {activeTab === "wizard" && (
              <span className={`w-1.5 h-1.5 ${focusLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
            )}
            <Crosshair className="w-3.5 h-3.5 text-crimson-500" />
            <span>01 // {isComplete ? "Veredicto" : "Diagnóstico"}</span>
            <span className="text-[10px] tabular-nums text-neutral-500 ml-0.5">
              {formatFocusTime(tabFocusTimes.wizard || 0)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("agencies")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
              activeTab === "agencies"
                ? "border-crimson-600 text-white bg-void-800 font-bold"
                : "border-transparent text-neutral-500 hover:text-white"
            }`}
          >
            {activeTab === "agencies" && (
              <span className={`w-1.5 h-1.5 ${focusLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
            )}
            <Building2 className="w-3.5 h-3.5 text-crimson-500" />
            <span>02 // Agencias ({AGENCY_DIRECTORY.length})</span>
            {isComplete && verdict.targetAgencies.length > 0 && (
              <span className="px-1.5 py-0.2 bg-crimson-600 text-void-900 font-bold text-[9px]">
                {verdict.targetAgencies.length}
              </span>
            )}
            <span className="text-[10px] tabular-nums text-neutral-500 ml-0.5">
              {formatFocusTime(tabFocusTimes.agencies || 0)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("vault")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
              activeTab === "vault"
                ? "border-crimson-600 text-white bg-void-800 font-bold"
                : "border-transparent text-neutral-500 hover:text-white"
            }`}
          >
            {activeTab === "vault" && (
              <span className={`w-1.5 h-1.5 ${focusLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
            )}
            <FileText className="w-3.5 h-3.5 text-crimson-500" />
            <span>03 // Plantillas .MD ({TEMPLATE_SPECS.length})</span>
            <span className="text-[10px] tabular-nums text-neutral-500 ml-0.5">
              {formatFocusTime(tabFocusTimes.vault || 0)}
            </span>
          </button>
        </div>

        {/* Right Compact Controls: Shield Toggle + Classifier Import + Reset */}
        <div className="flex flex-wrap items-center gap-1.5 pb-1.5 pr-1">
          <button
            type="button"
            onClick={() => setShowShields((s) => !s)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono uppercase border transition-colors cursor-pointer ${
              showShields
                ? "border-crimson-600 bg-crimson-600/20 text-white font-bold"
                : "border-neutral-800 bg-void-800 text-neutral-400 hover:border-crimson-600/60 hover:text-white"
            }`}
            title="Reglas críticas Anti-Error y Anti-Phishing AESIA"
          >
            <ShieldAlert className="w-3 h-3 text-crimson-500" /> Escudos
          </button>

          {savedClassifier && !importedBadge && (
            <button
              type="button"
              onClick={handleImportClassifier}
              className="inline-flex items-center gap-1 border border-crimson-600/60 bg-crimson-600/15 hover:bg-crimson-600 px-2.5 py-1 text-[10px] font-mono uppercase font-bold text-crimson-300 hover:text-white transition-colors cursor-pointer"
            >
              <Upload className="w-3 h-3" /> Importar 01
            </button>
          )}

          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 border border-neutral-800 bg-void-800 hover:border-crimson-600 px-2.5 py-1 text-[10px] font-mono uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>

          <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-mono text-green-400 pl-1">
            <Lock className="w-3 h-3" /> {formatFocusTime(totalFocusSec)}
          </span>
        </div>
      </div>

      {/* Collapsible Compact Anti-Error & Anti-Phishing Strip (Doesn't bloat scroll) */}
      {showShields && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 border-b border-neutral-800 bg-void-900/70 animate-fade-in-up">
          <div className="border border-crimson-600/40 bg-crimson-950/20 p-3 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-crimson-500 shrink-0 mt-0.5" />
            <p className="text-xs text-neutral-300 leading-relaxed">
              <strong className="text-crimson-400 font-mono uppercase text-[10px] block">
                Anti-Error // NO envíes esto por defecto
              </strong>
              Los <strong>12 checklists Excel</strong> y la <strong>Documentación Técnica (Anexo IV)</strong> NO se
              envían a AESIA de oficio: se custodian internamente <strong>10 años</strong>.
            </p>
          </div>
          <div className="border border-green-700/40 bg-green-950/15 p-3 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
            <p className="text-xs text-neutral-300 leading-relaxed">
              <strong className="text-green-400 font-mono uppercase text-[10px] block">
                Anti-Phishing // Trámites oficiales gratuitos
              </strong>
              Solo en dominios verificados <code className="text-green-300">.gob.es</code> /{" "}
              <code className="text-green-300">.europa.eu</code> con <strong>Certificado Digital o Cl@ve</strong>.
            </p>
          </div>
        </div>
      )}

      {/* COCKPIT BODY */}
      <div className="p-4 sm:p-5 animate-fade-in-up" key={activeTab}>
        {/* ==================== TAB 1: WIZARD / VERDICT ==================== */}
        {activeTab === "wizard" && (
          <div className="space-y-5">
            {!isComplete ? (
              <div className="space-y-5">
                {/* Progress + MicroViz Header */}
                <div className="flex items-center justify-between gap-4 border border-neutral-800 bg-void-900 p-3.5">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                      <span className="text-crimson-500 font-bold">{currentQ.tag}</span>
                      <span className="text-neutral-500 tabular-nums">{progressPct}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-void-800 overflow-hidden">
                      <div
                        className="h-full bg-crimson-600 transition-all duration-300"
                        style={{ width: `${Math.max(12, progressPct)}%` }}
                      />
                    </div>
                  </div>
                  <FenixMicroViz variant="ce-seal" active />
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-display font-bold text-lg sm:text-xl text-white tracking-tight">
                    {currentQ.title}
                  </h2>
                  <p className="text-xs text-neutral-400">{currentQ.hint}</p>
                </div>

                {/* Options with Fenix Reticle + Spotlight + Scan Line */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQ.options.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      data-spotlight-dock
                      onClick={() => {
                        const next = { ...answers, [currentQ.key]: opt.value };
                        setAnswers(next);
                        setStep((s) => s + 1);
                      }}
                      className="fenix-reticle fenix-spotlight relative overflow-hidden text-left border border-neutral-800 bg-void-900 hover:border-crimson-600 hover:bg-void-700/70 p-4 transition-all group cursor-pointer flex items-start justify-between gap-3"
                    >
                      <span className="fenix-scan-line pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-crimson-600/15 to-transparent opacity-0" />
                      <div className="space-y-1 relative z-10">
                        <p className="text-xs sm:text-sm font-bold text-white group-hover:text-crimson-400 transition-colors">
                          {opt.label}
                        </p>
                        <p className="text-[11px] text-neutral-400 leading-relaxed">{opt.desc}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-neutral-600 group-hover:text-crimson-500 shrink-0 mt-0.5 relative z-10 transition-colors" />
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => Math.max(0, s - 1))}
                      className="uppercase text-neutral-400 hover:text-white cursor-pointer"
                    >
                      ← Paso anterior
                    </button>
                  ) : (
                    <span className="text-neutral-500">
                      Tip: también puedes explorar directamente{" "}
                      <button
                        type="button"
                        onClick={() => setActiveTab("agencies")}
                        className="text-crimson-400 hover:text-white underline cursor-pointer"
                      >
                        Agencias
                      </button>{" "}
                      o{" "}
                      <button
                        type="button"
                        onClick={() => setActiveTab("vault")}
                        className="text-crimson-400 hover:text-white underline cursor-pointer"
                      >
                        Plantillas .MD
                      </button>
                      .
                    </span>
                  )}
                  <span className="text-neutral-600 uppercase">NO envíes Anexo IV de oficio (custodia 10a)</span>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Verdict Hero with Rotating Crimson Border Beam */}
                <div className="fenix-border-beam">
                  <div className="bg-void-900 p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-2 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="inline-block px-2.5 py-0.5 text-[10px] font-mono uppercase font-bold tracking-widest text-void-900"
                            style={{ backgroundColor: verdict.color }}
                          >
                            {verdict.badge}
                          </span>
                          {importedBadge && (
                            <span className="text-[10px] font-mono uppercase text-crimson-400 inline-flex items-center gap-1">
                              <Sparkles className="w-3 h-3" /> Importado de Clasificador 01
                            </span>
                          )}
                        </div>
                        <h2 className="font-display font-bold text-lg sm:text-xl text-white leading-snug">
                          {verdict.headline}
                        </h2>
                        <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">{verdict.summary}</p>
                      </div>

                      <div className="border border-neutral-800 bg-void-800 px-3.5 py-2.5 text-right shrink-0">
                        <span className="block text-[9px] font-mono uppercase text-neutral-500">
                          Plazo / Horizonte Legal
                        </span>
                        <span className="text-xs font-mono font-bold text-white">{verdict.deadline}</span>
                      </div>
                    </div>

                    {/* Dual Columns: Ex ante Send vs Keep Internal */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="border border-neutral-800 bg-void-800/80 p-3.5 space-y-2">
                        <p className="text-[10px] font-mono uppercase font-bold text-crimson-400 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5" /> 1. Qué SÍ enviar / tramitar (Ex ante)
                        </p>
                        <ul className="space-y-1.5 text-xs text-neutral-200 leading-relaxed">
                          {verdict.sendList.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-crimson-500 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="border border-neutral-800 bg-void-800/80 p-3.5 space-y-2">
                        <p className="text-[10px] font-mono uppercase font-bold text-green-400 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" /> 2. Custodia interna (NO enviar de oficio)
                        </p>
                        <ul className="space-y-1.5 text-xs text-neutral-300 leading-relaxed">
                          {verdict.keepInternalList.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <ShieldCheck className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Semáforo Ex Post */}
                    <div className="border border-amber-500/35 bg-amber-950/15 p-3.5 space-y-1.5">
                      <p className="text-[10px] font-mono uppercase font-bold text-amber-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" /> Semáforo Ex Post // Disparadores futuros en producción
                      </p>
                      <ul className="space-y-1 text-xs text-neutral-300">
                        {verdict.exPostTriggers.map((tr, i) => (
                          <li key={i}>• {tr}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Quick Jump Actions to Tabs 02 & 03 (Zero scroll!) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (verdict.targetAgencies.length > 0) setOnlyMyAgencies(true);
                            setActiveTab("agencies");
                          }}
                          className="inline-flex items-center gap-1.5 border border-crimson-600 bg-crimson-600/15 hover:bg-crimson-600 px-3 py-1.5 text-[11px] font-mono uppercase font-bold text-white transition-colors cursor-pointer"
                        >
                          <Building2 className="w-3.5 h-3.5" />
                          Ver enlaces oficiales ({verdict.targetAgencies.length || AGENCY_DIRECTORY.length})
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab("vault")}
                          className="inline-flex items-center gap-1.5 border border-neutral-700 bg-void-800 hover:border-crimson-500 px-3 py-1.5 text-[11px] font-mono uppercase font-bold text-neutral-200 hover:text-white transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-crimson-500" />
                          Abrir 5 plantillas .MD
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 border border-neutral-700 bg-void-800 hover:border-crimson-600 px-3 py-1.5 text-[11px] font-mono uppercase font-bold text-neutral-300 hover:text-white transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-crimson-500" /> Imprimir / PDF
                      </button>
                    </div>
                  </div>
                </div>

                {/* Master Deliverable Helper */}
                <ToolDeliverableHelper
                  title="Dossier Completo de Notificación + Plantillas Aplicables"
                  getMarkdown={() => buildFullDossierMarkdown(answers, verdict, meta, templateMode)}
                  filename="dossier-notificacion-ria-aesia.md"
                  getExcelSheets={getExcelSheets}
                  excelFilename="resumen-notificacion-agencias-ria.xlsx"
                  gitPath="docs/compliance/dossier-notificacion-ria-aesia.md"
                  gitHint="Guarda este dossier junto al Anexo IV en tu repo para dejar trazabilidad de por qué notificas (o no) y qué canales oficiales corresponden."
                  jiraHint="Crea un ticket por cada acción de envío (Registro UE, EIDF o Sandbox) y adjunta las plantillas de Documentación Técnica y Supervisión Humana."
                  notionHint="Pega el Markdown en tu wiki legal/dirección con los enlaces verificados a AESIA, REG y EU AI Office listos para auditoría."
                />
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: OFFICIAL AGENCIES ==================== */}
        {activeTab === "agencies" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-crimson-500">
                  DIRECTORIO VERIFICADO // .GOB.ES &amp; .EUROPA.EU
                </span>
                <h2 className="font-display font-bold text-base sm:text-lg text-white uppercase tracking-tight">
                  ¿Qué se envía a cada agencia y por dónde?
                </h2>
              </div>

              {isComplete && verdict.targetAgencies.length > 0 && (
                <div className="inline-flex border border-neutral-700 bg-void-900 p-0.5">
                  <button
                    type="button"
                    onClick={() => setOnlyMyAgencies(false)}
                    className={`px-2.5 py-1 text-[10px] font-mono uppercase font-bold cursor-pointer ${
                      !onlyMyAgencies ? "bg-crimson-600 text-white" : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    Todas ({AGENCY_DIRECTORY.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyMyAgencies(true)}
                    className={`px-2.5 py-1 text-[10px] font-mono uppercase font-bold cursor-pointer ${
                      onlyMyAgencies ? "bg-crimson-600 text-white" : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    Mi caso ({verdict.targetAgencies.length})
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {visibleAgencies.map((ag) => {
                const isHighlighted = isComplete && verdict.targetAgencies.includes(ag.id);
                const statusCls =
                  ag.statusTone === "green"
                    ? "border-green-600/50 bg-green-950/30 text-green-400"
                    : ag.statusTone === "amber"
                      ? "border-amber-500/50 bg-amber-950/30 text-amber-300"
                      : "border-crimson-600/50 bg-crimson-950/30 text-crimson-400";

                return (
                  <div
                    key={ag.id}
                    data-active={isHighlighted ? "true" : "false"}
                    data-spotlight-dock
                    className={`fenix-reticle fenix-spotlight fenix-border-beam-hover relative overflow-hidden group ${
                      isHighlighted ? "shadow-[0_0_20px_rgba(220,38,38,0.2)]" : ""
                    }`}
                  >
                    <div className="bg-void-900 border border-neutral-800 p-4 space-y-3 h-full flex flex-col justify-between relative z-10">
                      <span className="fenix-scan-line pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-crimson-600/15 to-transparent opacity-0" />
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <span className="text-[9px] font-mono uppercase text-neutral-400 block">
                              {ag.scopeTag}
                            </span>
                            <h3 className="font-display font-bold text-sm sm:text-base text-white uppercase mt-0.5">
                              {ag.shortName}
                            </h3>
                            <p className="text-[11px] text-neutral-400">{ag.fullName}</p>
                          </div>
                          <span className={`px-2 py-0.5 text-[9px] font-mono uppercase border font-bold ${statusCls}`}>
                            {ag.statusTag}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {ag.links.map((l) => (
                            <a
                              key={l.url}
                              href={l.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 border border-neutral-700 bg-void-800 hover:border-crimson-500 px-2.5 py-1 text-[10px] font-mono text-white transition-colors"
                            >
                              <ExternalLink className="w-3 h-3 text-crimson-500" />
                              <span>{l.label}</span>
                            </a>
                          ))}
                          {ag.contactEmail && (
                            <a
                              href={`mailto:${ag.contactEmail}`}
                              className="inline-flex items-center gap-1.5 border border-neutral-800 bg-void-800 hover:border-crimson-500 px-2.5 py-1 text-[10px] font-mono text-neutral-300 hover:text-white transition-colors"
                            >
                              {ag.contactEmail}
                            </a>
                          )}
                        </div>

                        <p className="text-[10px] font-mono text-green-400/90">✓ {ag.authRequired}</p>

                        <ul className="space-y-1 text-xs text-neutral-300 leading-relaxed">
                          {ag.whatToSend.map((item, idx) => (
                            <li key={idx}>• {item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="border-t border-neutral-800 pt-2 text-[11px] text-amber-300/90">
                        <strong>Aviso:</strong> {ag.whatNotToSend}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: MD TEMPLATES VAULT (SPLIT COCKPIT) ==================== */}
        {activeTab === "vault" && (
          <div className="space-y-4">
            {/* Compact Top Controls: Live Placeholder Injector + Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 bg-void-900 border border-neutral-800 p-3 items-end">
              <label className="space-y-1">
                <span className="block text-[9px] font-mono uppercase text-neutral-500">Nombre del sistema</span>
                <input
                  type="text"
                  value={meta.systemName}
                  onChange={(e) => setMeta({ ...meta, systemName: e.target.value })}
                  placeholder="TalentPulse AI"
                  className="w-full bg-void-800 border border-neutral-700 focus:border-crimson-500 px-2.5 py-1.5 text-xs text-white font-mono outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[9px] font-mono uppercase text-neutral-500">Empresa / Proveedor</span>
                <input
                  type="text"
                  value={meta.organization}
                  onChange={(e) => setMeta({ ...meta, organization: e.target.value })}
                  placeholder="Mi Empresa S.L."
                  className="w-full bg-void-800 border border-neutral-700 focus:border-crimson-500 px-2.5 py-1.5 text-xs text-white font-mono outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[9px] font-mono uppercase text-neutral-500">Versión</span>
                <input
                  type="text"
                  value={meta.version}
                  onChange={(e) => setMeta({ ...meta, version: e.target.value })}
                  placeholder="v2.1.0"
                  className="w-full bg-void-800 border border-neutral-700 focus:border-crimson-500 px-2.5 py-1.5 text-xs text-white font-mono outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[9px] font-mono uppercase text-neutral-500">Contacto</span>
                <input
                  type="text"
                  value={meta.contact}
                  onChange={(e) => setMeta({ ...meta, contact: e.target.value })}
                  placeholder="compliance@empresa.com"
                  className="w-full bg-void-800 border border-neutral-700 focus:border-crimson-500 px-2.5 py-1.5 text-xs text-white font-mono outline-none"
                />
              </label>
              <div className="inline-flex border border-neutral-700 bg-void-800 p-0.5 w-full">
                <button
                  type="button"
                  onClick={() => setTemplateMode("example")}
                  className={`flex-1 py-1.5 text-[10px] font-mono uppercase font-bold transition-colors cursor-pointer ${
                    templateMode === "example"
                      ? "bg-crimson-600 text-white"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Ejemplo
                </button>
                <button
                  type="button"
                  onClick={() => setTemplateMode("clean")}
                  className={`flex-1 py-1.5 text-[10px] font-mono uppercase font-bold transition-colors cursor-pointer ${
                    templateMode === "clean"
                      ? "bg-crimson-600 text-white"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Plantilla
                </button>
              </div>
            </div>

            {/* Split Cockpit: Left 5 Template Selector Cards + Right Crimson-Scrolled MD Console */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-4 space-y-2">
                {TEMPLATE_SPECS.map((tpl) => {
                  const isSel = tpl.id === activeTemplate;
                  const isRec = isComplete && verdict.recommendedTemplates.includes(tpl.id);
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      data-active={isSel ? "true" : "false"}
                      onClick={() => setActiveTemplate(tpl.id)}
                      className={`fenix-reticle w-full text-left border p-3 transition-all cursor-pointer space-y-1 ${
                        isSel
                          ? "border-crimson-600 bg-void-700/90 shadow-[0_0_16px_rgba(220,38,38,0.2)]"
                          : "border-neutral-800 bg-void-900 hover:border-crimson-600/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-white uppercase">
                          {tpl.shortTitle}
                        </span>
                        {isRec && (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 bg-crimson-600/20 border border-crimson-600/50 text-crimson-300">
                            Tu caso
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] font-mono text-crimson-400">{tpl.sendOrKeep}</p>
                      <p className="text-[11px] text-neutral-400 leading-snug">{tpl.whenToUse}</p>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-8 border border-neutral-800 bg-void-900 flex flex-col">
                {/* Preview Console Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-neutral-800 bg-void-800/80">
                  <div className="min-w-0">
                    <span className="text-xs font-mono font-bold text-white block truncate">
                      {activeTemplateSpec.title}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-500">
                      {activeTemplateSpec.filename} · {mdLineCount} líneas · lectura {mdScrollPct}%
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={copySingleTemplate}
                      className="inline-flex items-center gap-1 border border-neutral-700 bg-void-900 hover:border-crimson-500 px-2.5 py-1 text-[10px] font-mono uppercase font-bold text-neutral-200 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedTpl ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                      {copiedTpl ? "Copiado" : "Copiar .MD"}
                    </button>
                    <button
                      type="button"
                      onClick={downloadSingleTemplate}
                      className="inline-flex items-center gap-1 border border-crimson-600 bg-crimson-600 hover:bg-crimson-500 px-2.5 py-1 text-[10px] font-mono uppercase font-bold text-white transition-colors cursor-pointer"
                    >
                      {downloadedTpl ? <Check className="w-3 h-3" /> : <Download className="w-3 h-3" />}
                      {downloadedTpl ? "Descargado" : "Descargar .MD"}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1 border border-neutral-700 bg-void-900 hover:border-crimson-500 px-2.5 py-1 text-[10px] font-mono uppercase text-neutral-300 hover:text-white transition-colors cursor-pointer"
                      title="Imprimir o guardar PDF"
                    >
                      <Printer className="w-3 h-3 text-crimson-500" /> PDF
                    </button>
                  </div>
                </div>

                {/* Live Crimson Scroll-Progress Bar */}
                <div className="h-0.5 w-full bg-void-800">
                  <div
                    className="h-full bg-crimson-600 transition-all duration-150"
                    style={{ width: `${Math.max(4, mdScrollPct)}%` }}
                  />
                </div>

                {/* Custom Fenix-Scrolled Markdown Preview */}
                <pre
                  ref={preRef}
                  onScroll={handleMdScroll}
                  className="fenix-scroll p-4 text-xs font-mono text-neutral-200 overflow-auto whitespace-pre-wrap leading-relaxed h-[430px]"
                >
                  {activeTemplateMd}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
