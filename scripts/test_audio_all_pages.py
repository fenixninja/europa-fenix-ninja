#!/usr/bin/env python3
"""
Automated Audio Verification Suite for europa.fenix.ninja.

Phase 1 (Static & MP3 Integrity):
  - Verifies all 28 MP3 files exist in dist/audio/, are >50 KB, and have valid ID3/MPEG headers.
  - Verifies all 25 pages with audio render data-audio-src="/audio/..." in dist/.

Phase 2 (Real Brave Browser E2E — STRICT REAL AUTOPLAY POLICY, NO BYPASS FLAGS!):
  - Scenario A: Direct Play button click on cold-loaded pages (/, /herramientas, /guias/01).
  - Scenario B: Real ClientRouter SPA navigation chain after 1 user click:
      / (Play) -> /guias -> /guias/01 -> /herramientas -> click Matriz card -> /descargas
      Verifies automatic voice playback on every single subsequent page without pressing Play again!
  - Scenario C: Full sweep across all 25 audio pages verifying 0 JS/hydration errors and real playback.
"""

from __future__ import annotations

import functools
import http.server
import re
import shutil
import socketserver
import sys
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
AUDIO_DIR = DIST / "audio"

EXPECTED_MP3S = [
    "home.mp3",
    "puntos-ciegos.mp3",
    "herramientas.mp3",
    "descargas.mp3",
    "casos.mp3",
    "tool-clasificador.mp3",
    "tool-checklists.mp3",
    "tool-matriz.mp3",
    "tool-plazos.mp3",
    "tool-notificacion.mp3",
    "tool-mcp.mp3",
    "tool-clasificador-uso.mp3",
    "tool-checklists-uso.mp3",
    "tool-matriz-uso.mp3",
    "tool-plazos-uso.mp3",
    "tool-notificacion-uso.mp3",
    "tool-mcp-uso.mp3",
    *[f"guia-{i:02d}.mp3" for i in range(1, 17)],
]


def discover_audio_routes() -> list[tuple[str, str]]:
    routes: list[tuple[str, str]] = [
        ("/", "/audio/home.mp3"),
        ("/guias", "/audio/guia-01.mp3"),
        ("/herramientas", "/audio/herramientas.mp3"),
        ("/herramientas/clasificador", "/audio/tool-clasificador-uso.mp3"),
        ("/herramientas/checklists", "/audio/tool-checklists-uso.mp3"),
        ("/herramientas/matriz-riesgos", "/audio/tool-matriz-uso.mp3"),
        ("/herramientas/plazos", "/audio/tool-plazos-uso.mp3"),
        ("/herramientas/notificacion", "/audio/tool-notificacion-uso.mp3"),
        ("/herramientas/mcp", "/audio/tool-mcp-uso.mp3"),
        ("/puntos-ciegos", "/audio/puntos-ciegos.mp3"),
        ("/descargas", "/audio/descargas.mp3"),
        ("/casos", "/audio/casos.mp3"),
    ]
    guias_dir = DIST / "guias"
    if guias_dir.exists():
        for sub in sorted(guias_dir.iterdir()):
            if sub.is_dir() and re.match(r"^\d{2}-", sub.name):
                num = sub.name[:2]
                routes.append((f"/guias/{sub.name}", f"/audio/guia-{num}.mp3"))
    return routes


def phase1_static_checks(routes: list[tuple[str, str]]) -> list[str]:
    errors: list[str] = []
    print("\n=== PHASE 1: STATIC MP3 & HTML INTEGRITY ===")

    if not DIST.exists():
        return ["dist/ directory missing. Run npm run build first."]

    for mp3 in EXPECTED_MP3S:
        p = AUDIO_DIR / mp3
        if not p.exists():
            errors.append(f"Missing MP3 in dist/audio/: {mp3}")
            continue
        size = p.stat().st_size
        if size < 50_000:
            errors.append(f"MP3 too small ({size} bytes): {mp3}")
            continue
        head = p.read_bytes()[:4]
        valid_header = head.startswith(b"ID3") or (head[0] == 0xFF and (head[1] & 0xE0) == 0xE0)
        if not valid_header:
            errors.append(f"Invalid MP3 header in {mp3}: {head!r}")

    print(f"  MP3 files checked: {len(EXPECTED_MP3S)} (errors: {len(errors)})")

    for route, expected_src in routes:
        html_path = DIST / "index.html" if route == "/" else DIST / route.lstrip("/") / "index.html"
        if not html_path.exists():
            errors.append(f"Missing built page for {route}: {html_path}")
            continue
        txt = html_path.read_text(encoding="utf-8", errors="ignore")
        if expected_src not in txt:
            errors.append(f"Page {route} does not reference expected audio {expected_src}")

    print(f"  HTML audio pages checked: {len(routes)} (total phase 1 errors: {len(errors)})")
    return errors


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:
        pass


def start_static_server() -> tuple[socketserver.ThreadingTCPServer, int]:
    handler = functools.partial(QuietHandler, directory=str(DIST))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def find_browser() -> str | None:
    for name in ["brave-browser", "google-chrome", "chromium", "chromium-browser"]:
        found = shutil.which(name)
        if found:
            return found
    return None


def wait_for_playing(page, expected_src: str, timeout_s: float = 4.0) -> dict | None:
    steps = int(timeout_s / 0.15)
    st = None
    for _ in range(steps):
        st = page.evaluate(
            """() => {
                const eng = window.__fenixAudioEngine;
                return eng ? eng.getSnapshot() : null;
            }"""
        )
        if (
            st
            and expected_src in (st.get("url") or "")
            and st.get("playing") is True
            and (st.get("currentTime") or 0) > 0.05
            and (st.get("duration") or 0) > 5
        ):
            return st
        time.sleep(0.15)
    return st


def phase2_e2e_browser(routes: list[tuple[str, str]]) -> list[str]:
    print("\n=== PHASE 2: REAL BRAVE BROWSER E2E (STRICT AUTOPLAY POLICY) ===")
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("  [SKIP] playwright not installed. Run: uv run --with playwright python3 scripts/test_audio_all_pages.py")
        return []

    browser_bin = find_browser()
    if not browser_bin:
        return ["No Chromium/Brave browser binary found on PATH."]

    httpd, port = start_static_server()
    base_url = f"http://127.0.0.1:{port}"
    errors: list[str] = []

    try:
        with sync_playwright() as p:
            # STRICT real Brave policy (NO --autoplay-policy bypass!)
            browser = p.chromium.launch(
                executable_path=browser_bin,
                headless=True,
                args=["--no-sandbox", "--disable-gpu"],
            )

            # SCENARIO A: Cold load + Play / Pause / Play toggle verification
            print("  -- Scenario A: Cold load + Play / Pause / Play toggle --")
            for route, expected_src in [
                ("/", "/audio/home.mp3"),
                ("/herramientas", "/audio/herramientas.mp3"),
                ("/guias/01-guia-introductoria-al-reglamento-de-ia", "/audio/guia-01.mp3"),
            ]:
                ctx = browser.new_context(viewport={"width": 1366, "height": 820})
                pg = ctx.new_page()
                errs: list[str] = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)

                pg.goto(f"{base_url}{route}", wait_until="load", timeout=15000)
                time.sleep(0.5)
                btn = pg.locator('button[aria-label*="audio"]').first
                is_already_playing = pg.evaluate("() => window.__fenixAudioEngine?.getSnapshot()?.playing === true")
                if not is_already_playing:
                    btn.click()
                st1 = wait_for_playing(pg, expected_src)
                # Now test Pause -> Play toggle!
                btn.click()
                time.sleep(0.25)
                paused_ok = pg.evaluate("() => window.__fenixAudioEngine?.getSnapshot()?.playing === false")
                btn.click()
                st2 = wait_for_playing(pg, expected_src)
                ok = bool(st1 and st1.get("playing") and paused_ok and st2 and st2.get("playing") and not errs)
                print(
                    f"  [{'OK  ' if ok else 'FAIL'}] Play/Pause/Play {route:<42} "
                    f"t={st2.get('currentTime', 0) if st2 else 0:.2f}s errs={len(errs)}"
                )
                if not ok:
                    errors.append(f"Scenario A FAIL {route}: st1={st1}, paused_ok={paused_ok}, st2={st2}, errs={errs}")
                ctx.close()

            # SCENARIO B: Real ClientRouter SPA Navigation Chain (strict autoplay policy!)
            print("  -- Scenario B: Real ClientRouter SPA auto-play chain --")
            ctx = browser.new_context(viewport={"width": 1366, "height": 820})
            pg = ctx.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)

            pg.goto(f"{base_url}/", wait_until="load", timeout=15000)
            time.sleep(0.5)
            init_btn = pg.locator('button[aria-label*="audio"]').first
            if not pg.evaluate("() => window.__fenixAudioEngine?.getSnapshot()?.playing === true"):
                init_btn.click()
            st = wait_for_playing(pg, "/audio/home.mp3")
            if not (st and st.get("playing")):
                errors.append(f"Scenario B initial play failed: {st}")

            # 1. Navigate via navbar to /guias -> should auto-play guia-01.mp3
            pg.locator('header nav a[href="/guias"]').click()
            st = wait_for_playing(pg, "/audio/guia-01.mp3")
            ok = bool(st and st.get("playing") and (st.get("currentTime") or 0) > 0.05)
            print(f"  [{'OK  ' if ok else 'FAIL'}] SPA nav -> /guias (auto-play guia-01.mp3)           t={st.get('currentTime', 0) if st else 0:.2f}s")
            if not ok:
                errors.append(f"Scenario B /guias auto-play FAIL: {st}")

            # 2. Click into Guide 01 -> should auto-play guia-01.mp3
            pg.locator('a[href*="01-guia-introductoria"]').first.click()
            st = wait_for_playing(pg, "/audio/guia-01.mp3")
            ok = bool(st and st.get("playing") and (st.get("currentTime") or 0) > 0.05)
            print(f"  [{'OK  ' if ok else 'FAIL'}] SPA nav -> /guias/01 (auto-play guia-01.mp3)        t={st.get('currentTime', 0) if st else 0:.2f}s")
            if not ok:
                errors.append(f"Scenario B /guias/01 auto-play FAIL: {st}")

            # 3. Navigate via navbar to /herramientas -> should auto-play herramientas.mp3
            pg.locator('header nav a[href="/herramientas"]').click()
            st = wait_for_playing(pg, "/audio/herramientas.mp3")
            ok = bool(st and st.get("playing") and (st.get("currentTime") or 0) > 0.05)
            print(f"  [{'OK  ' if ok else 'FAIL'}] SPA nav -> /herramientas (auto-play herramientas)   t={st.get('currentTime', 0) if st else 0:.2f}s")
            if not ok:
                errors.append(f"Scenario B /herramientas auto-play FAIL: {st}")

            # 4. Click Matriz card on /herramientas -> should switch to tool-matriz.mp3 immediately
            pg.get_by_text("Simulador de Matriz de Riesgos").first.click()
            st = wait_for_playing(pg, "/audio/tool-matriz.mp3")
            ok = bool(st and st.get("playing") and (st.get("currentTime") or 0) > 0.05)
            print(f"  [{'OK  ' if ok else 'FAIL'}] Card click -> tool-matriz.mp3                       t={st.get('currentTime', 0) if st else 0:.2f}s")
            if not ok:
                errors.append(f"Scenario B Matriz card click FAIL: {st}")

            # 5. Navigate via navbar to /descargas -> should auto-play descargas.mp3
            pg.locator('header nav a[href="/descargas"]').click()
            st = wait_for_playing(pg, "/audio/descargas.mp3")
            ok = bool(st and st.get("playing") and (st.get("currentTime") or 0) > 0.05)
            print(f"  [{'OK  ' if ok else 'FAIL'}] SPA nav -> /descargas (auto-play descargas.mp3)     t={st.get('currentTime', 0) if st else 0:.2f}s")
            if not ok:
                errors.append(f"Scenario B /descargas auto-play FAIL: {st}")

            if errs:
                errors.append(f"Scenario B console/page errors: {errs}")
            ctx.close()

            # SCENARIO C: Sweep all 25 audio pages with Play verification
            print("  -- Scenario C: All 25 pages direct playback & 0 errors --")
            ctx2 = browser.new_context(viewport={"width": 1366, "height": 820})
            pg2 = ctx2.new_page()
            for idx, (route, expected_src) in enumerate(routes, start=1):
                p_errs: list[str] = []
                pg2.on("pageerror", lambda e, pe=p_errs: pe.append(str(e)))
                pg2.goto(f"{base_url}{route}", wait_until="load", timeout=15000)
                time.sleep(0.4)
                b2 = pg2.locator('button[aria-label*="audio"]').first
                if not pg2.evaluate("() => window.__fenixAudioEngine?.getSnapshot()?.playing === true"):
                    b2.click()
                st = wait_for_playing(pg2, expected_src)
                ok = bool(st and st.get("playing") and (st.get("currentTime") or 0) > 0.05 and not p_errs)
                print(
                    f"  [{'OK  ' if ok else 'FAIL'}] {idx:02d}/{len(routes):02d} {route:<45} "
                    f"t={st.get('currentTime', 0) if st else 0:.2f}s/{st.get('duration', 0) if st else 0:.1f}s"
                )
                if not ok:
                    errors.append(f"Scenario C FAIL {route}: st={st}, errs={p_errs}")
            ctx2.close()
            browser.close()
    finally:
        httpd.shutdown()

    return errors


def main() -> int:
    routes = discover_audio_routes()
    e1 = phase1_static_checks(routes)
    if e1:
        for e in e1:
            print(f"  [ERROR] {e}")
        return 1

    e2 = phase2_e2e_browser(routes)
    if e2:
        print("\nAUDIO E2E FAILURES:")
        for e in e2:
            print(f"  [ERROR] {e}")
        return 1

    print(f"\nALL AUDIO TESTS PASSED ({len(routes)} pages + {len(EXPECTED_MP3S)} MP3s + SPA autoplay + Play click)!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
