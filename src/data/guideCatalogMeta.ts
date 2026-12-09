export type GuideMissionId = "tech" | "legal" | "urgent";

export interface GuideCatalogMeta {
  shortTitle: string;
  impactTag: string;
  hook: string;
  whyItMatters: string;
  missions: GuideMissionId[];
}

export const GUIDE_CATALOG_META: Record<string, GuideCatalogMeta> = {
  "01": {
    shortTitle: "Pirámide de Riesgo y Trampa del Art. 25",
    impactTag: "TRAMPA ART. 25",
    hook: "Evita heredar obligaciones de fabricante al poner tu marca o ajustar un modelo de terceros.",
    whyItMatters: "Saber qué prohíbe el Art. 5 y cuándo te reclasificas como Proveedor te ahorra meses de retrabajo antes de firmar contratos o lanzar producto.",
    missions: ["legal", "urgent"],
  },
  "02": {
    shortTitle: "Los 5 Casos Reales del Sandbox Español",
    impactTag: "5 CASOS REALES",
    hook: "Biometría en oficina, RRHH, ayudas públicas, medicina y policía aterrizados sin teoría.",
    whyItMatters: "Con estos 5 patrones clasificas cualquier proyecto de tu empresa en una reunión en menos de un minuto y sabes si necesitas Organismo Notificado o FRIA.",
    missions: ["legal", "tech"],
  },
  "03": {
    shortTitle: "Evaluación de Conformidad y Marcado CE",
    impactTag: "MARCADO CE",
    hook: "Cómo llegar al sello europeo, Declaración UE y Registro sin congelar ventas enterprise.",
    whyItMatters: "Cuando un gran cliente te pida conformidad del Anexo VI o VII, tener este recorrido dominado convierte el compliance en ventaja comercial.",
    missions: ["legal"],
  },
  "04": {
    shortTitle: "Calidad sin Burocracia (Art. 17)",
    impactTag: "SGC // ISO",
    hook: "Integra el RIA en tu ISO 9001 o flujos Git/CI-CD sin duplicar papeles ni frenar sprints.",
    whyItMatters: "Aplica el principio de proporcionalidad para startups y pymes demostrando control de cambios, datos y versiones ante clientes e inversores.",
    missions: ["legal", "tech"],
  },
  "05": {
    shortTitle: "Gestión de Riesgos Continua (Art. 9)",
    impactTag: "MATRIZ 5×5",
    hook: "Elimina riesgos por diseño antes de recurrir a avisos en el manual y controla tu riesgo residual.",
    whyItMatters: "Una matriz estática el día del lanzamiento suspende auditorías; aquí ves cómo mantener el riesgo vivo y medible frente a dirección y legal.",
    missions: ["legal", "urgent"],
  },
  "06": {
    shortTitle: "Supervisión Humana Real (Art. 14)",
    impactTag: "ANTI-SESGO UI",
    hook: "Diseña interfaces donde el humano mande de verdad y activa un kill-switch seguro.",
    whyItMatters: "Pulsar 'aceptar' a todo es sesgo de automatización. Aprende a exigir doble verificación en biometría y controles HITL auditables.",
    missions: ["tech", "legal"],
  },
  "07": {
    shortTitle: "Datos, Gobernanza y Variables Proxy",
    impactTag: "SESGOS ART. 10",
    hook: "Quitar 'género' o 'edad' del CSV no elimina la discriminación si hay proxies ocultos.",
    whyItMatters: "Domina el linaje de datasets, partición limpia y la excepción del Art. 10.5 para auditar sesgos con datos sensibles bajo salvaguardas.",
    missions: ["tech", "urgent"],
  },
  "08": {
    shortTitle: "Transparencia, Chatbots y Deepfakes",
    impactTag: "ARTS. 13 & 50",
    hook: "Separa las Instrucciones de Uso B2B de las alertas obligatorias en chatbots e IA generativa.",
    whyItMatters: "Si lanzas asistentes conversacionales o contenido sintético en Europa, aquí tienes las reglas exactas de aviso y marcado legible por máquina.",
    missions: ["legal", "urgent"],
  },
  "09": {
    shortTitle: "Precisión y Métricas que Pasan Auditoría",
    impactTag: "DRIFT & F1",
    hook: "Por qué presumir de un 95% de accuracy global se cae en diez segundos ante un auditor.",
    whyItMatters: "Elige métricas por impacto real (falsos negativos, subgrupos), vigila el data drift en producción y crea benchmarks reproducibles para LLMs.",
    missions: ["tech"],
  },
  "10": {
    shortTitle: "Solidez Técnica y Tolerancia a Fallos",
    impactTag: "FAIL-SAFE",
    hook: "Haz que tu modelo sepa decir 'no estoy seguro' y escalar a humano ante entradas corruptas.",
    whyItMatters: "Evita decisiones absurdas con falsa confianza, frena bucles de retroalimentación sesgados y diseña planes de respaldo deterministas.",
    missions: ["tech"],
  },
  "11": {
    shortTitle: "Ciberseguridad Específica de IA",
    impactTag: "PROMPT INJECTION",
    hook: "Defiende datasets, pesos y agentes LLM frente a poisoning, ataques adversarios y fugas RAG.",
    whyItMatters: "Un firewall clásico no protege el cerebro de tu IA. Dominar esta capa te sitúa en el 1% de perfiles que unen seguridad clásica e IA.",
    missions: ["tech", "urgent"],
  },
  "12": {
    shortTitle: "Logs Automáticos vs. Derecho al Olvido",
    impactTag: "CHOQUE RGPD",
    hook: "Conserva registros inmutables 6 meses sin chocar frontalmente con el borrado del RGPD.",
    whyItMatters: "Resuelve con pseudonimización y trazabilidad de versiones la eterna pelea entre DevOps y Legal antes de cualquier reclamación.",
    missions: ["tech", "legal", "urgent"],
  },
  "13": {
    shortTitle: "Vigilancia Poscomercialización (Art. 72)",
    impactTag: "MLOPS VIVO",
    hook: "El lanzamiento no es la meta: monitoriza rendimiento real, quejas e interacciones en vivo.",
    whyItMatters: "Conecta la telemetría de producción con tu análisis de riesgos para detectar degradación antes de que derive en retirada o sanción.",
    missions: ["tech", "legal"],
  },
  "14": {
    shortTitle: "Incidentes Graves y Preservación Forense",
    impactTag: "PLAZOS 2/10/15D",
    hook: "Domina los plazos críticos y evita destruir pruebas forenses al redesplegar tras un fallo.",
    whyItMatters: "Cuando algo falla gravemente en producción no hay tiempo de improvisar: este protocolo protege a tu empresa y a tu equipo bajo presión.",
    missions: ["legal", "urgent"],
  },
  "15": {
    shortTitle: "Documentación Técnica como Código",
    impactTag: "DOCS AS CODE",
    hook: "Custodia tu expediente Anexo IV durante 10 años versionándolo en Git dentro de CI/CD.",
    whyItMatters: "Lo que no está documentado legalmente no existe. Automatiza model cards y evidencias para ahorrar cientos de horas de Word obsoleto.",
    missions: ["tech", "legal"],
  },
  "16": {
    shortTitle: "Método L1–L9 para los 12 Checklists",
    impactTag: "ESCALA L1–L9",
    hook: "Fotografía tu madurez real en 508 medidas y descubre controles L7 que ya tienes hechos.",
    whyItMatters: "Convierte medio millar de requisitos en un plan de acción priorizado para pedir presupuesto con datos y medir avance sprint a sprint.",
    missions: ["legal", "tech"],
  },
};
