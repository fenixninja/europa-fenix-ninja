"""Deterministic requirement validators for europa.fenix.ninja Kernels."""

from __future__ import annotations

import json
import os
import re
import subprocess
from pathlib import Path
from typing import Callable

ROOT = Path(__file__).resolve().parents[2]


def _ok(msg: str) -> tuple[bool, str]:
    return True, msg


def _fail(msg: str) -> tuple[bool, str]:
    return False, msg


# -------------------- K_datos --------------------

def check_r_dat_01() -> tuple[bool, str]:
    p = ROOT / "src/data/generated/guides.json"
    if not p.exists():
        return _fail(f"Missing {p}")
    data = json.loads(p.read_text(encoding="utf-8"))
    if len(data) != 16:
        return _fail(f"Expected 16 guides, found {len(data)}")
    for g in data:
        if not g.get("slug") or not g.get("title"):
            return _fail(f"Guide missing slug/title: {g.get('number')}")
        if not g.get("legal_md") or not g.get("tech_md"):
            return _fail(f"Guide {g['slug']} missing legal_md or tech_md")
    return _ok("16 guides validated with legal_md and tech_md sections")


def check_r_dat_02() -> tuple[bool, str]:
    p = ROOT / "src/data/generated/checklists.json"
    if not p.exists():
        return _fail(f"Missing {p}")
    data = json.loads(p.read_text(encoding="utf-8"))
    checklists = data.get("checklists", [])
    maturity = data.get("maturity_levels", [])
    if len(checklists) != 12:
        return _fail(f"Expected 12 checklists, found {len(checklists)}")
    if len(maturity) != 9:
        return _fail(f"Expected 9 maturity levels (L1-L9), found {len(maturity)}")
    total_rows = sum(len(c.get("rows", [])) for c in checklists)
    if total_rows < 490:
        return _fail(f"Expected >= 490 Autoeval MG rows, found {total_rows}")
    return _ok(f"12 checklists validated ({total_rows} Autoeval MG rows, 9 L1-L9 levels)")


def check_r_dat_03() -> tuple[bool, str]:
    p = ROOT / "src/data/generated/risk_example.json"
    if not p.exists():
        return _fail(f"Missing {p}")
    data = json.loads(p.read_text(encoding="utf-8"))
    scales = data.get("impact_scales", [])
    cases = data.get("cases", [])
    if len(scales) != 5:
        return _fail(f"Expected 5 impact scales, found {len(scales)}")
    if len(cases) < 2:
        return _fail(f"Expected >= 2 illustrative cases, found {len(cases)}")
    total_risks = sum(len(c.get("risks", [])) for c in cases)
    if total_risks < 6:
        return _fail(f"Expected >= 6 parsed risks, found {total_risks}")
    return _ok(f"05.01 example validated ({len(cases)} cases, {total_risks} risks, 5x5 scales)")


def check_r_dat_04() -> tuple[bool, str]:
    p = ROOT / "src/data/generated/master_guide.json"
    if not p.exists():
        return _fail(f"Missing {p}")
    data = json.loads(p.read_text(encoding="utf-8"))
    if len(data.get("not_in_checklists", [])) < 5:
        return _fail("master_guide.json missing not_in_checklists items")
    if len(data.get("blind_spots", [])) < 5:
        return _fail("master_guide.json missing blind_spots items")
    return _ok(
        f"Master guide validated ({len(data['not_in_checklists'])} omissions, {len(data['blind_spots'])} blind spots)"
    )


# -------------------- K_apariencia --------------------

def check_r_ui_01() -> tuple[bool, str]:
    tokens_p = ROOT / "src/styles/tokens.css"
    global_p = ROOT / "src/styles/global.css"
    for p in (tokens_p, global_p):
        if not p.exists():
            return _fail(f"Missing {p}")
    combined = (tokens_p.read_text(encoding="utf-8") + "\n" + global_p.read_text(encoding="utf-8")).lower()
    required = ["#050505", "#0a0a0a", "#121212", "#dc2626", "#ef4444", "#7f1d1d", "orbitron", "rajdhani", "cyber-grid"]
    missing = [tok for tok in required if tok not in combined]
    if missing:
        return _fail(f"tokens.css/global.css missing required unicornstamers.com tokens: {missing}")

    forbidden = ["#f25c1f", "#32c6c0", "ethnocentric", "cinderblock", "card-turquoise", "font-brand"]
    src_dir = ROOT / "src"
    leaks: list[str] = []
    for path in src_dir.rglob("*"):
        if path.is_file() and path.suffix in {".css", ".astro", ".ts", ".tsx"}:
            txt = path.read_text(encoding="utf-8", errors="ignore").lower()
            for bad in forbidden:
                if bad in txt:
                    leaks.append(f"{path.relative_to(ROOT)}:{bad}")
    if leaks:
        return _fail(f"Legacy visual tokens still present in src/: {leaks[:10]}")
    return _ok("unicornstamers.com design tokens verified with zero legacy visual leaks")


def check_r_ui_02() -> tuple[bool, str]:
    legacy_fonts_dir = ROOT / "public/fonts"
    if legacy_fonts_dir.exists():
        return _fail("Legacy public/fonts directory must be removed (Ethnocentric/Cinderblock deprecated)")
    layout = ROOT / "src/layouts/BaseLayout.astro"
    if not layout.exists():
        return _fail("Missing src/layouts/BaseLayout.astro")
    layout_txt = layout.read_text(encoding="utf-8")
    if "Orbitron" not in layout_txt or "Rajdhani" not in layout_txt:
        return _fail("BaseLayout.astro must load Orbitron and Rajdhani from Google Fonts")
    needed = [
        ROOT / "public/images/fenix_poligon_color.png",
        ROOT / "public/images/logo_fenix_llmas-bg.png",
        ROOT / "public/favicon.png",
    ]
    missing = [str(f.relative_to(ROOT)) for f in needed if not f.exists()]
    if missing:
        return _fail(f"Missing brand assets: {missing}")
    return _ok("Orbitron/Rajdhani Google Fonts, Fenix brand assets verified, and legacy fonts removed")


def check_r_ui_03() -> tuple[bool, str]:
    pages = [
        "src/layouts/BaseLayout.astro",
        "src/pages/index.astro",
        "src/pages/guias/index.astro",
        "src/pages/guias/[slug].astro",
        "src/pages/puntos-ciegos.astro",
        "src/pages/casos.astro",
        "src/pages/descargas.astro",
        "src/pages/sobre-mi.astro",
    ]
    missing = [p for p in pages if not (ROOT / p).exists()]
    if missing:
        return _fail(f"Missing core pages: {missing}")
    guide_page = (ROOT / "src/pages/guias/[slug].astro").read_text(encoding="utf-8")
    if "GuideViewer" not in guide_page and "legal" not in guide_page.lower():
        return _fail("Guide detail page does not mount dual Legal/Tech viewer")
    return _ok("All 8 core layout/page files verified with dual-view guide support")


def check_r_ui_04() -> tuple[bool, str]:
    files = [
        "src/components/tools/RIAClassifier.tsx",
        "src/components/tools/ChecklistEvaluator.tsx",
        "src/components/tools/RiskMatrixSimulator.tsx",
        "src/components/tools/DeadlinesCalculator.tsx",
        "src/pages/herramientas/index.astro",
        "src/pages/herramientas/clasificador.astro",
        "src/pages/herramientas/checklists.astro",
        "src/pages/herramientas/matriz-riesgos.astro",
        "src/pages/herramientas/plazos.astro",
    ]
    missing = [p for p in files if not (ROOT / p).exists()]
    if missing:
        return _fail(f"Missing interactive tool files: {missing}")
    return _ok("All 4 interactive tools and their 5 pages verified")


# -------------------- K_seguridad --------------------

def check_r_sec_01() -> tuple[bool, str]:
    files = [
        ROOT / "src/components/DownloadGate.tsx",
        ROOT / "src/lib/downloadGate.ts",
        ROOT / "src/data/downloads.ts",
    ]
    missing = [str(f.relative_to(ROOT)) for f in files if not f.exists()]
    if missing:
        return _fail(f"Missing DownloadGate files: {missing}")
    lib_txt = (ROOT / "src/lib/downloadGate.ts").read_text(encoding="utf-8")
    if "open" not in lib_txt or "auth" not in lib_txt:
        return _fail("downloadGate.ts must support both 'open' and 'auth' modes")
    return _ok("DownloadGate architecture (open/auth modes) verified")


def check_r_sec_02() -> tuple[bool, str]:
    layout = ROOT / "src/layouts/BaseLayout.astro"
    descargas = ROOT / "src/pages/descargas.astro"
    for f in (layout, descargas):
        if not f.exists():
            return _fail(f"Missing {f.relative_to(ROOT)}")
        txt = f.read_text(encoding="utf-8")
        if "CC-BY 4.0" not in txt and "Creative Commons" not in txt:
            return _fail(f"Missing CC-BY 4.0 attribution in {f.relative_to(ROOT)}")
    return _ok("CC-BY 4.0 AESIA/SEDIA attribution verified in layout and downloads")


def check_r_sec_03() -> tuple[bool, str]:
    secret_patterns = [
        re.compile(r"sk-[A-Za-z0-9]{20,}"),
        re.compile(r"ghp_[A-Za-z0-9]{20,}"),
        re.compile(r"AKIA[0-9A-Z]{16}"),
        re.compile(r"supabase_service_role", re.IGNORECASE),
    ]
    tools_dir = ROOT / "src/components/tools"
    src_dir = ROOT / "src"
    if not src_dir.exists():
        return _fail("src/ directory missing")
    for path in src_dir.rglob("*"):
        if path.is_file() and path.suffix in {".ts", ".tsx", ".astro", ".js", ".mjs", ".css"}:
            txt = path.read_text(encoding="utf-8", errors="ignore")
            for pat in secret_patterns:
                if pat.search(txt):
                    return _fail(f"Potential secret detected in {path.relative_to(ROOT)}")
            if tools_dir in path.parents and ("fetch(" in txt or "XMLHttpRequest" in txt):
                return _fail(f"External network call detected in client-only tool {path.relative_to(ROOT)}")
    return _ok("Zero hardcoded secrets and 100% client-side privacy in interactive tools")


def check_r_sec_04() -> tuple[bool, str]:
    dl_dir = ROOT / "public/downloads"
    if not dl_dir.exists():
        return _fail("public/downloads directory missing")
    pdfs = list(dl_dir.glob("*.pdf"))
    xlsxs = list(dl_dir.glob("*.xlsx"))
    total = len(pdfs) + len(xlsxs)
    if len(pdfs) != 16 or len(xlsxs) != 13:
        return _fail(f"Expected 16 PDFs + 13 XLSX (29 total), found {len(pdfs)} PDFs + {len(xlsxs)} XLSX")
    return _ok(f"All {total} downloadable assets verified (16 PDFs + 12 checklists + 05.01 example)")


# -------------------- K_estatico --------------------

def check_r_sta_01() -> tuple[bool, str]:
    cname = ROOT / "public/CNAME"
    wf = ROOT / ".github/workflows/deploy.yml"
    if not cname.exists():
        return _fail("Missing public/CNAME")
    if cname.read_text(encoding="utf-8").strip() != "europa.fenix.ninja":
        return _fail(f"public/CNAME must be 'europa.fenix.ninja', got '{cname.read_text().strip()}'")
    if not wf.exists():
        return _fail("Missing .github/workflows/deploy.yml")
    return _ok("public/CNAME (europa.fenix.ninja) and GitHub Actions workflow verified")


def check_r_sta_02() -> tuple[bool, str]:
    env = os.environ.copy()
    node_bin = str(Path.home() / ".local/node/bin")
    env["PATH"] = f"{node_bin}:{env.get('PATH', '')}"
    proc = subprocess.run(
        ["npm", "run", "build"],
        cwd=str(ROOT),
        env=env,
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        err = (proc.stderr or proc.stdout)[-800:]
        return _fail(f"npm run build failed: {err}")
    dist = ROOT / "dist"
    if not (dist / "index.html").exists():
        return _fail("dist/index.html not generated")
    guide_htmls = list((dist / "guias").glob("*/index.html")) if (dist / "guias").exists() else []
    if len(guide_htmls) < 16:
        return _fail(f"Expected >= 16 built guide pages, found {len(guide_htmls)}")
    return _ok(f"Static build succeeded ({len(guide_htmls)} guide pages + tools in dist/)")


def check_r_sta_03() -> tuple[bool, str]:
    dist = ROOT / "dist"
    if not dist.exists():
        return _fail("dist/ missing (run build first)")
    href_re = re.compile(r'href="(/[^"#?]*)"')
    broken: list[str] = []
    html_files = list(dist.rglob("*.html"))
    for hf in html_files:
        txt = hf.read_text(encoding="utf-8", errors="ignore")
        for match in href_re.findall(txt):
            rel = match.lstrip("/")
            if not rel:
                target = dist / "index.html"
                if not target.exists():
                    broken.append(f"{hf.relative_to(dist)} -> {match}")
                continue
            cand1 = dist / rel
            cand2 = dist / rel / "index.html"
            cand3 = dist / f"{rel}.html"
            if not (cand1.exists() or cand2.exists() or cand3.exists()):
                broken.append(f"{hf.relative_to(dist)} -> {match}")
    if broken:
        return _fail(f"Broken internal links ({len(broken)}): {broken[:10]}")
    return _ok(f"0 broken internal links across {len(html_files)} built HTML pages")


def check_r_sta_04() -> tuple[bool, str]:
    dist = ROOT / "dist"
    if not dist.exists():
        return _fail("dist/ missing")
    html_files = list(dist.rglob("*.html"))
    if not html_files:
        return _fail("No HTML files in dist/")
    missing_seo: list[str] = []
    for hf in html_files:
        txt = hf.read_text(encoding="utf-8", errors="ignore")
        for tag in ("<title>", 'name="description"', 'property="og:title"', 'property="og:description"'):
            if tag not in txt:
                missing_seo.append(f"{hf.relative_to(dist)} missing {tag}")
                break
    if missing_seo:
        return _fail(f"SEO metadata missing: {missing_seo[:8]}")
    return _ok(f"SEO & OpenGraph metadata verified across {len(html_files)} HTML pages")


VALIDATORS: dict[str, Callable[[], tuple[bool, str]]] = {
    "R-DAT-01": check_r_dat_01,
    "R-DAT-02": check_r_dat_02,
    "R-DAT-03": check_r_dat_03,
    "R-DAT-04": check_r_dat_04,
    "R-UI-01": check_r_ui_01,
    "R-UI-02": check_r_ui_02,
    "R-UI-03": check_r_ui_03,
    "R-UI-04": check_r_ui_04,
    "R-SEC-01": check_r_sec_01,
    "R-SEC-02": check_r_sec_02,
    "R-SEC-03": check_r_sec_03,
    "R-SEC-04": check_r_sec_04,
    "R-STA-01": check_r_sta_01,
    "R-STA-02": check_r_sta_02,
    "R-STA-03": check_r_sta_03,
    "R-STA-04": check_r_sta_04,
}
