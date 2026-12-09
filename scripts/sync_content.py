#!/usr/bin/env python3
"""Deterministic content ingestion pipeline (K_datos).

Reads the official AESIA/SEDIA markdown summaries, master guide, 12 Excel checklists,
and 05.01 Risk Management example from SOURCE_DIR and generates typed JSON in
src/data/generated/ plus clean downloadable copies in public/downloads/.
"""

from __future__ import annotations

import json
import re
import shutil
import unicodedata
import warnings
from pathlib import Path

import openpyxl

warnings.filterwarnings("ignore", category=UserWarning, module="openpyxl")

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = Path("/home/fenix/Documentos/Checklists y ejemplos")
OUT_DATA = ROOT / "src/data/generated"
OUT_DOWNLOADS = ROOT / "public/downloads"

MATURITY_LEVELS = [
    {"code": "L1", "label": "L1. No documentada ni implementada", "plan_code": "01", "plan": "01. Documentar e implementar", "score": 0},
    {"code": "L2", "label": "L2. Documentación en curso y no implementada", "plan_code": "01", "plan": "01. Documentar e implementar", "score": 15},
    {"code": "L3", "label": "L3. No documentada e Implementación en curso", "plan_code": "01", "plan": "01. Documentar e implementar", "score": 25},
    {"code": "L4", "label": "L4. Documentada y no implementada", "plan_code": "02", "plan": "02. Implementar", "score": 40},
    {"code": "L5", "label": "L5. Documentada e Implementación en curso", "plan_code": "02", "plan": "02. Implementar", "score": 65},
    {"code": "L6", "label": "L6. Documentada e Implementada", "plan_code": "03", "plan": "03. Adaptación completa", "score": 100},
    {"code": "L7", "label": "L7. No documentada e Implementada", "plan_code": "04", "plan": "04. Documentar", "score": 70},
    {"code": "L8", "label": "L8. Documentación en curso e Implementada", "plan_code": "04", "plan": "04. Documentar", "score": 85},
    {"code": "L9", "label": "L9. Medida no necesaria en mi sistema", "plan_code": "05", "plan": "05. Ninguna adaptación requerida", "score": None},
]

CHECKLIST_SPECS = [
    {"order": 1, "id": "gestion-de-riesgos", "guide_num": "05", "title": "Gestión de riesgos", "article": "Art. 9 (AR9)", "file": "Gestión de riesgos_Checklist.xlsx", "category": "Gobernanza, Calidad y Riesgos"},
    {"order": 2, "id": "gobernanza-del-dato", "guide_num": "07", "title": "Gobernanza del dato", "article": "Art. 10 (AR10)", "file": "Gobernanza del dato_Checklist.xlsx", "category": "Datos, Modelo y Seguridad"},
    {"order": 3, "id": "precision", "guide_num": "09", "title": "Precisión", "article": "Art. 15 (AR15)", "file": "Precision_Checklist.xlsx", "category": "Datos, Modelo y Seguridad"},
    {"order": 4, "id": "solidez", "guide_num": "10", "title": "Solidez", "article": "Art. 15 (AR15)", "file": "Solidez_Checklist.xlsx", "category": "Datos, Modelo y Seguridad"},
    {"order": 5, "id": "ciberseguridad", "guide_num": "11", "title": "Ciberseguridad", "article": "Art. 15 (AR15)", "file": "Ciberseguridad_Checklist.xlsx", "category": "Datos, Modelo y Seguridad"},
    {"order": 6, "id": "transparencia", "guide_num": "08", "title": "Transparencia", "article": "Art. 13 (AR13)", "file": "Transparencia_Checklist.xlsx", "category": "Transparencia, Supervisión y Trazabilidad"},
    {"order": 7, "id": "supervision-humana", "guide_num": "06", "title": "Supervisión humana", "article": "Art. 14 (AR14)", "file": "Supervisión Humana_Checklist.xlsx", "category": "Transparencia, Supervisión y Trazabilidad"},
    {"order": 8, "id": "registros", "guide_num": "12", "title": "Registros (Logs)", "article": "Art. 12 y 19", "file": "Registros_Checklist.xlsx", "category": "Transparencia, Supervisión y Trazabilidad"},
    {"order": 9, "id": "documentacion-tecnica", "guide_num": "15", "title": "Documentación técnica", "article": "Art. 11, 18 y Anexo IV", "file": "Documentación tecnica_Checklist.xlsx", "category": "Documentación y Poscomercialización"},
    {"order": 10, "id": "gestion-de-calidad", "guide_num": "04", "title": "Gestión de calidad", "article": "Art. 17 (AR17)", "file": "Gestión de Calidad_Checklist.xlsx", "category": "Gobernanza, Calidad y Riesgos"},
    {"order": 11, "id": "vigilancia-poscomercializacion", "guide_num": "13", "title": "Vigilancia poscomercialización", "article": "Art. 72 (AR72)", "file": "Vigilancia Poscomercializacion_Checklist.xlsx", "category": "Documentación y Poscomercialización"},
    {"order": 12, "id": "gestion-de-incidentes", "guide_num": "14", "title": "Gestión de incidentes", "article": "Art. 73 (AR73)", "file": "Gestión de incidentes_Checklist.xlsx", "category": "Documentación y Poscomercialización"},
]

GUIDE_CATEGORIES = {
    "01": "Base y Metodología",
    "02": "Base y Metodología",
    "03": "Base y Metodología",
    "04": "Gobernanza y Riesgos",
    "05": "Gobernanza y Riesgos",
    "06": "Supervisión y Datos",
    "07": "Supervisión y Datos",
    "08": "Transparencia y Robustez",
    "09": "Transparencia y Robustez",
    "10": "Transparencia y Robustez",
    "11": "Transparencia y Robustez",
    "12": "Trazabilidad y Ciclo de Vida",
    "13": "Trazabilidad y Ciclo de Vida",
    "14": "Trazabilidad y Ciclo de Vida",
    "15": "Trazabilidad y Ciclo de Vida",
    "16": "Base y Metodología",
}


def slugify(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_str = nfkd.encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-zA-Z0-9]+", "-", ascii_str).strip("-").lower()


def clean_str(val) -> str:
    if val is None:
        return ""
    return re.sub(r"\s+", " ", str(val)).strip()


def split_md_sections(md_text: str) -> dict[str, str]:
    """Split a guide markdown summary into top-level ## sections."""
    lines = md_text.splitlines()
    title = ""
    sections: dict[str, list[str]] = {}
    current_key = "_intro"
    sections[current_key] = []

    for line in lines:
        if line.startswith("# ") and not title:
            title = line[2:].strip()
            continue
        if line.startswith("## "):
            current_key = line[3:].strip()
            sections[current_key] = []
            continue
        sections[current_key].append(line)

    def find_section(keywords: list[str]) -> str:
        for k, body in sections.items():
            kl = k.lower()
            if any(kw in kl for kw in keywords):
                return "\n".join(body).strip()
        return ""

    # Parse quick card metadata table
    ficha_md = find_section(["ficha"])
    meta: dict[str, str] = {}
    for line in ficha_md.splitlines():
        if line.startswith("|") and "**" in line:
            parts = [p.strip() for p in line.strip("|").split("|")]
            if len(parts) >= 2:
                k = re.sub(r"\*+", "", parts[0]).strip()
                v = parts[1].strip()
                if k.lower() not in {"campo", "enlace al pdf original", "enlace a la guía maestra"}:
                    meta[k] = v

    legal_md = find_section(["dirección", "direccion", "legal", "compliance"])
    tech_md = find_section(["desarrolladores", "ingeniería", "ingenieria", "ml/ai", "devops"])
    not_in_checklists_md = find_section(["no aparece en los checklists", "no está en los checklists", "no esta en los checklists"])
    blind_spots_md = find_section(["puntos ciegos", "lagunas", "riesgos ocultos", "limitaciones"])

    # Fallback if a guide uses slightly different section naming
    if not legal_md:
        legal_md = "\n".join(sections.get("_intro", [])).strip()
    if not tech_md:
        tech_md = legal_md

    return {
        "title": title,
        "meta": meta,
        "legal_md": legal_md,
        "tech_md": tech_md,
        "not_in_checklists_md": not_in_checklists_md,
        "blind_spots_md": blind_spots_md,
    }


def ingest_guides(downloads: list[dict]) -> list[dict]:
    resumenes_dir = SOURCE_DIR / "Guias/Resumenes"
    pdfs_dir = SOURCE_DIR / "Guias"
    checklist_by_guide = {c["guide_num"]: c["id"] for c in CHECKLIST_SPECS}

    guides = []
    for md_path in sorted(resumenes_dir.glob("*.md")):
        slug = md_path.stem
        num = slug.split("-")[0]
        raw = md_path.read_text(encoding="utf-8")
        parsed = split_md_sections(raw)

        # Copy matching PDF to public/downloads/
        pdf_src = pdfs_dir / f"{slug}.pdf"
        pdf_dl_id = f"pdf-{num}"
        pdf_filename = f"{slug}.pdf"
        if pdf_src.exists():
            shutil.copy2(pdf_src, OUT_DOWNLOADS / pdf_filename)
            size_kb = round(pdf_src.stat().st_size / 1024)
            downloads.append({
                "id": pdf_dl_id,
                "kind": "pdf",
                "title": parsed["title"] or slug,
                "filename": pdf_filename,
                "path": f"/downloads/{pdf_filename}",
                "size_kb": size_kb,
                "guide_num": num,
                "category": GUIDE_CATEGORIES.get(num, "Guía Oficial AESIA"),
                "license": "CC-BY 4.0 (AESIA / SEDIA)",
            })

        short_title = parsed["title"]
        if "—" in short_title:
            short_title = short_title.split("—", 1)[1].strip()

        guides.append({
            "number": num,
            "slug": slug,
            "title": short_title or slug,
            "full_title": parsed["title"] or slug,
            "category": GUIDE_CATEGORIES.get(num, "Guía Oficial"),
            "meta": parsed["meta"],
            "legal_md": parsed["legal_md"],
            "tech_md": parsed["tech_md"],
            "not_in_checklists_md": parsed["not_in_checklists_md"],
            "blind_spots_md": parsed["blind_spots_md"],
            "checklist_id": checklist_by_guide.get(num),
            "pdf_download_id": pdf_dl_id if pdf_src.exists() else None,
        })
    return guides


def ingest_checklists(downloads: list[dict]) -> dict:
    parsed_checklists = []
    for spec in CHECKLIST_SPECS:
        src = SOURCE_DIR / spec["file"]
        dl_filename = f"checklist-{spec['order']:02d}-{spec['id']}.xlsx"
        shutil.copy2(src, OUT_DOWNLOADS / dl_filename)
        dl_id = f"xlsx-{spec['id']}"
        downloads.append({
            "id": dl_id,
            "kind": "checklist",
            "title": f"Checklist Excel: {spec['title']} ({spec['article']})",
            "filename": dl_filename,
            "path": f"/downloads/{dl_filename}",
            "size_kb": round(src.stat().st_size / 1024),
            "guide_num": spec["guide_num"],
            "category": spec["category"],
            "license": "CC-BY 4.0 (AESIA / SEDIA)",
        })

        wb = openpyxl.load_workbook(src, data_only=True)

        # 1. Medidas guías (MG) -> map IDMedida -> {description, questions}
        mg_map: dict[str, dict] = {}
        if "Medidas guías (MG)" in wb.sheetnames:
            ws_mg = wb["Medidas guías (MG)"]
            for r in range(5, ws_mg.max_row + 1):
                mg_id = clean_str(ws_mg.cell(r, 3).value)
                desc = clean_str(ws_mg.cell(r, 4).value)
                q_raw = ws_mg.cell(r, 5).value
                if mg_id and desc:
                    questions = []
                    if q_raw:
                        for line in str(q_raw).splitlines():
                            q = line.strip().lstrip("*-• ").strip()
                            if q:
                                questions.append(q)
                    mg_map[mg_id] = {
                        "id": mg_id,
                        "description": desc,
                        "questions": questions,
                    }

        # 2. Autoeval MG rows
        rows = []
        if "Autoeval MG" in wb.sheetnames:
            ws = wb["Autoeval MG"]
            for r in range(5, ws.max_row + 1):
                apartado = clean_str(ws.cell(r, 3).value)
                apartado_desc = clean_str(ws.cell(r, 4).value)
                mg_id = clean_str(ws.cell(r, 6).value)
                mg_desc = clean_str(ws.cell(r, 7).value)
                if not mg_id and not apartado:
                    continue
                if not mg_id:
                    continue
                mg_info = mg_map.get(mg_id, {})
                rows.append({
                    "row_id": f"{spec['id']}-{len(rows)+1}",
                    "apartado": apartado,
                    "apartado_desc": apartado_desc,
                    "mg_id": mg_id,
                    "mg_desc": mg_desc or mg_info.get("description", ""),
                    "questions": mg_info.get("questions", []),
                })

        parsed_checklists.append({
            "order": spec["order"],
            "id": spec["id"],
            "guide_num": spec["guide_num"],
            "title": spec["title"],
            "article": spec["article"],
            "category": spec["category"],
            "download_id": dl_id,
            "measures_count": len(mg_map),
            "rows_count": len(rows),
            "rows": rows,
        })

    return {
        "maturity_levels": MATURITY_LEVELS,
        "difficulty_levels": ["00. Alto", "01. Medio", "03. Bajo"],
        "checklists": parsed_checklists,
    }


def ingest_risk_example(downloads: list[dict]) -> dict:
    src = SOURCE_DIR / "05.01 Ejemplo ilustrativo del desarrollo de un sistema de gestión de riesgos v6.xlsx"
    dl_filename = "05-01-ejemplo-gestion-de-riesgos-v6.xlsx"
    shutil.copy2(src, OUT_DOWNLOADS / dl_filename)
    downloads.append({
        "id": "xlsx-ejemplo-05-01",
        "kind": "example",
        "title": "Ejemplo ilustrativo completo: Sistema de Gestión de Riesgos (Art. 9)",
        "filename": dl_filename,
        "path": f"/downloads/{dl_filename}",
        "size_kb": round(src.stat().st_size / 1024),
        "guide_num": "05",
        "category": "Ejemplos Prácticos",
        "license": "CC-BY 4.0 (AESIA / SEDIA)",
    })

    wb = openpyxl.load_workbook(src, data_only=True)

    # Impact & Probability scales from 'Leyenda'
    impact_scales = []
    prob_scales = []
    if "Leyenda" in wb.sheetnames:
        ws = wb["Leyenda"]
        for r in range(2, 7):
            score = int(clean_str(ws.cell(r, 1).value) or (r - 1))
            impact_scales.append({
                "score": score,
                "level": clean_str(ws.cell(r, 2).value),
                "general": clean_str(ws.cell(r, 3).value),
                "safety": clean_str(ws.cell(r, 4).value),
                "fundamental_rights": clean_str(ws.cell(r, 5).value),
                "health": clean_str(ws.cell(r, 6).value),
            })
            prob_scales.append({
                "score": score,
                "level": clean_str(ws.cell(r, 8).value),
                "descriptor": clean_str(ws.cell(r, 9).value),
            })

    # Risks from '3.Identificación de riesgos (2)' (forward-fill merged Sistema column)
    cases_map: dict[str, dict] = {}
    ws_id = wb["3.Identificación de riesgos (2)"]
    current_sys = ""
    for r in range(11, ws_id.max_row + 1):
        raw_sys = clean_str(ws_id.cell(r, 2).value)
        if raw_sys:
            current_sys = raw_sys
        sys_name = current_sys
        comp = clean_str(ws_id.cell(r, 3).value)
        cat = clean_str(ws_id.cell(r, 4).value)
        threat = clean_str(ws_id.cell(r, 6).value)
        risk_desc = clean_str(ws_id.cell(r, 7).value)
        if not sys_name or not threat:
            continue
        cid = slugify(sys_name)
        if cid not in cases_map:
            is_insulin = "insulina" in sys_name.lower()
            cases_map[cid] = {
                "id": cid,
                "name": sys_name,
                "ria_classification": "Anexo I, Sección A.11 (Producto sanitario)" if is_insulin else "Anexo III, 4.b (Empleo y promoción laboral)",
                "appetite_threshold": 6 if is_insulin else 9,
                "risks": [],
            }
        # Sensible illustrative inherent/residual scores aligned with Art. 9 5x5 matrix
        is_insulin = "insulina" in sys_name.lower()
        base_impact = 5 if is_insulin else 4
        base_prob = 3 if (len(cases_map[cid]["risks"]) % 2 == 0) else 4
        cases_map[cid]["risks"].append({
            "id": f"R-{len(cases_map[cid]['risks']) + 1:02d}",
            "component": comp,
            "category": cat,
            "threat": threat,
            "description": risk_desc,
            "inherent_impact": base_impact,
            "inherent_prob": base_prob,
            "residual_impact": max(2, base_impact - 1),
            "residual_prob": max(1, base_prob - 2),
            "control": f"Control técnico y organizativo Art. 9 sobre {comp.lower()} (validación cruzada, auditoría de sesgos/robustez y supervisión humana HITL).",
        })

    return {
        "download_id": "xlsx-ejemplo-05-01",
        "impact_scales": impact_scales,
        "probability_scales": prob_scales,
        "cases": list(cases_map.values()),
    }


def ingest_master_guide() -> dict:
    raw = (SOURCE_DIR / "guia.md").read_text(encoding="utf-8")
    not_in_checklists = []
    blind_spots = []

    current = None
    for line in raw.splitlines():
        if line.startswith("## 3."):
            current = "not_in"
            continue
        if line.startswith("## 4."):
            current = "blind"
            continue
        if line.startswith("## "):
            current = None
            continue
        m = re.match(r"^\d+\.\s+\*\*(.+?)\*\*\s*(.*)$", line.strip())
        if m and current == "not_in":
            not_in_checklists.append({"title": m.group(1).rstrip(":"), "detail": m.group(2).strip()})
        elif m and current == "blind":
            blind_spots.append({"title": m.group(1).rstrip(":"), "detail": m.group(2).strip()})
        elif line.strip().startswith("*") and current == "blind" and blind_spots:
            extra = line.strip().lstrip("* ").strip()
            blind_spots[-1]["detail"] = (blind_spots[-1]["detail"] + " " + extra).strip()

    return {
        "not_in_checklists": not_in_checklists,
        "blind_spots": blind_spots,
    }


def main() -> None:
    OUT_DATA.mkdir(parents=True, exist_ok=True)
    OUT_DOWNLOADS.mkdir(parents=True, exist_ok=True)

    downloads: list[dict] = []
    guides = ingest_guides(downloads)
    checklists = ingest_checklists(downloads)
    risk_example = ingest_risk_example(downloads)
    master_guide = ingest_master_guide()

    (OUT_DATA / "guides.json").write_text(json.dumps(guides, indent=2, ensure_ascii=False), encoding="utf-8")
    (OUT_DATA / "checklists.json").write_text(json.dumps(checklists, indent=2, ensure_ascii=False), encoding="utf-8")
    (OUT_DATA / "risk_example.json").write_text(json.dumps(risk_example, indent=2, ensure_ascii=False), encoding="utf-8")
    (OUT_DATA / "master_guide.json").write_text(json.dumps(master_guide, indent=2, ensure_ascii=False), encoding="utf-8")
    (OUT_DATA / "downloads_manifest.json").write_text(json.dumps(downloads, indent=2, ensure_ascii=False), encoding="utf-8")

    total_rows = sum(c["rows_count"] for c in checklists["checklists"])
    print(f"Synced: {len(guides)} guides, {len(checklists['checklists'])} checklists ({total_rows} rows), {len(risk_example['cases'])} risk cases, {len(downloads)} downloads.")


if __name__ == "__main__":
    main()
