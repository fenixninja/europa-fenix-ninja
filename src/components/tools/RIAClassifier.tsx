import React, { useEffect, useMemo, useState } from "react";
import { ShieldAlert, CheckCircle2, RotateCcw, Download, AlertTriangle, ArrowRight } from "lucide-react";
import { formatFocusTime, useFocusTimer } from "../../lib/useFocusTimer";
import ComplianceRadar from "../ComplianceRadar";
import FenixMicroViz from "../FenixMicroViz";
import ToolDeliverableHelper from "../ToolDeliverableHelper";
import type { ExcelSheetSpec } from "../../lib/excelExport";

interface Answers {
  excluded: "no" | "yes" | null;
  baseRole: "provider" | "deployer" | "distributor" | null;
  reclassified: "no" | "yes" | null;
  prohibited: "no" | "yes" | null;
  highRiskType: "none" | "annex3_bio" | "annex3_other" | "annex1a" | null;
  art50OrLLM: "no" | "yes" | null;
  needsFria: "no" | "yes" | null;
}

const INITIAL: Answers = {
  excluded: null,
  baseRole: null,
  reclassified: null,
  prohibited: null,
  highRiskType: null,
  art50OrLLM: null,
  needsFria: null,
};

export default function RIAClassifier() {
  const [a, setA] = useState<Answers>(INITIAL);
  const [step, setStep] = useState(0);

  const isComplete =
    a.excluded === "yes" ||
    a.prohibited === "yes" ||
    step >= 7;

  useEffect(() => {
    if (!isComplete) return;
    try {
      localStorage.setItem(
        "fenix_ria_classifier_v1",
        JSON.stringify({ ...a, savedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage errors
    }
  }, [isComplete, a]);

  const stepBucket = isComplete ? "result" : `step-${step + 1}`;
  const stepBuckets = useMemo(() => ["step-1", "step-2", "step-3", "step-4", "step-5", "step-6", "step-7", "result"], []);
  const { times: stepFocusTimes, totalSeconds: totalFocusSec, isLive: focusLive } = useFocusTimer(
    "tool-classifier",
    stepBucket,
    stepBuckets
  );

  const effectiveRole =
    a.baseRole === "provider" || a.reclassified === "yes"
      ? "Proveedor (Art. 16)"
      : a.baseRole === "deployer"
        ? "Responsable del despliegue (Art. 26)"
        : "Distribuidor / Importador";

  const getSummary = () => {
    if (a.excluded === "yes") {
      return {
        level: "EXCLUIDO DEL ÁMBITO DEL RIA (Art. 2)",
        color: "#22C55E",
        deadline: "No aplica (salvo cambio de uso)",
        conformity: "Exento mientras mantenga condiciones de exclusión",
        fria: "No requerida",
        actions: [
          "Documentar internamente por qué el sistema entra en exclusión del Art. 2.",
          "Atención: las pruebas en condiciones reales SÍ están reguladas aunque sea I+D.",
          "Si el software open-source se comercializa como alto riesgo, GPAI o fin prohibido, pierde la exclusión.",
        ],
      };
    }
    if (a.prohibited === "yes") {
      return {
        level: "PRÁCTICA PROHIBIDA (Art. 5)",
        color: "#EF4444",
        deadline: "EN VIGOR DESDE FEBRERO 2025",
        conformity: "NO COMERCIALIZABLE ni desplegable en la UE",
        fria: "No subsanable con EIDF",
        actions: [
          "Detener inmediatamente el despliegue o rediseñar la finalidad del sistema.",
          "Verificar con asesoría legal si aplica alguna excepción tasada (fuerzas del orden bajo autorización judicial).",
          "Revisar Guía 01 y Guía 02 sobre límites de manipulación, scoring social y biometría.",
        ],
      };
    }
    if (a.highRiskType === "annex3_bio") {
      return {
        level: "ALTO RIESGO — ANEXO III.1 (Biometría 1:N)",
        color: "#DC2626",
        deadline: "Diciembre 2027",
        conformity: "Organismo Notificado OBLIGATORIO (Anexo VII) mientras no existan normas armonizadas prEN aplicadas al 100%",
        fria: a.needsFria === "yes" ? "OBLIGATORIA antes del despliegue (notificar a AESIA)" : "Recomendable por impacto en derechos fundamentales",
        actions: [
          "Completar los 12 checklists de requisitos (especialmente Gestión de Riesgos, Datos, Supervisión Humana y Logs).",
          "Implementar doble verificación humana obligatoria (Art. 14.5) y logs biométricos reforzados (≥ 6 meses).",
          "Planificar auditoría con Organismo Notificado (Anexo VII) y registro UE (Art. 49).",
        ],
      };
    }
    if (a.highRiskType === "annex3_other") {
      return {
        level: "ALTO RIESGO — ANEXO III (Puntos 2–8)",
        color: "#DC2626",
        deadline: "Diciembre 2027 (Ago. 2030 si es sistema público heredado)",
        conformity: "Control interno / Autoevaluación (Anexo VI) + Declaración UE (10 años) + Marcado CE + Registro UE",
        fria: a.needsFria === "yes" ? "OBLIGATORIA antes del despliegue (notificar a AESIA)" : "No obligatoria salvo prestación de servicio público / crédito / seguros",
        actions: [
          "Ejecutar los 12 Checklists oficiales (empezando por Art. 9 Riesgos, Art. 10 Datos y Art. 17 Calidad).",
          "Preparar Documentación Técnica Anexo IV (conservar 10 años) e Instrucciones de Uso Art. 13.",
          "Establecer Vigilancia Poscomercialización (Art. 72) y canal de notificación de incidentes graves (2/10/15 días).",
        ],
      };
    }
    if (a.highRiskType === "annex1a") {
      return {
        level: "ALTO RIESGO — ANEXO I.A (Producto con legislación armonizada)",
        color: "#DC2626",
        deadline: "Agosto 2028",
        conformity: "Evaluación de conformidad sectorial integrada (ej. MDR productos sanitarios, maquinaria, automoción)",
        fria: a.needsFria === "yes" ? "Evaluar encaje sectorial / servicio público" : "No requerida con carácter general",
        actions: [
          "Integrar los 12 requisitos del RIA dentro del Sistema de Gestión de Calidad sectorial existente.",
          "Revisar el Caso 04 (Bomba de insulina inteligente) en el Simulador de Matriz Art. 9.",
          "Conservar documentación técnica y declaración UE durante 10 años.",
        ],
      };
    }
    if (a.art50OrLLM === "yes") {
      return {
        level: "RIESGO DE TRANSPARENCIA (Art. 50) / IA GENERATIVA",
        color: "#F59E0B",
        deadline: "Agosto / Diciembre 2026",
        conformity: "Obligaciones directas de transparencia (sin marcado CE salvo que pase a Alto Riesgo)",
        fria: "No obligatoria",
        actions: [
          "Informar claramente al usuario de que interactúa con una IA (chatbots/agentes).",
          "Aplicar marcado legible por máquina y trazabilidad de contenido sintético / deepfakes.",
          "Atención al Punto Ciego: los checklists oficiales NO cubren prompt injection, RAG poisoning ni cambios silenciosos en APIs LLM de terceros.",
        ],
      };
    }
    return {
      level: "RIESGO MÍNIMO / LIBRE",
      color: "#22C55E",
      deadline: "Sin obligaciones obligatorias de alto riesgo",
      conformity: "Códigos de conducta voluntarios y alfabetización en IA (Art. 4)",
      fria: "No requerida",
      actions: [
        "Garantizar alfabetización básica en IA (Art. 4) del personal que opera el sistema.",
        "Vigilar si una futura actualización o cambio de finalidad reclasifica el sistema hacia Alto Riesgo.",
        "Documentar buenas prácticas de seguridad y privacidad RGPD.",
      ],
    };
  };

  const summary = getSummary();

  const buildMarkdown = () =>
    [
      `# Diagnóstico Preliminar EU AI Act (europa.fenix.ninja)`,
      ``,
      `- **Clasificación:** ${summary.level}`,
      `- **Rol legal efectivo:** ${effectiveRole}`,
      a.reclassified === "yes" ? `- **ALERTA:** Reclasificación automática a Proveedor (Art. 25) por marca, modificación sustancial o cambio de finalidad.` : "",
      `- **Plazo objetivo:** ${summary.deadline}`,
      `- **Evaluación de conformidad:** ${summary.conformity}`,
      `- **EIDF / FRIA:** ${summary.fria}`,
      ``,
      `## Próximos pasos recomendados`,
      ...summary.actions.map((act) => `- ${act}`),
      ``,
      `---`,
      `*Generado localmente en tu navegador (0 datos enviados a servidores) — europa.fenix.ninja*`,
    ]
      .filter(Boolean)
      .join("\n");

  const exportMarkdown = () => {
    const md = buildMarkdown();
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "diagnostico-eu-ai-act.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setA(INITIAL);
    setStep(0);
  };

  const questions = [
    {
      title: "1. ¿Tu sistema entra en una exclusión del Art. 2 del RIA?",
      help: "Están excluidos: I+D científica pura (OJO: las pruebas en condiciones reales SÍ están reguladas), defensa/seguridad nacional, uso personal no profesional, algoritmos clásicos basados solo en reglas fijas sin inferencia ML, y open-source que NO se comercialice como alto riesgo/GPAI/prohibido.",
      options: [
        { label: "No, es un sistema de IA en uso profesional/comercial en la UE", onClick: () => { setA({ ...a, excluded: "no" }); setStep(1); } },
        { label: "Sí, entra claramente en una exclusión del Art. 2", onClick: () => { setA({ ...a, excluded: "yes" }); setStep(7); } },
      ],
    },
    {
      title: "2. ¿Cuál es tu rol inicial en la cadena de valor?",
      help: "El Proveedor desarrolla o encarga el sistema para introducirlo en el mercado bajo su marca. El Responsable del despliegue (Deployer) utiliza un sistema de IA bajo su autoridad en una actividad profesional.",
      options: [
        { label: "Proveedor (lo desarrollo o comercializo bajo mi marca)", onClick: () => { setA({ ...a, baseRole: "provider", reclassified: "no" }); setStep(3); } },
        { label: "Responsable del despliegue / Deployer (uso un sistema de terceros)", onClick: () => { setA({ ...a, baseRole: "deployer" }); setStep(2); } },
        { label: "Distribuidor o Importador", onClick: () => { setA({ ...a, baseRole: "distributor" }); setStep(2); } },
      ],
    },
    {
      title: "3. Trampa de reclasificación (Art. 25): ¿modificas o rebrandeas el sistema?",
      help: "Si pones tu nombre/marca, realizas una modificación sustancial o cambias la finalidad prevista de un sistema (incluso GPAI o bajo riesgo) hacia un uso de alto riesgo, te conviertes legalmente en Proveedor con todas sus obligaciones.",
      options: [
        { label: "No, lo uso estrictamente según las instrucciones del proveedor original", onClick: () => { setA({ ...a, reclassified: "no" }); setStep(3); } },
        { label: "Sí: pongo mi marca, hago fine-tuning/modificación sustancial o cambio su finalidad", onClick: () => { setA({ ...a, reclassified: "yes" }); setStep(3); } },
      ],
    },
    {
      title: "4. ¿Incluye alguna práctica prohibida del Art. 5?",
      help: "Manipulación subliminal/engañosa que cause daño, explotación de vulnerabilidades (edad/discapacidad), social scoring, predicción de delitos solo por perfilado, scraping indiscriminado de caras, reconocimiento emocional en trabajo/educación o biometría remota en tiempo real en espacios públicos.",
      options: [
        { label: "No, ninguna de estas prácticas aplica", onClick: () => { setA({ ...a, prohibited: "no" }); setStep(4); } },
        { label: "Sí, o tengo dudas serias de que encaje en alguna", onClick: () => { setA({ ...a, prohibited: "yes" }); setStep(7); } },
      ],
    },
    {
      title: "5. ¿Encaja en alguna categoría de Alto Riesgo?",
      help: "Recuerda: la verificación biométrica 1:1 (autenticación/acceso) está EXCLUIDA de alto riesgo; la identificación remota 1:N SÍ es alto riesgo (Anexo III.1).",
      options: [
        { label: "Anexo III.1 — Identificación biométrica remota (1:N) o categorización sensible", onClick: () => { setA({ ...a, highRiskType: "annex3_bio" }); setStep(5); } },
        { label: "Anexo III (2–8) — Empleo/RRHH, educación, crédito/seguros, servicios públicos, infraestructuras críticas, justicia, migración, policía", onClick: () => { setA({ ...a, highRiskType: "annex3_other" }); setStep(5); } },
        { label: "Anexo I.A — Componente de seguridad en producto regulado (sanitario MDR, maquinaria, automoción, juguetes)", onClick: () => { setA({ ...a, highRiskType: "annex1a" }); setStep(5); } },
        { label: "Ninguno de los anteriores", onClick: () => { setA({ ...a, highRiskType: "none" }); setStep(5); } },
      ],
    },
    {
      title: "6. ¿Interactúa directamente con personas, genera contenido sintético o usa LLMs/APIs?",
      help: "Aplica el Art. 50 (chatbots, deepfakes, texto/imagen/audio/vídeo sintético) y dispara los puntos ciegos de seguridad de LLMs/RAG no cubiertos por los checklists estándar.",
      options: [
        { label: "Sí (chatbot, agente LLM, RAG, generación de contenido o API externa)", onClick: () => { setA({ ...a, art50OrLLM: "yes" }); setStep(6); } },
        { label: "No", onClick: () => { setA({ ...a, art50OrLLM: "no" }); setStep(6); } },
      ],
    },
    {
      title: "7. ¿Eres entidad pública, prestador de servicio público o entidad de crédito/seguros?",
      help: "El Art. 27 exige una Evaluación de Impacto en Derechos Fundamentales (EIDF / FRIA) previa al despliegue y notificada a AESIA para organismos públicos, servicios públicos privados, scoring crediticio y seguros de vida/salud.",
      options: [
        { label: "Sí (sector público, servicio público, crédito o seguros de vida/salud)", onClick: () => { setA({ ...a, needsFria: "yes" }); setStep(7); } },
        { label: "No", onClick: () => { setA({ ...a, needsFria: "no" }); setStep(7); } },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-neutral-500">
        <span>PROGRESO DEL DIAGNÓSTICO</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 border border-neutral-800 bg-void-900 px-2 py-0.5 text-[11px] tabular-nums whitespace-nowrap">
            <span className={`w-1.5 h-1.5 ${focusLive ? "bg-crimson-500 animate-pulse" : "bg-neutral-600"}`} />
            <span className="text-white font-bold">{formatFocusTime(stepFocusTimes[stepBucket] || 0)}</span>
            <span className="text-neutral-600">/</span>
            <span className="text-neutral-400">{formatFocusTime(totalFocusSec)}</span>
          </span>
          <span className="text-crimson-500">{isComplete ? "COMPLETADO" : `PASO ${Math.min(step + 1, 7)} / 7`}</span>
        </div>
      </div>
      <div className="h-1.5 w-full bg-neutral-900 border border-neutral-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-crimson-600 to-crimson-500 transition-all duration-300"
          style={{ width: `${isComplete ? 100 : Math.round(((step + 1) / 7) * 100)}%` }}
        />
      </div>

      {!isComplete ? (
        <div className="card-cyber p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-white uppercase tracking-tight">
              {questions[step].title}
            </h2>
            <p className="text-sm text-neutral-400 mt-2 leading-relaxed">{questions[step].help}</p>
          </div>
          <div className="space-y-3">
            {questions[step].options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={opt.onClick}
                className="w-full text-left border border-neutral-800 bg-void-900 px-5 py-4 text-sm font-medium text-neutral-200 hover:border-crimson-600 hover:bg-crimson-600/10 hover:text-white transition-all flex items-center justify-between gap-4"
              >
                <span>{opt.label}</span>
                <ArrowRight className="w-4 h-4 text-crimson-500 shrink-0" />
              </button>
            ))}
          </div>
          {step > 0 && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-neutral-500 hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reiniciar diagnóstico
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div
            className="border p-6 sm:p-8 bg-void-800"
            style={{ borderColor: `${summary.color}88` }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <span
                className="inline-flex items-center gap-2 font-display font-bold text-xs px-3 py-1.5 uppercase"
                style={{ background: `${summary.color}22`, color: summary.color, border: `1px solid ${summary.color}55` }}
              >
                {summary.color === "#22C55E" ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                RESULTADO DEL DIAGNÓSTICO
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={exportMarkdown}
                  className="inline-flex items-center gap-1.5 border border-crimson-600/60 bg-crimson-600/10 px-3.5 py-2 text-xs font-mono uppercase text-crimson-500 hover:bg-crimson-600 hover:text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Exportar .MD
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 border border-neutral-800 px-3.5 py-2 text-xs font-mono uppercase text-neutral-400 hover:border-crimson-600 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Repetir
                </button>
              </div>
            </div>

            <div className="mb-6">
              <ToolDeliverableHelper
                title="Diagnóstico RIA listo para integrar"
                getMarkdown={buildMarkdown}
                filename="diagnostico-eu-ai-act.md"
                getExcelSheets={(): ExcelSheetSpec[] => [
                  {
                    name: "Diagnóstico RIA",
                    headers: ["Campo", "Resultado"],
                    columnWidths: [28, 56],
                    rows: [
                      ["Clasificación", summary.level],
                      ["Rol legal efectivo", effectiveRole],
                      [
                        "Alerta Art. 25",
                        a.reclassified === "yes"
                          ? "SÍ — Reclasificado automáticamente a Proveedor"
                          : "No",
                      ],
                      ["Plazo objetivo", summary.deadline],
                      ["Evaluación de conformidad", summary.conformity],
                      ["EIDF / FRIA (Art. 27)", summary.fria],
                    ],
                  },
                  {
                    name: "Hoja de Ruta",
                    headers: ["Paso", "Acción recomendada"],
                    columnWidths: [10, 68],
                    rows: summary.actions.map((act, idx) => [idx + 1, act]),
                  },
                ]}
                gitPath="docs/compliance/diagnostico-ria.md"
                gitHint="Guarda este veredicto en tu repo como portada del expediente técnico (Anexo IV) y revísalo en cada PR que cambie la finalidad o arquitectura del modelo."
                jiraHint="Crea una épica 'EU AI Act — Conformidad' y pega los pasos recomendados como subtareas asignadas a Legal, Producto e Ingeniería."
                notionHint="Pega el Markdown en la página maestra del producto en Notion o Confluence para alinear a Dirección, DPO y equipo técnico antes de firmar contratos."
              />
            </div>

            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white uppercase tracking-tight">
                {summary.level}
              </h2>
              <FenixMicroViz variant="pyramid" className="hidden sm:block" />
            </div>

            {a.reclassified === "yes" && (
              <div className="mb-6 border border-crimson-500/60 bg-crimson-600/15 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-crimson-500 shrink-0 mt-0.5" />
                <div className="text-xs text-neutral-200 leading-relaxed">
                  <strong className="text-crimson-400 font-mono uppercase">ALERTA DE RECLASIFICACIÓN (Art. 25):</strong> Aunque empezaste
                  como desplegador/distribuidor, al poner tu marca, hacer una modificación sustancial o cambiar la
                  finalidad prevista pasas a asumir <strong className="text-white">todas las obligaciones legales de Proveedor (Art. 16)</strong>.
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-void-900 border border-neutral-800 p-4">
                <div className="text-[11px] font-mono text-crimson-500 uppercase mb-1">Rol legal efectivo</div>
                <div className="text-sm font-semibold text-white">{effectiveRole}</div>
              </div>
              <div className="bg-void-900 border border-neutral-800 p-4">
                <div className="text-[11px] font-mono text-crimson-500 uppercase mb-1">Plazo de aplicación</div>
                <div className="text-sm font-semibold text-white">{summary.deadline}</div>
              </div>
              <div className="bg-void-900 border border-neutral-800 p-4">
                <div className="text-[11px] font-mono text-neutral-400 uppercase mb-1">Evaluación de conformidad</div>
                <div className="text-sm text-neutral-200">{summary.conformity}</div>
              </div>
              <div className="bg-void-900 border border-neutral-800 p-4">
                <div className="text-[11px] font-mono text-neutral-400 uppercase mb-1">EIDF / FRIA (Art. 27)</div>
                <div className="text-sm text-neutral-200">{summary.fria}</div>
              </div>
            </div>

            <div>
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-crimson-500 mb-3">
                Hoja de ruta inmediata
              </h3>
              <ul className="space-y-2 text-sm text-neutral-300 list-disc pl-5">
                {summary.actions.map((act) => (
                  <li key={act}>{act}</li>
                ))}
                {a.art50OrLLM === "yes" && a.highRiskType !== "none" && (
                  <li>
                    <strong className="text-white">Doble capa (LLM / Art. 50):</strong> Además de Alto Riesgo, debes cubrir transparencia
                    sintética y controles de seguridad específicos (prompt injection, RAG, cambios de API de terceros).
                  </li>
                )}
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t border-neutral-800 flex flex-wrap gap-4 pl-2">
              <a href="/herramientas/checklists" className="glitch-btn px-5 py-2.5 text-xs">
                <span className="glitch-label">Evaluar los 12 Checklists</span>
              </a>
              <a href="/puntos-ciegos" className="glitch-btn-outline px-5 py-2.5 text-xs">
                <span className="glitch-label">Revisar Puntos Ciegos</span>
              </a>
            </div>
          </div>

          {/* Live Compliance Radar */}
          <ComplianceRadar />
        </div>
      )}
    </div>
  );
}
