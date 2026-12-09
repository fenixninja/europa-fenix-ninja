import manifest from "./generated/downloads_manifest.json";

export interface DownloadAsset {
  id: string;
  kind: "pdf" | "checklist" | "example";
  title: string;
  filename: string;
  path: string;
  size_kb: number;
  guide_num: string;
  category: string;
  license: string;
}

export const DOWNLOADS: DownloadAsset[] = manifest as DownloadAsset[];

export function getDownloadById(id: string): DownloadAsset | undefined {
  return DOWNLOADS.find((d) => d.id === id);
}
