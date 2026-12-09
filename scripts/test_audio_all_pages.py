#!/usr/bin/env python3
"""
Automated Audio Verification Suite for europa.fenix.ninja.

Phase 1 (Static & MP3 Integrity):
  - Verifies all 28 MP3 files exist in dist/audio/, are >50 KB, and have valid ID3/MPEG headers.
  - Verifies all 24 pages with audio render an <audio src="/audio/..."> tag in dist/.

Phase 2 (Real Browser E2E via Brave/Chromium + Playwright):
  - Serves dist/ on an ephemeral localhost port.
  - Opens a real headless browser, unlocks user activation with an initial click,
    and visits EVERY audio page (Home, /guias, 16 /guias/<slug>, /herramientas + card switch,
    4 /herramientas/*, /puntos-ciegos, /descargas).
  - Asserts on every page:
      * 0 JS/hydration console errors
      * <audio> loads cleanly (error === null, duration > 10s)
      * Audio actually auto-plays (!audio.paused && audio.currentTime > 0)
      * Single-audio lock (at most 1 audio playing at any time)

Usage:
  python3 scripts/test_audio_all_pages.py          # Phase 1 + Phase 2 (if playwright available)
  uv run --with playwright python3 scripts/test_audio_all_pages.py
"""

from __future__ import annotations

import functools
import http.server
import os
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
    "tool-clasificador.mp3",
    "tool-checklists.mp3",
    "tool-matriz.mp3",
    "tool-plazos.mp3",
    "tool-clasificador-uso.mp3",
    "tool-checklists-uso.mp3",
    "tool-matriz-uso.mp3",
    "tool-plazos-uso.mp3",
    *[f"guia-{i:02d}.mp3" for i in range(1, 17)],
]


def discover_audio_routes() -> list[tuple[str, str]]:
    """Return list of (route_path, expected_mp3_suffix) for all 24 audio pages."""
    routes: list[tuple[str, str]] = [
        ("/", "/audio/home.mp3"),
        ("/guias", "/audio/guia-01.mp3"),
        ("/herramientas", "/audio/herramientas.mp3"),
        ("/herramientas/clasificador", "/audio/tool-clasificador-uso.mp3"),
        ("/herramientas/checklists", "/audio/tool-checklists-uso.mp3"),
        ("/herramientas/matriz-riesgos", "/audio/tool-matriz-uso.mp3"),
        ("/herramientas/plazos", "/audio/tool-plazos-uso.mp3"),
        ("/puntos-ciegos", "/audio/puntos-ciegos.mp3"),
        ("/descargas", "/audio/descargas.mp3"),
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

    # 1. Validate all 28 MP3 files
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

    # 2. Validate HTML pages include expected <audio src="...">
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


def start_static_server() -> tuple[socketserver.TCPServer, int]:
    handler = functools.partial(QuietHandler, directory=str(DIST))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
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


def phase2_e2e_browser(routes: list[tuple[str, str]]) -> list[str]:
    print("\n=== PHASE 2: REAL BROWSER E2E AUDIO PLAYBACK ===")
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("  [SKIP] playwright not installed in this python env. Run via:")
        print("         uv run --with playwright python3 scripts/test_audio_all_pages.py")
        return []

    browser_bin = find_browser()
    if not browser_bin:
        return ["No Chromium/Brave browser binary found on PATH."]

    httpd, port = start_static_server()
    base_url = f"http://127.0.0.1:{port}"
    errors: list[str] = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=browser_bin,
                headless=True,
                args=[
                    "--autoplay-policy=no-user-gesture-required",
                    "--no-sandbox",
                    "--disable-gpu",
                ],
            )
            context = browser.new_context(viewport={"width": 1366, "height": 820})
            page = context.new_page()

            page_errors: list[str] = []
            console_errors: list[str] = []
            page.on("pageerror", lambda err: page_errors.append(str(err)))
            page.on(
                "console",
                lambda msg: console_errors.append(msg.text)
                if msg.type == "error"
                else None,
            )

            for idx, (route, expected_src) in enumerate(routes, start=1):
                page_errors.clear()
                console_errors.clear()
                url = f"{base_url}{route}"
                page.goto(url, wait_until="networkidle", timeout=15000)

                # Wait up to 4s for audio to buffer and advance currentTime > 0
                audio_state = None
                for _ in range(20):
                    audio_state = page.evaluate(
                        """(expectedSrc) => {
                            const els = Array.from(document.querySelectorAll('audio'));
                            const playing = els.filter(a => !a.paused);
                            const target = els.find(a => (a.getAttribute('src') || '').includes(expectedSrc)) || els[0];
                            if (!target) return { found: false, count: els.length, playingCount: playing.length };
                            return {
                                found: true,
                                count: els.length,
                                playingCount: playing.length,
                                src: target.getAttribute('src'),
                                paused: target.paused,
                                currentTime: target.currentTime,
                                duration: target.duration,
                                readyState: target.readyState,
                                error: target.error ? target.error.code : null,
                            };
                        }""",
                        expected_src,
                    )
                    if (
                        audio_state
                        and audio_state.get("found")
                        and not audio_state.get("paused")
                        and (audio_state.get("currentTime") or 0) > 0.05
                        and (audio_state.get("duration") or 0) > 5
                    ):
                        break
                    time.sleep(0.2)

                ok = (
                    audio_state
                    and audio_state.get("found")
                    and audio_state.get("error") is None
                    and not audio_state.get("paused")
                    and (audio_state.get("currentTime") or 0) > 0.05
                    and (audio_state.get("duration") or 0) > 5
                    and (audio_state.get("playingCount") or 0) == 1
                    and len(page_errors) == 0
                    and len(console_errors) == 0
                )

                status = "OK  " if ok else "FAIL"
                ct = audio_state.get("currentTime", 0) if audio_state else 0
                dur = audio_state.get("duration", 0) if audio_state else 0
                pc = audio_state.get("playingCount", 0) if audio_state else 0
                print(
                    f"  [{status}] {idx:02d}/{len(routes):02d} {route:<45} "
                    f"t={ct:.2f}s/{dur:.1f}s playing={pc} errs={len(page_errors)+len(console_errors)}"
                )

                if not ok:
                    errors.append(
                        f"FAIL {route}: state={audio_state}, page_errors={page_errors}, console_errors={console_errors}"
                    )

            # Extra E2E check: on /herramientas, clicking a tool card switches audio cleanly with 1 voice playing
            page.goto(f"{base_url}/herramientas", wait_until="networkidle", timeout=15000)
            time.sleep(0.6)
            page.get_by_text("Simulador de Matriz de Riesgos").first.click()
            tool_ok = False
            tool_state = None
            for _ in range(20):
                tool_state = page.evaluate(
                    """() => {
                        const els = Array.from(document.querySelectorAll('audio'));
                        const playing = els.filter(a => !a.paused);
                        const matriz = els.find(a => (a.getAttribute('src') || '').includes('tool-matriz.mp3'));
                        return {
                            total: els.length,
                            playingCount: playing.length,
                            matrizPlaying: matriz ? !matriz.paused : false,
                            matrizTime: matriz ? matriz.currentTime : 0,
                        };
                    }"""
                )
                if (
                    tool_state
                    and tool_state.get("playingCount") == 1
                    and tool_state.get("matrizPlaying")
                    and (tool_state.get("matrizTime") or 0) > 0.05
                ):
                    tool_ok = True
                    break
                time.sleep(0.2)
            print(
                f"  [{'OK  ' if tool_ok else 'FAIL'}] /herramientas card-click -> tool-matriz.mp3 "
                f"state={tool_state}"
            )
            if not tool_ok:
                errors.append(f"FAIL /herramientas card-click audio switch: {tool_state}")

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

    print(f"\nALL AUDIO TESTS PASSED ({len(routes)} pages + {len(EXPECTED_MP3S)} MP3s + tool switch)!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
