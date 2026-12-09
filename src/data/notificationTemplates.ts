export const CLASSIFIER_STORAGE_KEY = "fenix_ria_classifier_v1";
export const NOTIFICATION_STORAGE_KEY = "fenix_ria_notification_v1";

export type ProductMode = "made_with_ai" | "contains_ai" | null;
export type SituationMode = "launch" | "substantial_mod" | "incident" | "sandbox" | null;
export type RoleMode = "provider" | "reclassified_art25" | "deployer_public" | "deployer_private" | null;
export type ClassificationMode =
  | "excluded"
  | "prohibited"
  | "minimal_or_art50"
  | "annex3_other"
  | "annex3_critical_infra"
  | "annex3_bio"
  | "annex1a"
  | null;
export type FriaSectorMode = "yes" | "no" | null;
export type TemplateRenderMode = "example" | "clean";

export interface NotificationAnswers {
  productMode: ProductMode;
  situation: SituationMode;
  role: RoleMode;
  classification: ClassificationMode;
  friaSector: FriaSectorMode;
}

export interface NotificationMeta {
  systemName: string;
  organization: string;
  version: string;
  contact: string;
}

export interface ClassifierSavedState {
  excluded: "no" | "yes" | null;
  baseRole: "provider" | "deployer" | "distributor" | null;
  reclassified: "no" | "yes" | null;
  prohibited: "no" | "yes" | null;
  highRiskType: "none" | "annex3_bio" | "annex3_other" | "annex1a" | null;
  art50OrLLM: "no" | "yes" | null;
  needsFria: "no" | "yes" | null;
  savedAt?: string;
}

export type AgencyId = "aesia" | "sedia_sandbox" | "eu_database" | "notified_body";

export interface AgencyCard {
  id: AgencyId;
  shortName: string;
  fullName: string;
  scopeTag: string;
  statusTag: "ACTIVO AHORA" | "POR CONVOCATORIA BOE" | "DESPLIEGUE PROGRESIVO";
  statusTone: "green" | "amber" | "crimson";
  verifiedDomains: string[];
  links: { label: string; url: string; note?: string }[];
  contactEmail?: string;
  authRequired: string;
  whatToSend: string[];
  whatNotToSend: string;
}

export interface NotificationVerdict {
  status: "NO_NOTIFY" | "NOTIFY_REQUIRED" | "URGENT_INCIDENT" | "SANDBOX_OPTIONAL" | "BLOCKED_PROHIBITED";
  badge: string;
  headline: string;
  summary: string;
  color: string;
  deadline: string;
  targetAgencies: AgencyId[];
  sendList: string[];
  keepInternalList: string[];
  exPostTriggers: string[];
  recommendedTemplates: TemplateId[];
}

export type TemplateId =
  | "doc_tecnica"
  | "supervision_humana"
  | "declaracion_ce"
  | "incidente_reg"
  | "sandbox_plan";

export interface TemplateSpec {
  id: TemplateId;
  shortTitle: string;
  title: string;
  articleRef: string;
  filename: string;
  whenToUse: string;
  sendOrKeep: "CUSTODIAR 10 AÑOS" | "FIRMAR + REGISTRO UE" | "ENVIAR A AESIA (REG)" | "ENVIAR EN CONVOCATORIA BOE";
}

export const INITIAL_NOTIFICATION_ANSWERS: NotificationAnswers = {
  productMode: null,
  situation: null,
  role: null,
  classification: null,
  friaSector: null,
};

export const EXAMPLE_META: NotificationMeta = {
  systemName: "TalentPulse AI",
  organization: "Iberia Tech Solutions S.L.",
  version: "v2.1.0",
  contact: "compliance@iberiatech.example",
};

export const AGENCY_DIRECTORY: AgencyCard[] = [
  {
    id: "aesia",
    shortName: "AESIA",
    fullName: "Agencia Española de Supervisión de la Inteligencia Artificial",
    scopeTag: "ESPAÑA // AUTORIDAD DE VIGILANCIA DE MERCADO (AVM)",
    statusTag: "ACTIVO AHORA",
    statusTone: "green",
    verifiedDomains: ["aesia.digital.gob.es", "reg.redsara.es", "sede.gob.es"],
    links: [
      { label: "Portal oficial AESIA", url: "https://aesia.digital.gob.es/", note: "Guías, actualidad y consultas" },
      { label: "Registro Electrónico General (REG)", url: "https://reg.redsara.es/", note: "Escritos y notificaciones formales" },
      { label: "Punto de Acceso General (sede.gob.es)", url: "https://sede.gob.es/", note: "Trámites AGE" },
    ],
    contactEmail: "info@aesia.gob.es",
    authRequired: "Gratuito · Requiere Certificado Digital o Cl@ve para envíos formales",
    whatToSend: [
      "Notificación de incidentes graves (Art. 73): plazos de 2, 10 o 15 días (la AVM reenvía a la ventanilla única ENISA/NIS2).",
      "Evaluación de Impacto en Derechos Fundamentales — EIDF / FRIA (Art. 27) si despliegas alto riesgo en sector público, servicios públicos, crédito o seguros.",
      "Documentación técnica o evidencias únicamente si te las requiere en una inspección.",
    ],
    whatNotToSend:
      "NO envíes por defecto tus 12 checklists Excel ni la Documentación Técnica (Anexo IV) para aprobación previa: se custodian internamente 10 años.",
  },
  {
    id: "sedia_sandbox",
    shortName: "SEDIA + AESIA (Sandbox)",
    fullName: "Espacio Controlado de Pruebas — Sandbox Regulatorio de IA",
    scopeTag: "ESPAÑA // PRUEBAS SUPERVISADAS CON ACOMPAÑAMIENTO",
    statusTag: "POR CONVOCATORIA BOE",
    statusTone: "amber",
    verifiedDomains: ["sede.digital.gob.es", "digital.gob.es", "boe.es"],
    links: [
      { label: "Sede Electrónica Ministerio", url: "https://sede.digital.gob.es/", note: "Presentación telemática de solicitudes" },
      { label: "Portal Ministerio Transformación Digital", url: "https://digital.gob.es/", note: "Resoluciones y convocatorias" },
    ],
    authRequired: "Gratuito · Convocatoria pública en BOE + Certificado Digital o Cl@ve",
    whatToSend: [
      "Memoria descriptiva y técnica del sistema de IA (finalidad, arquitectura, madurez y sector).",
      "Plan de pruebas (Sandbox Plan): objetivos, cronograma, ensayos y medidas de mitigación de riesgos.",
      "Listado de dudas regulatorias sobre el RIA en las que solicitas acompañamiento.",
    ],
    whatNotToSend:
      "No sustituye el Marcado CE ni está abierto de forma permanente fuera de las ventanas publicadas en el BOE.",
  },
  {
    id: "eu_database",
    shortName: "Registro UE (AI Office)",
    fullName: "Base de Datos de la UE para Sistemas de IA de Alto Riesgo (Arts. 49 y 71)",
    scopeTag: "UNIÓN EUROPEA // ALTA PREVIA OBLIGATORIA ANEXO III",
    statusTag: "DESPLIEGUE PROGRESIVO",
    statusTone: "amber",
    verifiedDomains: ["digital-strategy.ec.europa.eu", "europa.eu"],
    links: [
      { label: "EU AI Office (Comisión Europea)", url: "https://digital-strategy.ec.europa.eu/en/policies/ai-office", note: "Portal institucional y acceso" },
    ],
    authRequired: "Credenciales corporativas UE (EU Login) antes de comercializar o poner en servicio",
    whatToSend: [
      "Identidad del proveedor (o representante autorizado) y persona responsable legal (Anexo VIII).",
      "Nombre comercial, versión, finalidad prevista y Estados miembros de la UE donde opera.",
      "Copia de la Declaración UE de Conformidad (Art. 47) y, si aplica, certificado de Organismo Notificado.",
      "También debe registrarse si aplicas la derogación del Art. 6.3 para declarar que un sistema del Anexo III no es alto riesgo.",
    ],
    whatNotToSend:
      "Los sistemas de infraestructuras críticas (Anexo III.2) se registran a nivel nacional, y los de riesgo mínimo/Art. 50 NO se registran aquí.",
  },
  {
    id: "notified_body",
    shortName: "Organismos Notificados (ON)",
    fullName: "Evaluación de Conformidad por Tercero Acreditado (Anexo VII)",
    scopeTag: "ESPAÑA + UE // AUDITORÍA EXTERNA OBLIGATORIA EN BIOMETRÍA Y ANEXO I.A",
    statusTag: "DESPLIEGUE PROGRESIVO",
    statusTone: "crimson",
    verifiedDomains: ["enac.es", "aemps.gob.es", "ec.europa.eu"],
    links: [
      { label: "ENAC (Acreditación España)", url: "https://www.enac.es/", note: "Apoyo a DG de IA / SEDIA para Anexo III" },
      { label: "NANDO (Lista oficial ON de la UE)", url: "https://webgate.ec.europa.eu/single-market-compliance-space/", note: "Buscador de Organismos Notificados" },
    ],
    authRequired: "Solicitud formal directa ante un único ON (prohibido presentar solicitudes paralelas)",
    whatToSend: [
      "Sistema de Gestión de la Calidad (Art. 17) y Documentación Técnica completa (Anexo IV).",
      "Acceso técnico a datasets de entrenamiento/validación/prueba (incluso vía API) y ensayos justificativos.",
      "Declaración escrita de no haber solicitado la misma evaluación ante otro ON.",
    ],
    whatNotToSend:
      "No es necesario para Anexo III puntos 2 a 8 (van por autoevaluación interna del Anexo VI).",
  },
];

export const TEMPLATE_SPECS: TemplateSpec[] = [
  {
    id: "doc_tecnica",
    shortTitle: "01 // Doc. Técnica",
    title: "Documentación Técnica Resumida (Anexo IV)",
    articleRef: "Arts. 11, 18 y Anexo IV · Guía 15",
    filename: "01-documentacion-tecnica-anexo-iv.md",
    whenToUse: "Obligatoria antes de lanzar alto riesgo. No se envía de oficio: se custodia 10 años.",
    sendOrKeep: "CUSTODIAR 10 AÑOS",
  },
  {
    id: "supervision_humana",
    shortTitle: "02 // Supervisión Humana",
    title: "Ficha de Supervisión Humana y Control HMI (Art. 14)",
    articleRef: "Art. 14 · Guía 06",
    filename: "02-supervision-humana-art-14.md",
    whenToUse: "Evidencia cómo el operador humano vigila, evita el sesgo de automatización y detiene la IA.",
    sendOrKeep: "CUSTODIAR 10 AÑOS",
  },
  {
    id: "declaracion_ce",
    shortTitle: "03 // Declaración UE + CE",
    title: "Declaración UE de Conformidad (Anexo V) y Marcado CE Digital",
    articleRef: "Arts. 47, 48 y Anexo V · Guía 03",
    filename: "03-declaracion-ue-conformidad-anexo-v.md",
    whenToUse: "Se firma al cerrar la conformidad, se conserva 10 años y su copia se adjunta al Registro UE.",
    sendOrKeep: "FIRMAR + REGISTRO UE",
  },
  {
    id: "incidente_reg",
    shortTitle: "04 // Incidente Grave (REG)",
    title: "Escrito de Notificación de Incidente Grave (Art. 73) para AESIA",
    articleRef: "Art. 73 · Guía 14",
    filename: "04-notificacion-incidente-grave-aesia-art-73.md",
    whenToUse: "Enviar por REG a AESIA en 2, 10 o 15 días tras detectar un fallo grave. No alterar el sistema antes.",
    sendOrKeep: "ENVIAR A AESIA (REG)",
  },
  {
    id: "sandbox_plan",
    shortTitle: "05 // Sandbox Plan",
    title: "Mini Sandbox Plan para Solicitud SEDIA / AESIA",
    articleRef: "Art. 57 · Convocatoria BOE",
    filename: "05-sandbox-plan-sedia-aesia.md",
    whenToUse: "Solo si presentas tu proyecto a una convocatoria oficial del Sandbox regulatorio español.",
    sendOrKeep: "ENVIAR EN CONVOCATORIA BOE",
  },
];

export function computeNotificationVerdict(a: NotificationAnswers): NotificationVerdict {
  const defaultExPost = [
    "Incidente grave en producción (Art. 73): notificar a AESIA (REG) en 2 días (infraestructura crítica/infracción generalizada), 10 días (fallecimiento) o 15 días (resto), SIN alterar el sistema antes de avisar.",
    "Modificación sustancial o cambio de finalidad (Art. 43.4 / Art. 25): obliga a nueva evaluación de conformidad y actualización del Registro UE.",
    "Requerimiento de inspección de AESIA: entregar la Documentación Técnica (Anexo IV) y logs (mín. 6 meses) cuando la autoridad lo solicite.",
  ];

  if (a.productMode === "made_with_ai") {
    return {
      status: "NO_NOTIFY",
      badge: "NO REQUIERE NOTIFICACIÓN // SOLO HECHO CON IA",
      headline: "No tienes que registrar ni enviar tu producto a AESIA ni al Registro UE",
      summary:
        "Usar herramientas de IA (programación asistida, diseño, redacción) para construir un producto o servicio que NO ejecuta un sistema de IA en producción no te somete al registro de sistemas de IA.",
      color: "#22C55E",
      deadline: "Sin trámite de registro",
      targetAgencies: [],
      sendList: [
        "No debes enviar nada a AESIA, SEDIA ni a la base de datos de la UE.",
      ],
      keepInternalList: [
        "Si publicas contenido sintético (audio, vídeo, imagen o texto de interés público generado por IA), aplica únicamente la transparencia del Art. 50 (etiquetado/aviso al usuario).",
        "Conserva buenas prácticas de propiedad intelectual y privacidad en tus flujos de desarrollo.",
      ],
      exPostTriggers: [
        "Si en una futura versión integras un modelo o API de IA dentro del producto en producción, vuelve a ejecutar este asistente.",
      ],
      recommendedTemplates: ["doc_tecnica"],
    };
  }

  if (a.situation === "incident") {
    return {
      status: "URGENT_INCIDENT",
      badge: "NOTIFICACIÓN URGENTE OBLIGATORIA // ART. 73",
      headline: "Debes notificar el incidente grave a AESIA vía REG (2, 10 o 15 días)",
      summary:
        "Ante un incidente grave con un sistema de IA en producción debes notificar inmediatamente a AESIA (Autoridad de Vigilancia de Mercado), que coordina la ventanilla única europea (ENISA/NIS2). Regla crítica: NO modifiques ni reentrenes el sistema antes de avisar.",
      color: "#EF4444",
      deadline: "2 días (infraestructuras críticas) · 10 días (fallecimiento) · 15 días (resto)",
      targetAgencies: ["aesia"],
      sendList: [
        "Escrito formal de Notificación de Incidente Grave a través del Registro Electrónico General (REG) dirigido a AESIA.",
        "Identificación del sistema, versión, fecha de detección, vínculo causal preliminar y medidas inmediatas de contención.",
        "Si eres Deployer, avisa también de inmediato al Proveedor del sistema.",
      ],
      keepInternalList: [
        "Congelar logs (mín. 6 meses), pesos/versión del modelo y trazas forenses sin alterar el sistema (bloqueo forense Art. 73).",
        "Documentar el análisis de causa raíz y el plan de remediación para el informe de seguimiento.",
      ],
      exPostTriggers: [
        "Tras la notificación inicial preliminar, AESIA puede requerir informe ampliado y verificación antes de reactivar el servicio.",
      ],
      recommendedTemplates: ["incidente_reg", "supervision_humana", "doc_tecnica"],
    };
  }

  if (a.situation === "sandbox") {
    return {
      status: "SANDBOX_OPTIONAL",
      badge: "SOLICITUD VOLUNTARIA // SANDBOX SEDIA + AESIA",
      headline: "Presenta tu proyecto en la Sede del Ministerio cuando haya convocatoria BOE",
      summary:
        "El Sandbox regulatorio español permite validar sistemas de IA (prioritariamente alto riesgo y GPAI de pymes/startups) con acompañamiento directo de SEDIA y AESIA antes de comercializar.",
      color: "#F59E0B",
      deadline: "Sujeto a ventanas de convocatoria oficial en el BOE",
      targetAgencies: ["sedia_sandbox", "aesia"],
      sendList: [
        "Solicitud telemática en la Sede Electrónica del Ministerio (Certificado Digital o Cl@ve).",
        "Memoria técnica del sistema de IA (finalidad, arquitectura, madurez y sector).",
        "Plan de pruebas (Sandbox Plan) con objetivos, calendario, medidas de mitigación y dudas regulatorias.",
      ],
      keepInternalList: [
        "Autoevaluación previa con los 12 checklists oficiales de AESIA para demostrar madurez técnica.",
        "Control de datos de prueba conforme al RGPD (jerarquía Art. 4 bis: sintéticos/anonimizados primero).",
      ],
      exPostTriggers: defaultExPost,
      recommendedTemplates: ["sandbox_plan", "doc_tecnica", "supervision_humana"],
    };
  }

  if (a.classification === "prohibited") {
    return {
      status: "BLOCKED_PROHIBITED",
      badge: "PRÁCTICA PROHIBIDA // ART. 5 (NO NOTIFICABLE)",
      headline: "Detén el lanzamiento: este uso está prohibido en la UE desde febrero de 2025",
      summary:
        "Las prácticas del Art. 5 (manipulación subliminal, explotación de vulnerabilidades, social scoring, biometría remota en tiempo real en espacios públicos salvo excepciones tasadas) no pueden registrarse ni comercializarse.",
      color: "#EF4444",
      deadline: "PROHIBIDO DESDE FEBRERO 2025",
      targetAgencies: ["aesia"],
      sendList: [
        "NO solicitar registro comercial. Si existe duda legal sobre una excepción tasada, consultar formalmente con asesoría jurídica o consulta previa a AESIA (info@aesia.gob.es).",
      ],
      keepInternalList: [
        "Acta interna de paralización o rediseño de la finalidad del sistema para salir del Art. 5.",
      ],
      exPostTriggers: [
        "Mantener el sistema activo expone a la organización a las sanciones máximas del Art. 99 del RIA.",
      ],
      recommendedTemplates: ["doc_tecnica"],
    };
  }

  if (a.classification === "excluded") {
    return {
      status: "NO_NOTIFY",
      badge: "EXCLUIDO DEL RIA // ART. 2",
      headline: "No requiere notificación ni registro mientras mantengas las condiciones de exclusión",
      summary:
        "I+D científica pura, uso personal no profesional, reglas deterministas clásicas o software open-source no comercializado como alto riesgo/GPAI quedan fuera del ámbito del RIA.",
      color: "#22C55E",
      deadline: "Sin trámite de registro",
      targetAgencies: [],
      sendList: ["No debes enviar nada a AESIA ni al Registro UE."],
      keepInternalList: [
        "Nota técnica interna justificando por qué el sistema cumple los criterios de exclusión del Art. 2.",
        "Atención: las pruebas en condiciones reales SÍ están reguladas aunque nazcan de I+D.",
      ],
      exPostTriggers: [
        "Si pasas de I+D a producción comercial o comercializas un componente open-source como alto riesgo, se activan las obligaciones completas.",
      ],
      recommendedTemplates: ["doc_tecnica"],
    };
  }

  if (a.classification === "minimal_or_art50") {
    return {
      status: "NO_NOTIFY",
      badge: "NO REQUIERE REGISTRO // TRANSPARENCIA ART. 50",
      headline: "No tienes que notificar a AESIA ni al Registro UE antes de lanzar",
      summary:
        "Los sistemas de riesgo mínimo o limitado (chatbots, copilotos generales, generación de contenido sintético) no se registran en el Registro UE ni requieren aprobación previa de AESIA. Solo debes cumplir transparencia del Art. 50.",
      color: "#22C55E",
      deadline: "Transparencia Art. 50 exigible en 2026",
      targetAgencies: [],
      sendList: [
        "No hay registro previo ni envío de formularios a AESIA ni a la Comisión Europea.",
      ],
      keepInternalList: [
        "Aviso visible al usuario de que interactúa con IA (chatbots/agentes) y marcado legible por máquina para contenido sintético/deepfakes (Art. 50).",
        "Registro interno de alfabetización en IA del equipo (Art. 4, en vigor desde feb. 2025).",
        "Ficha técnica básica interna para demostrar que NO entras en Anexo III.",
      ],
      exPostTriggers: [
        "Si cambias la finalidad del sistema hacia un caso de Alto Riesgo (p. ej. RRHH, crédito, salud o educación), el Art. 25 te reclasifica automáticamente en Proveedor de Alto Riesgo.",
      ],
      recommendedTemplates: ["doc_tecnica", "supervision_humana"],
    };
  }

  const isProvider = a.role === "provider" || a.role === "reclassified_art25";
  const isPublicDeployer = a.role === "deployer_public";
  const needsFria = a.friaSector === "yes";

  if (a.classification === "annex3_bio") {
    const agencies: AgencyId[] = isProvider
      ? needsFria
        ? ["notified_body", "eu_database", "aesia"]
        : ["notified_body", "eu_database"]
      : isPublicDeployer
        ? ["eu_database", "aesia"]
        : needsFria
          ? ["aesia"]
          : [];

    return {
      status: "NOTIFY_REQUIRED",
      badge: isProvider
        ? "NOTIFICACIÓN OBLIGATORIA // ON (ANEXO VII) + REGISTRO UE"
        : "DESPLIEGUE ALTO RIESGO // BIOMETRÍA 1:N",
      headline: isProvider
        ? "Requiere Organismo Notificado (Anexo VII) y Registro UE (Art. 49) antes de comercializar"
        : isPublicDeployer
          ? "Como autoridad pública debes registrar tu uso en el Registro UE y notificar la EIDF a AESIA"
          : needsFria
            ? "Debes notificar tu EIDF / FRIA a AESIA antes del despliegue"
            : "Exige al proveedor su registro UE y certificado de Organismo Notificado antes de desplegar",
      summary:
        "La identificación biométrica remota 1:N (Anexo III.1) exige auditoría externa por Organismo Notificado mientras no existan normas armonizadas prEN aplicadas al 100%, además de doble verificación humana (Art. 14.5) y logs reforzados.",
      color: "#DC2626",
      deadline: "Diciembre 2027 (Ago. 2030 sistemas públicos ya en uso)",
      targetAgencies: agencies,
      sendList: [
        ...(isProvider
          ? [
              "Solicitud de evaluación de conformidad ante un Organismo Notificado (Anexo VII).",
              "Alta previa del proveedor y del sistema en el Registro UE (Art. 49 / Anexo VIII) con copia de la Declaración UE.",
            ]
          : []),
        ...(isPublicDeployer
          ? ["Registro de uso del sistema en el Registro UE (Art. 49.3) como autoridad pública desplegadora."]
          : []),
        ...(needsFria
          ? ["Notificación de la EIDF / FRIA (Art. 27) a AESIA a través del REG antes de poner el sistema en marcha."]
          : []),
        ...(!isProvider && !isPublicDeployer && !needsFria
          ? ["No registras el sistema como proveedor, pero solo puedes desplegarlo si el proveedor ya completó el Registro UE y el Marcado CE."]
          : []),
      ],
      keepInternalList: [
        "Documentación Técnica completa (Anexo IV) y Declaración UE (Anexo V) custodiadas 10 años (NO enviar a AESIA de oficio).",
        "Doble verificación humana (Art. 14.5), logs biométricos reforzados (mín. 6 meses) y los 12 checklists AESIA.",
      ],
      exPostTriggers: defaultExPost,
      recommendedTemplates: ["doc_tecnica", "supervision_humana", "declaracion_ce", "incidente_reg"],
    };
  }

  if (a.classification === "annex1a") {
    const agencies: AgencyId[] = isProvider
      ? needsFria
        ? ["notified_body", "aesia"]
        : ["notified_body"]
      : needsFria
        ? ["aesia"]
        : [];

    return {
      status: "NOTIFY_REQUIRED",
      badge: "ALTO RIESGO SECTORIAL // ANEXO I.A (ON INTEGRADO)",
      headline: isProvider
        ? "Evaluación sectorial con Organismo Notificado (Anexo I.A) + Marcado CE antes de comercializar"
        : "Verifica el Marcado CE sectorial del fabricante y cumple vigilancia en uso",
      summary:
        "Los sistemas de IA que son producto o componente de seguridad bajo legislación armonizada (sanitarios MDR/IVDR, juguetes, maquinaria, ascensores, radioeléctricos) se evalúan por su cauce sectorial integrado con el RIA. Al no haber aún normas armonizadas RIA, no puede eludirse el Organismo Notificado.",
      color: "#DC2626",
      deadline: "Agosto 2028",
      targetAgencies: agencies,
      sendList: [
        ...(isProvider
          ? [
              "Expediente de evaluación ante el Organismo Notificado sectorial (p. ej. CNCPS en productos sanitarios en España).",
              "Registro en la base de datos sectorial aplicable (p. ej. EUDAMED en MDR), no en el registro general de Anexo III.",
            ]
          : []),
        ...(needsFria
          ? ["Notificación de EIDF / FRIA a AESIA (REG) si prestas servicio público, crédito o seguros."]
          : []),
      ],
      keepInternalList: [
        "Documentación Técnica integrada (Anexo IV + normativa sectorial) y Declaración UE custodiadas 10 años.",
        "Sistema de Gestión de Calidad sectorial + requisitos RIA (Art. 17) y logs mínimo 6 meses.",
      ],
      exPostTriggers: defaultExPost,
      recommendedTemplates: ["doc_tecnica", "declaracion_ce", "supervision_humana", "incidente_reg"],
    };
  }

  // annex3_other OR annex3_critical_infra
  const isCriticalInfra = a.classification === "annex3_critical_infra";
  const agencies: AgencyId[] = [];
  if (isProvider || isPublicDeployer) {
    if (isCriticalInfra) {
      agencies.push("aesia");
    } else {
      agencies.push("eu_database");
    }
  }
  if (needsFria && !agencies.includes("aesia")) {
    agencies.push("aesia");
  }

  return {
    status: agencies.length > 0 ? "NOTIFY_REQUIRED" : "NO_NOTIFY",
    badge: isCriticalInfra
      ? "ALTO RIESGO ANEXO III.2 // REGISTRO NACIONAL (AESIA)"
      : isProvider
        ? "ALTO RIESGO ANEXO III.2–8 // ANEXO VI + REGISTRO UE"
        : isPublicDeployer
          ? "DESPLEGADOR PÚBLICO // REGISTRO UE + EIDF AESIA"
          : needsFria
            ? "DESPLEGADOR ALTO RIESGO // EIDF ANTE AESIA"
            : "DESPLEGADOR PRIVADO // SIN REGISTRO PREVIO PROPIO",
    headline: isCriticalInfra
      ? "Autoevaluación interna (Anexo VI) + Registro a nivel nacional (AESIA) antes de lanzar"
      : isProvider
        ? "Autoevaluación interna (Anexo VI), Marcado CE y alta obligatoria en el Registro UE (Art. 49)"
        : isPublicDeployer
          ? "Debes registrar el uso en el Registro UE (Art. 49.3) y notificar la EIDF a AESIA"
          : needsFria
            ? "Debes notificar tu EIDF / FRIA a AESIA (REG) antes de desplegar"
            : "No registras tú el sistema, pero debes exigir Marcado CE y Registro UE al proveedor",
    summary: isCriticalInfra
      ? "Los sistemas de infraestructuras críticas (Anexo III.2) siguen autoevaluación interna (Anexo VI), pero por seguridad se registran a nivel nacional y no en la sección pública europea."
      : a.role === "reclassified_art25"
        ? "Atención: al poner tu marca, modificar sustancialmente o cambiar la finalidad de un sistema de terceros (Art. 25), pasas a ser Proveedor legal y debes completar la conformidad (Anexo VI) y el Registro UE."
        : "Para Anexo III puntos 2–8 no necesitas Organismo Notificado: completas tu control interno (Anexo VI), firmas la Declaración UE, colocas el Marcado CE (físico o digital) y das de alta el sistema en el Registro UE antes de comercializar.",
    color: "#DC2626",
    deadline: "Diciembre 2027 (Ago. 2030 sistemas públicos ya en uso)",
    targetAgencies: agencies,
    sendList: [
      ...(isProvider && !isCriticalInfra
        ? [
            "Alta del proveedor y del sistema en el Registro UE (Art. 49 / Anexo VIII) antes de comercializar, adjuntando la Declaración UE (Art. 47).",
          ]
        : []),
      ...(isProvider && isCriticalInfra
        ? ["Registro a nivel nacional ante la autoridad competente española (AESIA / REG) conforme al Art. 49.5."]
        : []),
      ...(isPublicDeployer && !isCriticalInfra
        ? ["Registro del uso del sistema en el Registro UE (Art. 49.3) como entidad del sector público."]
        : []),
      ...(needsFria
        ? ["Notificación de la EIDF / FRIA (Art. 27) a AESIA a través del REG antes del despliegue."]
        : []),
      ...(agencies.length === 0
        ? ["No debes registrar el sistema como proveedor; verifica que el proveedor original lo tiene registrado en el Registro UE."]
        : []),
    ],
    keepInternalList: [
      "NO enviar los 12 checklists Excel ni la Documentación Técnica (Anexo IV) a AESIA de oficio: custodiar 10 años.",
      "Conservar Declaración UE de Conformidad (10 años), Instrucciones de Uso (Art. 13) y logs automáticos (mín. 6 meses).",
      "Mantener vigilancia poscomercialización (Art. 72) y supervisión humana operativa (Art. 14).",
    ],
    exPostTriggers: defaultExPost,
    recommendedTemplates: ["doc_tecnica", "supervision_humana", "declaracion_ce", "incidente_reg"],
  };
}

function resolveField(val: string, exampleVal: string, cleanPlaceholder: string, mode: TemplateRenderMode): string {
  if (val.trim()) return val.trim();
  return mode === "example" ? exampleVal : cleanPlaceholder;
}

export function buildTemplateMarkdown(
  id: TemplateId,
  mode: TemplateRenderMode,
  meta: NotificationMeta
): string {
  const today = new Date().toISOString().slice(0, 10);
  const sys = resolveField(meta.systemName, EXAMPLE_META.systemName, "[NOMBRE_DEL_SISTEMA]", mode);
  const org = resolveField(meta.organization, EXAMPLE_META.organization, "[EMPRESA_PROVEEDORA_O_DESPLEGADORA]", mode);
  const ver = resolveField(meta.version, EXAMPLE_META.version, "[v1.0.0]", mode);
  const contact = resolveField(meta.contact, EXAMPLE_META.contact, "[email-compliance@empresa.com]", mode);
  const modeLabel =
    mode === "example"
      ? "EJEMPLO ILUSTRATIVO FICTICIO (Caso TalentPulse AI — RRHH)"
      : "PLANTILLA LIMPIA CON PLACEHOLDERS";

  const disclaimer = `> **Aviso:** ${modeLabel}. Borrador orientativo basado en el Reglamento (UE) 2024/1689 (RIA) y guías AESIA/SEDIA (v2.0). No constituye asesoramiento jurídico ni plantilla oficial vinculante. Fecha de generación: ${today}.`;

  if (id === "doc_tecnica") {
    const isEx = mode === "example";
    return [
      `# Documentación Técnica Resumida — Anexo IV (Art. 11 RIA)`,
      ``,
      disclaimer,
      ``,
      `> **Custodia obligatoria:** NO se envía a AESIA de oficio. Conservar actualizada durante **10 años** tras la puesta en mercado o servicio (Art. 18).`,
      ``,
      `## 1. Identificación del Sistema`,
      `- **Nombre comercial:** ${sys}`,
      `- **Versión / Build:** ${ver}`,
      `- **Proveedor legal:** ${org}`,
      `- **Contacto técnico / Compliance:** ${contact}`,
      `- **Clasificación RIA:** ${isEx ? "Alto Riesgo — Anexo III, punto 4.b (Promoción y evaluación de trabajadores)" : "[Ej. Alto Riesgo — Anexo III.4 / Anexo I.A]"}`,
      `- **Vía de conformidad (Art. 43):** ${isEx ? "Control interno / Autoevaluación (Anexo VI)" : "[Anexo VI (interno) / Anexo VII (Organismo Notificado)]"}`,
      ``,
      `## 2. Finalidad Prevista y Límites de Uso`,
      `- **Finalidad prevista:** ${isEx ? "Asistir a comités de RRHH puntuando candidaturas internas a promoción según competencias objetivas, historial de desempeño y formación reglada." : "[Describir qué decide o recomienda el sistema, para quién y en qué entorno]"}`,
      `- **Usos indebidos previsibles excluidos:** ${isEx ? "Prohibida la decisión totalmente automatizada sin revisión humana; prohibido inferir emociones, salud o rasgos protegidos." : "[Indicar usos fuera de alcance y restricciones de despliegue]"}`,
      ``,
      `## 3. Arquitectura, Modelos y Datos (Art. 10)`,
      `- **Arquitectura / Modelo:** ${isEx ? "Gradient Boosted Trees (LightGBM v4.3) con capa de explicabilidad SHAP local por candidato; sin aprendizaje continuo en producción." : "[Tipo de modelo, librerías, APIs de terceros y versiones fijadas]"}`,
      `- **Datasets (entrenamiento / validación / test):** ${isEx ? "42.500 registros históricos anonimizados (2019–2025), partición 70/15/15 estratificada por género y franja de edad; variables proxy auditadas." : "[Origen, volumen, criterios de calidad, anonimización/seudonimización y pruebas de sesgo]"}`,
      ``,
      `## 4. Precisión, Solidez y Ciberseguridad (Art. 15)`,
      `- **Métricas objetivo:** ${isEx ? "F1-Score ≥ 0.86; disparidad demográfica (Demographic Parity Diff) ≤ 0.04 entre subgrupos protegidos." : "[Métricas clave y umbrales mínimos aceptables por subgrupo]"}`,
      `- **Pruebas de estrés y deriva:** ${isEx ? "Monitorización mensual de PSI (Population Stability Index < 0.15) y pruebas trimestrales frente a entradas corruptas o fuera de distribución." : "[Pruebas de robustez, deriva de datos/modelo y plan de contingencia]"}`,
      `- **Ciberseguridad:** ${isEx ? "Modelo servido en VPC aislada con mTLS, control RBAC, firma SHA-256 de artefactos y protección contra extracción vía rate-limiting." : "[Controles frente a envenenamiento, evasión, extracción o prompt injection]"}`,
      ``,
      `## 5. Registros (Logs) y Vigilancia Poscomercialización`,
      `- **Retención de logs (Arts. 12 y 19):** ${isEx ? "Mínimo 12 meses (supera el mínimo legal de 6 meses) en almacenamiento inmutable WORM con hash de entrada, versión del modelo, score y decisión humana final." : "[Periodo >= 6 meses, campos registrados y medidas de integridad]"}`,
      `- **Plan Poscomercialización (Art. 72):** ${isEx ? "Revisión trimestral de métricas en producción y canal 24/7 para escalado de incidentes graves (Art. 73: 2/10/15 días)." : "[Frecuencia de revisión, telemetría y responsable]"}`,
    ].join("\n");
  }

  if (id === "supervision_humana") {
    const isEx = mode === "example";
    return [
      `# Ficha de Supervisión Humana y Control HMI — Art. 14 RIA`,
      ``,
      disclaimer,
      ``,
      `## 1. Datos Generales`,
      `- **Sistema:** ${sys} (${ver})`,
      `- **Responsable / Organización:** ${org} (${contact})`,
      `- **Modelo de supervisión elegido:** ${isEx ? "HITL (Human-in-the-Loop, ex ante): ninguna recomendación surte efecto sin validación explícita de un miembro del comité de RRHH." : "[HITL (ex ante) / HOTL (ex post) / HIC (en comando)]"}`,
      ``,
      `## 2. Diseño de la Interfaz (HMI) contra el Sesgo de Automatización`,
      `- **Información visible al operador:** ${isEx ? "Puntuación calibrada (0–100), intervalo de confianza, top-5 factores SHAP positivos/negativos y aviso destacado de que la IA es orientativa." : "[Qué métricas, niveles de confianza y explicaciones ve el operador]"}`,
      `- **Controles contra el *rubber-stamping*:** ${isEx ? "Botón de aprobación deshabilitado hasta revisar el desglose de factores; obligatoriedad de justificar en texto libre cuando se discrepa o se valida un caso con confianza < 70%." : "[Mecanismos para evitar la aceptación automática sin lectura crítica]"}`,
      `- **Modo de prueba / formación:** ${isEx ? "Simulaciones semestrales con casos de 'error forzado' solo en entorno de formación para medir la tasa de detección del equipo humano." : "[Formación periódica de operadores y verificación de competencias]"}`,
      ``,
      `## 3. Botón de Parada y Anulación (*Override*)`,
      `- **Anulación individual:** ${isEx ? "El operador puede descartar la puntuación de la IA en 1 clic registrando motivo en el log auditable." : "[Cómo se anula o corrige una salida individual]"}`,
      `- **Botón de parada de emergencia (*Kill-Switch*):** ${isEx ? "Feature flag global \`TALENTPULSE_ENABLED=false\` accesible por Dirección de RRHH y SRE; conmuta en < 30 segundos a evaluación 100% manual sin pérdida de expedientes." : "[Procedimiento técnico para detener el sistema de forma segura y fallback manual]"}`,
      ``,
      `## 4. Verificación Reforzada (si aplica Biometría 1:N — Art. 14.5)`,
      `- **Doble verificación humana independiente:** ${isEx ? "No aplica (sistema no biométrico)." : "[Sí/No — Si aplica, detallar los dos revisores independientes requeridos]"}`,
    ].join("\n");
  }

  if (id === "declaracion_ce") {
    const isEx = mode === "example";
    return [
      `# Declaración UE de Conformidad — Anexo V (Art. 47 RIA)`,
      ``,
      disclaimer,
      ``,
      `> **Uso obligatorio:** Conservar firmada durante **10 años** y adjuntar copia en el **Registro UE (Art. 49)** antes de comercializar o poner en servicio.`,
      ``,
      `1. **Sistema de IA:** ${sys} — Versión ${ver} (ID interno: ${isEx ? "TP-AI-2026-004" : "[ID_UNICO_SISTEMA]"})`,
      `2. **Nombre y dirección del Proveedor:** ${org}, ${isEx ? "Calle de Alcalá 120, 28009 Madrid, España" : "[DIRECCIÓN_POSTAL_COMPLETA]"} (${contact})`,
      `3. **Declaración de responsabilidad exclusiva:** La presente Declaración UE de Conformidad se expide bajo la exclusiva responsabilidad del proveedor arriba indicado.`,
      `4. **Objeto de la declaración:** El sistema de IA ${sys} (${ver}) es conforme con el **Reglamento (UE) 2024/1689 del Parlamento Europeo y del Consejo (Reglamento de Inteligencia Artificial)** y, en su caso, con el Reglamento (UE) 2016/679 (RGPD).`,
      `5. **Normas armonizadas o especificaciones aplicadas:** ${isEx ? "En ausencia de normas armonizadas prEN publicadas en el DOUE, se han aplicado controles internos alineados con ISO/IEC 42001:2025, ISO/IEC 23053:2022 y las 16 Guías técnicas AESIA/SEDIA (v2.0)." : "[Listar normas armonizadas DOUE, especificaciones comunes o estándares ISO aplicados]"}`,
      `6. **Intervención de Organismo Notificado (si aplica Anexo VII):** ${isEx ? "No aplica (evaluación mediante control interno — Anexo VI)." : "[Nombre del ON, número de identificación y número de certificado expedido]"}`,
      `7. **Lugar y fecha de expedición:** ${isEx ? "Madrid" : "[CIUDAD]"}, ${today}`,
      `8. **Firmado por y en nombre de:** ${org}`,
      `   - **Nombre y cargo:** ${isEx ? "Elena Morales — Directora de Tecnología y Cumplimiento (CTO)" : "[NOMBRE_REPRESENTANTE_LEGAL — CARGO]"}`,
      `   - **Firma electrónica:** \`[FIRMA_ELECTRÓNICA_CUALIFICADA_EIDAS]\``,
      ``,
      `---`,
      ``,
      `## Bloque de Marcado CE Digital (Art. 48 RIA)`,
      `Para sistemas de IA proporcionados digitalmente, el Marcado CE debe ser fácilmente accesible en la interfaz del producto o mediante código legible por máquina:`,
      ``,
      `\`\`\`json`,
      `{`,
      `  "ce_marking": "CE",`,
      `  "regulation": "Regulation (EU) 2024/1689 (AI Act)",`,
      `  "ai_system": "${sys}",`,
      `  "version": "${ver}",`,
      `  "provider": "${org}",`,
      `  "conformity_procedure": "${isEx ? "Annex VI (Internal Control)" : "[Annex VI / Annex VII + ON ID]"}",`,
      `  "eu_database_registration_id": "${isEx ? "EU-AI-PENDING-REG" : "[ID_REGISTRO_UE_ART_49]"}",`,
      `  "declaration_url": "${isEx ? "https://iberiatech.example/legal/eu-declaration-talentpulse" : "[URL_DECLARACION_UE]"}"`,
      `}`,
      `\`\`\``,
    ].join("\n");
  }

  if (id === "incidente_reg") {
    const isEx = mode === "example";
    return [
      `# Escrito de Notificación de Incidente Grave — Art. 73 RIA`,
      ``,
      disclaimer,
      ``,
      `> **Canal oficial en España:** Presentar mediante **Registro Electrónico General (REG)** (https://reg.redsara.es) con Certificado Digital o Cl@ve, dirigido a **AESIA — Agencia Española de Supervisión de la Inteligencia Artificial** (Ministerio para la Transformación Digital y de la Función Pública).`,
      `> **REGLA CRÍTICA (Art. 73.6):** **NO alterar, parchear ni reentrenar el sistema afectado** antes de notificar a la autoridad, salvo medidas estrictamente necesarias para evitar un daño mayor inmediato, preservando evidencia forense intacta.`,
      ``,
      `## 1. Tipo de Notificación y Plazo Legal`,
      `- **Clasificación del plazo (marcar uno):**`,
      `  - [ ] **2 días naturales** — Infracción generalizada o interrupción de infraestructura crítica`,
      `  - [ ] **10 días naturales** — Fallecimiento de una persona`,
      `  - [${isEx ? "x" : " "}] **15 días naturales** — Resto de incidentes graves (daño a salud, derechos fundamentales, propiedad o medio ambiente)`,
      `- **Tipo de envío:** ${isEx ? "Notificación inicial preliminar (seguida de informe completo tras análisis de causa raíz)" : "[Inicial preliminar / Completa / Seguimiento]"}`,
      ``,
      `## 2. Identificación del Notificante y del Sistema`,
      `- **Entidad notificante y rol:** ${org} (${isEx ? "Proveedor" : "[Proveedor / Responsable del despliegue]"})`,
      `- **Persona de contacto 24/7:** ${contact}`,
      `- **Sistema de IA afectado:** ${sys} — Versión ${ver}`,
      `- **ID en Registro UE (si aplica):** ${isEx ? "EU-AI-2026-ES-00142" : "[ID_REGISTRO_UE]"}`,
      ``,
      `## 3. Cronología y Descripción del Incidente`,
      `- **Fecha y hora de ocurrencia estimada:** ${isEx ? `${today} 08:15 CET` : "[AAAA-MM-DD HH:MM]"}`,
      `- **Fecha y hora de detección:** ${isEx ? `${today} 09:40 CET` : "[AAAA-MM-DD HH:MM]"}`,
      `- **Descripción factual del incidente:** ${isEx ? "Durante la ronda de promoción Q4, una desalineación en el pipeline de normalización asignó puntuaciones sistemáticamente inferiores (-28%) a candidaturas con pausas de maternidad/paternidad, afectando a 64 expedientes antes de ser detectado por el control de supervisión humana." : "[Describir qué ocurrió, número de personas afectadas y derechos/bienes impactados]"}`,
      `- **Vínculo causal preliminar:** ${isEx ? "Error en la imputación de valores nulos de antigüedad reciente introducido en un cambio de ETL aguas arriba." : "[Causa probable o en investigación]"}`,
      ``,
      `## 4. Medidas Inmediatas y Preservación Forense`,
      `- **Contención aplicada:** ${isEx ? "Activación inmediata del Kill-Switch (TALENTPULSE_ENABLED=false); paralización de resoluciones afectadas y revisión 100% manual." : "[Medidas inmediatas para frenar el daño]"}`,
      `- **Estado de conservación de evidencias:** ${isEx ? "Snapshot inmutable del contenedor, pesos del modelo, dataset de entrada y logs de auditoría preservados con hash SHA-256 sin alteración del sistema." : "[Confirmación de preservación de logs, artefactos y congelación del sistema]"}`,
      `- **Notificación simultánea (ventanilla única NIS2/RGPD):** ${isEx ? "Se informa para coordinación con ENISA/AEPD si procediera." : "[Indicar si hay brecha RGPD/NIS2 asociada]"}`,
    ].join("\n");
  }

  // sandbox_plan
  const isEx = mode === "example";
  return [
    `# Mini Sandbox Plan — Solicitud Espacio Controlado de Pruebas (SEDIA / AESIA)`,
    ``,
    disclaimer,
    ``,
    `> **Canal oficial:** Presentación telemática en la **Sede Electrónica del Ministerio para la Transformación Digital y de la Función Pública** (https://sede.digital.gob.es) únicamente durante ventanas de **convocatoria oficial publicada en el BOE**.`,
    ``,
    `## 1. Solicitante y Proyecto`,
    `- **Entidad solicitante:** ${org} (${isEx ? "PYME establecida en España" : "[PYME / Startup / Gran empresa establecida en España]"})`,
    `- **Contacto del proyecto:** ${contact}`,
    `- **Sistema de IA propuesto:** ${sys} (${ver})`,
    `- **Categoría RIA estimada:** ${isEx ? "Alto Riesgo — Anexo III.4.b (Gestión de empleo y promoción)" : "[Alto Riesgo Anexo III / GPAI]"}`,
    ``,
    `## 2. Madurez Técnica y Objetivos del Ensayo`,
    `- **Nivel de madurez actual:** ${isEx ? "Prototipo funcional pre-producción (TRL 7) con 12 checklists AESIA autoevaluados al 68%." : "[Estado actual: MVP / Pre-producción / Piloto controlado]"}`,
    `- **Objetivos regulatorios a validar en el Sandbox:**`,
    `  1. ${isEx ? "Validar el umbral aceptable de equidad interseccional (Art. 10) con datos anonimizados y sintéticos." : "[Objetivo regulatorio 1 — ej. Art. 10 gobernanza de datos]"}`,
    `  2. ${isEx ? "Contrastar el diseño de explicabilidad SHAP y el control anti-sesgo de automatización en HMI (Arts. 13 y 14)." : "[Objetivo regulatorio 2 — ej. Art. 13/14 transparencia y supervisión]"}`,
    `  3. ${isEx ? "Validar la estructura del Anexo IV simplificado para pymes antes del Registro UE." : "[Objetivo regulatorio 3 — ej. Documentación técnica Anexo IV]"}`,
    ``,
    `## 3. Alcance Temporal, Salvaguardas y Mitigación de Riesgos`,
    `- **Duración propuesta:** ${isEx ? "6 meses (Fase 1: preparación y datos; Fase 2: pruebas controladas sin efectos vinculantes reales; Fase 3: informe final)." : "[Ej. 6 meses divididos en fases]"}`,
    `- **Protección de datos (RGPD / Art. 4 bis):** ${isEx ? "Uso exclusivo de datasets sintéticos y anonimizados; ninguna decisión real sobre empleados durante el ensayo." : "[Medidas RGPD, base jurídica y salvaguardas para participantes]"}`,
    `- **Criterio de parada inmediata:** ${isEx ? "Suspensión automática si cualquier métrica de disparidad supera 0.05 o ante incidencia de seguridad." : "[Umbrales que detienen la prueba]"}`,
  ].join("\n");
}

export function buildFullDossierMarkdown(
  answers: NotificationAnswers,
  verdict: NotificationVerdict,
  meta: NotificationMeta,
  mode: TemplateRenderMode
): string {
  const today = new Date().toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const targetCards = AGENCY_DIRECTORY.filter((ag) => verdict.targetAgencies.includes(ag.id));

  const lines: string[] = [
    `# Dossier de Notificación y Registro RIA (AESIA · SEDIA · UE)`,
    ``,
    `- **Fecha:** ${today}`,
    `- **Plataforma:** europa.fenix.ninja (100% privado en navegador)`,
    `- **Sistema:** ${meta.systemName.trim() || (mode === "example" ? EXAMPLE_META.systemName : "[NOMBRE_DEL_SISTEMA]")} (${meta.version.trim() || (mode === "example" ? EXAMPLE_META.version : "[v1.0.0]")})`,
    `- **Organización:** ${meta.organization.trim() || (mode === "example" ? EXAMPLE_META.organization : "[EMPRESA]")}`,
    `- **Veredicto:** **${verdict.badge}**`,
    `- **Plazo / Horizonte:** ${verdict.deadline}`,
    ``,
    `> **Aviso orientativo:** Este dossier se genera a partir de tus respuestas locales y las guías oficiales AESIA/SEDIA (v2.0). No sustituye asesoramiento jurídico vinculante ni constituye plantilla oficial.`,
    ``,
    `## 1. Resumen Ejecutivo`,
    `**${verdict.headline}**`,
    ``,
    verdict.summary,
    ``,
    `### Qué SÍ debes enviar / tramitar`,
    ...verdict.sendList.map((s) => `- ${s}`),
    ``,
    `### Qué NO debes enviar de oficio (custodia interna)`,
    ...verdict.keepInternalList.map((s) => `- ${s}`),
    ``,
    `### Disparadores futuros en producción (*Ex post*)`,
    ...verdict.exPostTriggers.map((s) => `- ${s}`),
    ``,
  ];

  if (targetCards.length > 0) {
    lines.push(`## 2. Agencias y Enlaces Oficiales Verificados`, ``);
    for (const ag of targetCards) {
      lines.push(`### ${ag.shortName} — ${ag.fullName}`);
      lines.push(`- **Estado:** ${ag.statusTag} · ${ag.authRequired}`);
      for (const l of ag.links) {
        lines.push(`- **${l.label}:** ${l.url}${l.note ? ` *(${l.note})*` : ""}`);
      }
      if (ag.contactEmail) lines.push(`- **Contacto:** ${ag.contactEmail}`);
      lines.push(`- **Alerta anti-error:** ${ag.whatNotToSend}`);
      lines.push(``);
    }
  }

  lines.push(`## 3. Plantillas y Ejemplos Aplicables a tu Caso`, ``);
  for (const tid of verdict.recommendedTemplates) {
    lines.push(`---`, ``, buildTemplateMarkdown(tid, mode, meta), ``);
  }

  lines.push(`---`, `*Generado localmente sin envío de datos a terceros — europa.fenix.ninja*`);
  return lines.join("\n");
}
