#!/usr/bin/env python3
"""Generate Spanish MP3 audios for europa.fenix.ninja via ElevenLabs (v4 + Audio Tags).

Reads ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL_ID from environment
or local .env (gitignored). Extracts all 18 scripts (home, puntos-ciegos, guia-01..16)
from src/data/guideInteractions.ts and reports exact character-cost & remaining quota.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INTERACTIONS_TS = ROOT / "src/data/guideInteractions.ts"
OUT_DIR = ROOT / "public/audio"
ENV_FILE = ROOT / ".env"


def load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def extract_scripts(ts_path: Path) -> list[tuple[str, str]]:
    text = ts_path.read_text(encoding="utf-8")
    pattern = re.compile(
        r'audioUrl:\s*"/audio/([^"]+\.mp3)".*?audioScript:\s*\n?\s*"((?:\\.|[^"\\])*)"',
        re.DOTALL,
    )
    items: list[tuple[str, str]] = []
    for m in pattern.finditer(text):
        filename = m.group(1)
        script = json.loads(f'"{m.group(2)}"')
        items.append((filename, script))
    return items


def get_subscription(api_key: str) -> dict | None:
    req = urllib.request.Request(
        "https://api.elevenlabs.io/v1/user/subscription",
        headers={"xi-api-key": api_key},
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return json.loads(r.read().decode())
    except Exception:
        return None


def synthesize(api_key: str, voice_id: str, model_id: str, text: str) -> tuple[bytes, dict[str, str]]:
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128"
    voice_settings: dict[str, object] = {
        "stability": 0.50,
        "similarity_boost": 0.78,
    }
    if model_id not in {"eleven_v4", "eleven_v3"}:
        voice_settings["style"] = 0.2
        voice_settings["use_speaker_boost"] = True
    payload = json.dumps(
        {
            "text": text,
            "model_id": model_id,
            "language_code": "es",
            "voice_settings": voice_settings,
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        headers = {k.lower(): v for k, v in resp.headers.items()}
        return resp.read(), headers


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 files")
    parser.add_argument("--only", type=str, help="Substring filter on filename (e.g. guia-01 or home)")
    args = parser.parse_args()

    load_dotenv(ENV_FILE)
    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", "go2sPdhRA6jSLdwGHf8d").strip()
    model_id = os.environ.get("ELEVENLABS_MODEL_ID", "eleven_v4").strip()

    if not api_key:
        print("ERROR: ELEVENLABS_API_KEY not found in environment or .env", file=sys.stderr)
        return 1

    scripts = extract_scripts(INTERACTIONS_TS)
    if args.only:
        scripts = [s for s in scripts if args.only in s[0]]

    if not scripts:
        print("ERROR: No audio scripts found in guideInteractions.ts", file=sys.stderr)
        return 1

    sub_before = get_subscription(api_key)
    used_before = sub_before.get("character_count", 0) if sub_before else None

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    total_chars = sum(len(s[1]) for s in scripts)
    print(f"Generating {len(scripts)} audios ({total_chars:,} chars, model={model_id}, voice={voice_id})")

    header_cost_sum = 0
    for filename, script in scripts:
        out_path = OUT_DIR / filename
        if out_path.exists() and out_path.stat().st_size > 1024 and not args.force:
            print(f"  [SKIP] {filename} ({out_path.stat().st_size // 1024} KB)")
            continue
        try:
            audio, headers = synthesize(api_key, voice_id, model_id, script)
            out_path.write_bytes(audio)
            raw_cost = headers.get("character-cost") or headers.get("x-character-count")
            if raw_cost and raw_cost.isdigit():
                header_cost_sum += int(raw_cost)
            print(f"  [OK  ] {filename} ({len(audio) // 1024} KB, {len(script)} chars, cost={raw_cost or 'N/A'})")
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="ignore")
            print(f"  [FAIL] {filename} HTTP {e.code}: {body[:260]}", file=sys.stderr)
            return 1

    sub_after = get_subscription(api_key)
    print(f"TOTAL HEADER COST: {header_cost_sum:,} credits")
    if sub_after:
        used_after = sub_after.get("character_count", 0)
        lim = sub_after.get("character_limit", 0)
        delta = (used_after - used_before) if used_before is not None else header_cost_sum
        print(f"SUBSCRIPTION AFTER: {used_after:,} / {lim:,} (delta={delta:,}, remaining={lim - used_after:,})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
