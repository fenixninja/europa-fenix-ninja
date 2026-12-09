import {
  CHECKLIST_STORAGE_KEY,
  RADAR_AXES,
  computeLiveRadarScores,
  readGuideProgressMap,
} from "./radarProgress";
import { formatFocusTime, getAllFocusBreakdown } from "./useFocusTimer";

/**
 * Generates and downloads a complete, unified Executive Report (.md)
 * combining Radar scores, mastered modules, evaluated checklists,
 * flagged blind spots, and real Focus Time — 100% client-side.
 */
export function downloadExecutiveReportMd(): void {
  const { values } = computeLiveRadarScores();
  const guideMap = readGuideProgressMap();
  const masteredGuides = Object.entries(guideMap)
    .filter(([, r]) => r?.mastered)
    .map(([num]) => num)
    .sort();

  let checklistCount = 0;
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, { maturity?: string }>;
      checklistCount = Object.values(parsed).filter((v) => Boolean(v?.maturity)).length;
    }
  } catch {
    // Ignore
  }

  let affectedAlerts = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("europa_fenix_") && k.includes("alerts")) {
        const parsed = JSON.parse(localStorage.getItem(k) || "{}") as Record<string, string>;
        affectedAlerts += Object.values(parsed).filter((v) => v === "affected").length;
      }
    }
  } catch {
    // Ignore
  }

  let notificationNote = "Sin evaluar todavía (/herramientas/notificacion)";
  try {
    const rawNotif = localStorage.getItem("fenix_ria_notification_v1");
    if (rawNotif) {
      const parsedNotif = JSON.parse(rawNotif) as { badge?: string; deadline?: string };
      if (parsedNotif?.badge) {
        notificationNote = `${parsedNotif.badge}${parsedNotif.deadline ? ` (${parsedNotif.deadline})` : ""}`;
      }
    }
  } catch {
    // Ignore
  }

  const focus = getAllFocusBreakdown();
  const pageFocusTotal = focus.scopes
    .filter((s) => s.scopeKey.startsWith("page:"))
    .reduce((acc, s) => acc + s.seconds, 0);

  const avgScore = Math.round(
    RADAR_AXES.reduce((acc, ax) => acc + (values[ax.id] || 0), 0) / RADAR_AXES.length
  );

  const sortedAxes = [...RADAR_AXES].sort((a, b) => (values[a.id] || 0) - (values[b.id] || 0));
  const topGap = sortedAxes[0];

  const today = new Date().toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const md = [
    `# Informe Ejecutivo de Cumplimiento EU AI Act`,
    ``,
    `- **Fecha:** ${today}`,
    `- **Plataforma:** europa.fenix.ninja (100% privado en navegador)`,
    `- **Madurez Global del Radar:** ${avgScore}%`,
    `- **Brecha #1 Prioritaria:** ${topGap.label} (${topGap.shortRef}) — ${values[topGap.id] || 0}%`,
    `- **Módulos dominados:** ${masteredGuides.length} / 16${masteredGuides.length ? ` (${masteredGuides.join(", ")})` : ""}`,
    `- **Medidas evaluadas (Checklists L1–L9):** ${checklistCount} / 508`,
    `- **Puntos ciegos marcados como "Me afecta":** ${affectedAlerts}`,
    `- **Estado de Notificación / Registro (AESIA · UE):** ${notificationNote}`,
    `- **Tiempo total de foco registrado:** ${formatFocusTime(pageFocusTotal)}`,
    ``,
    `## Desglose por Pilar del Radar RIA`,
    ``,
    `| Pilar | Referencia | Madurez |`,
    `| :--- | :--- | :---: |`,
    ...RADAR_AXES.map((ax) => `| ${ax.label} | ${ax.shortRef} | ${values[ax.id] || 0}% |`),
    ``,
    `## Recomendación Inmediata`,
    `1. Priorizar el cierre de la brecha **${topGap.label} (${topGap.shortRef})** antes de pasar a auditoría.`,
    `2. Completar las medidas pendientes en el Autoevaluador de los 12 Checklists (/herramientas/checklists).`,
    `3. Revisar las lagunas de LLMs, RAG y RGPD en /puntos-ciegos.`,
    ``,
    `---`,
    `*Generado localmente sin envío de datos a terceros — europa.fenix.ninja*`,
  ].join("\n");

  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "informe-ejecutivo-eu-ai-act.md";
  link.click();
  URL.revokeObjectURL(url);
}
