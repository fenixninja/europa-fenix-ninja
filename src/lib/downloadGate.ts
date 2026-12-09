/**
 * DownloadGate abstraction layer (K_seguridad / R-SEC-01).
 *
 * Modes:
 *  - "open": Direct static download from /downloads/* (GitHub Pages Phases 1-3).
 *  - "auth": Requires prior user registration/login and requests a signed URL from
 *            an external provider (Supabase Storage / Cloudflare Worker + R2) in Phase 4.
 */

import { getDownloadById, type DownloadAsset } from "../data/downloads";

export type DownloadGateMode = "open" | "auth";

export const DOWNLOAD_GATE_MODE: DownloadGateMode =
  (import.meta.env.PUBLIC_DOWNLOAD_GATE_MODE as DownloadGateMode) === "auth"
    ? "auth"
    : "open";

export interface AuthDownloadRequest {
  assetId: string;
  email: string;
  name?: string;
}

export interface DownloadResolution {
  allowed: boolean;
  mode: DownloadGateMode;
  url?: string;
  asset?: DownloadAsset;
  reason?: string;
}

export function resolveDownload(assetId: string): DownloadResolution {
  const asset = getDownloadById(assetId);
  if (!asset) {
    return { allowed: false, mode: DOWNLOAD_GATE_MODE, reason: "Asset no encontrado" };
  }
  if (DOWNLOAD_GATE_MODE === "open") {
    return { allowed: true, mode: "open", url: asset.path, asset };
  }
  return {
    allowed: false,
    mode: "auth",
    asset,
    reason: "Registro previo requerido para autorizar la descarga.",
  };
}

/**
 * Placeholder hook for Phase 4 (Supabase / Cloudflare R2 signed URLs).
 */
export async function requestAuthorizedDownload(
  req: AuthDownloadRequest
): Promise<DownloadResolution> {
  const asset = getDownloadById(req.assetId);
  if (!asset) {
    return { allowed: false, mode: DOWNLOAD_GATE_MODE, reason: "Asset no encontrado" };
  }
  if (DOWNLOAD_GATE_MODE === "open") {
    return { allowed: true, mode: "open", url: asset.path, asset };
  }
  // Phase 4 integration point: call signed-URL endpoint here.
  return {
    allowed: false,
    mode: "auth",
    asset,
    reason: "Proveedor de autenticación pendiente de activar en Fase Final.",
  };
}
