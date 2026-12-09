export const RADAR_EXPRESS_STORAGE_KEY = "europa_fenix_radar_express_v1";
export const GUIDE_PROGRESS_STORAGE_KEY = "europa_fenix_guide_progress_v1";
export const CHECKLIST_STORAGE_KEY = "europa_fenix_checklists_v1";

export interface GuideProgressRecord {
  score?: number;
  total?: number;
  mastered?: boolean;
  audioDone?: boolean;
  readDone?: boolean;
  updatedAt?: string;
}

export interface RadarAxisDef {
  id: string;
  label: string;
  shortRef: string;
  href: string;
  guideNums: string[];
  checklistIds: string[];
  expressQuestion: string;
}

export const RADAR_AXES: RadarAxisDef[] = [
  {
    id: "riesgos",
    label: "Riesgos",
    shortRef: "Art. 9",
    href: "/herramientas/matriz-riesgos",
    guideNums: ["01", "02", "03", "04", "05", "16"],
    checklistIds: ["gestion-de-riesgos", "gestion-de-calidad"],
    expressQuestion: "¿Tenéis clasificados vuestros sistemas de IA y un análisis de riesgos vivo (Art. 9) con controles medibles?",
  },
  {
    id: "datos",
    label: "Datos",
    shortRef: "Art. 10",
    href: "/guias/07-guia-de-datos-y-gobernanza-de-datos",
    guideNums: ["07"],
    checklistIds: ["gobernanza-del-dato"],
    expressQuestion: "¿Documentáis el linaje de vuestros datasets y auditáis sesgos o variables proxy antes de entrenar/desplegar?",
  },
  {
    id: "transparencia",
    label: "Transparencia",
    shortRef: "Arts. 13/50",
    href: "/guias/08-guia-transparencia",
    guideNums: ["08"],
    checklistIds: ["transparencia"],
    expressQuestion: "¿Avisáis claramente cuando el usuario interactúa con IA/chatbots y entregáis Instrucciones de Uso claras?",
  },
  {
    id: "supervision",
    label: "Supervisión",
    shortRef: "Art. 14",
    href: "/guias/06-guia-vigilancia-humana",
    guideNums: ["06"],
    checklistIds: ["supervision-humana"],
    expressQuestion: "¿Pueden vuestros operadores entender límites, revertir decisiones de la IA y activar una parada segura?",
  },
  {
    id: "ciberseguridad",
    label: "Ciber IA",
    shortRef: "Art. 15",
    href: "/guias/11-guia-ciberseguridad",
    guideNums: ["09", "10", "11"],
    checklistIds: ["precision", "solidez", "ciberseguridad"],
    expressQuestion: "¿Protegéis modelos/LLMs frente a prompt injection, poisoning, drift y entradas corruptas con fallbacks?",
  },
  {
    id: "logs",
    label: "Logs & Inc.",
    shortRef: "Arts. 12/73",
    href: "/herramientas/plazos",
    guideNums: ["12", "13", "14", "15"],
    checklistIds: ["registros", "vigilancia-poscomercializacion", "gestion-de-incidentes", "documentacion-tecnica"],
    expressQuestion: "¿Conserváis logs trazables (≥6 meses), documentación técnica versionada y protocolo de incidentes 2/10/15 días?",
  },
];

export function getAxisForGuide(guideNumber: string): RadarAxisDef {
  return RADAR_AXES.find((ax) => ax.guideNums.includes(guideNumber)) || RADAR_AXES[0];
}

export function readGuideProgressMap(): Record<string, GuideProgressRecord> {
  try {
    const raw = localStorage.getItem(GUIDE_PROGRESS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, GuideProgressRecord>) : {};
  } catch {
    return {};
  }
}

export function updateGuideProgress(guideNumber: string, patch: Partial<GuideProgressRecord>): GuideProgressRecord {
  const map = readGuideProgressMap();
  const prev = map[guideNumber] || {};
  const next: GuideProgressRecord = {
    ...prev,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  map[guideNumber] = next;
  try {
    localStorage.setItem(GUIDE_PROGRESS_STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent("guide-progress-updated"));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function readExpressRadar(): Record<string, number> | null {
  try {
    const raw = localStorage.getItem(RADAR_EXPRESS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, number>;
    return Object.keys(parsed).length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveExpressRadar(values: Record<string, number>): void {
  try {
    localStorage.setItem(RADAR_EXPRESS_STORAGE_KEY, JSON.stringify(values));
    window.dispatchEvent(new CustomEvent("guide-progress-updated"));
  } catch {
    // Ignore storage errors
  }
}

export function computeLiveRadarScores(): { values: Record<string, number>; hasData: boolean; hasExpress: boolean } {
  const express = readExpressRadar();
  const gMap = readGuideProgressMap();
  let cMap: Record<string, { maturity?: string }> = {};
  try {
    const cRaw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    cMap = cRaw ? (JSON.parse(cRaw) as Record<string, { maturity?: string }>) : {};
  } catch {
    cMap = {};
  }

  let hasData = Boolean(express);
  const values: Record<string, number> = {};

  for (const axis of RADAR_AXES) {
    const expressBase = express && typeof express[axis.id] === "number" ? express[axis.id] : 0;

    // Guide progress contribution (audio + reading + quiz mastery)
    let guidePoints = 0;
    for (const num of axis.guideNums) {
      const rec = gMap[num];
      if (!rec) continue;
      if (rec.audioDone) guidePoints += 0.2;
      if (rec.readDone) guidePoints += 0.3;
      if (rec.mastered) guidePoints += 0.5;
    }
    const guideRatio = axis.guideNums.length ? Math.min(1, guidePoints / axis.guideNums.length) : 0;
    const guideBonus = Math.round(guideRatio * (express ? 25 : 65));

    // Checklist contribution
    const matchingRows = Object.entries(cMap).filter(([rowId, st]) => {
      if (!st?.maturity) return false;
      return axis.checklistIds.some((cid) => rowId.startsWith(cid));
    });
    const checklistBonus = Math.min(express ? 20 : 35, matchingRows.length * 4);

    const score = Math.min(100, Math.round(expressBase + guideBonus + checklistBonus));
    if (score > 0) hasData = true;
    values[axis.id] = score;
  }

  return { values, hasData, hasExpress: Boolean(express) };
}
