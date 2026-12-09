#!/usr/bin/env python3
"""Deterministic Petri Net Kernel Engine for europa.fenix.ninja.

Implements:
  App = IA ▷ (K_seguridad ⊕ K_datos ⊕ K_apariencia ⊕ K_estatico)(d)
        ==> (App |= R) ^ Traza(App)
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KERNEL_DIR = ROOT / "kernel"
PETRI_PATH = KERNEL_DIR / "petri_net.json"
STATE_PATH = KERNEL_DIR / "state.json"
TRACE_PATH = KERNEL_DIR / "trace.jsonl"

sys.path.insert(0, str(KERNEL_DIR))
from checks.validators import VALIDATORS  # noqa: E402


def load_petri() -> dict:
    return json.loads(PETRI_PATH.read_text(encoding="utf-8"))


def load_state(petri: dict) -> dict:
    if STATE_PATH.exists():
        return json.loads(STATE_PATH.read_text(encoding="utf-8"))
    state = {
        "kernel_version": (KERNEL_DIR / "VERSION").read_text(encoding="utf-8").strip(),
        "marking": dict(petri["initial_marking"]),
        "fired": [],
        "last_updated": datetime.now(timezone.utc).isoformat(),
    }
    save_state(state)
    return state


def save_state(state: dict) -> None:
    state["last_updated"] = datetime.now(timezone.utc).isoformat()
    STATE_PATH.write_text(json.dumps(state, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def append_trace(entry: dict) -> None:
    entry["timestamp"] = datetime.now(timezone.utc).isoformat()
    with TRACE_PATH.open("a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def is_enabled(petri: dict, state: dict, t_id: str) -> bool:
    t = petri["transitions"][t_id]
    return all(state["marking"].get(p, 0) >= 1 for p in t["inputs"])


def cmd_status(_args: argparse.Namespace) -> int:
    petri = load_petri()
    state = load_state(petri)
    print(f"Kernel Engine v{state['kernel_version']} — europa.fenix.ninja")
    print("\nMarking (Places):")
    for p in petri["places"]:
        print(f"  {p:22s}: {state['marking'].get(p, 0)}")
    print("\nTransitions:")
    for t_id, t in petri["transitions"].items():
        en = is_enabled(petri, state, t_id)
        done = t_id in state["fired"]
        flag = "DONE" if done else ("ENABLED" if en else "LOCKED")
        print(f"  [{flag:7s}] {t_id:22s} — {t['description']}")
    return 0


def cmd_context(args: argparse.Namespace) -> int:
    petri = load_petri()
    t = petri["transitions"].get(args.transition)
    if not t:
        print(f"Unknown transition: {args.transition}", file=sys.stderr)
        return 1
    print(json.dumps({
        "transition": args.transition,
        "kernels": t["kernels"],
        "inputs": t["inputs"],
        "outputs": t["outputs"],
        "checks": t["checks"],
        "context_files": t["context_files"],
    }, indent=2, ensure_ascii=False))
    return 0


def cmd_fire(args: argparse.Namespace) -> int:
    petri = load_petri()
    state = load_state(petri)
    t_id = args.transition
    if t_id not in petri["transitions"]:
        print(f"ERROR: Unknown transition '{t_id}'", file=sys.stderr)
        return 1
    t = petri["transitions"][t_id]
    if not is_enabled(petri, state, t_id):
        print(f"BLOCKED (Axiom 1): Transition '{t_id}' not enabled. Inputs required: {t['inputs']}")
        return 2

    results = {}
    all_ok = True
    for r_id in t["checks"]:
        ok, msg = VALIDATORS[r_id]()
        results[r_id] = {"ok": ok, "message": msg}
        status_str = "OK  " if ok else "FAIL"
        print(f"  [{status_str}] {r_id}: {msg}")
        if not ok:
            all_ok = False

    if all_ok:
        if not t.get("preserve_inputs", False):
            for p in t["inputs"]:
                state["marking"][p] = max(0, state["marking"].get(p, 0) - 1)
        for p in t["outputs"]:
            state["marking"][p] = state["marking"].get(p, 0) + 1
        if t_id not in state["fired"]:
            state["fired"].append(t_id)
        save_state(state)
        append_trace({
            "event": "transition_fired",
            "transition": t_id,
            "result": "ok",
            "summary": args.summary,
            "origin": [x.strip() for x in args.origin.split(",") if x.strip()],
            "checks": results,
            "marking_after": state["marking"],
        })
        print(f"\nFIRED '{t_id}' -> OK. Marking updated & trace recorded.")
        return 0
    else:
        rb = t["rollback_to"]
        state["marking"][rb] = max(1, state["marking"].get(rb, 0))
        save_state(state)
        append_trace({
            "event": "transition_rollback",
            "transition": t_id,
            "result": "rollback",
            "rollback_to": rb,
            "summary": args.summary,
            "origin": [x.strip() for x in args.origin.split(",") if x.strip()],
            "checks": results,
            "marking_after": state["marking"],
        })
        print(f"\nROLLBACK (Axiom 2): Transition '{t_id}' failed checks -> returned to '{rb}'.")
        return 3


def cmd_verify_all(_args: argparse.Namespace) -> int:
    petri = load_petri()
    all_ok = True
    print("Full Kernel Completeness Audit (Axiom 5 — ∀r ∈ R : ok)\n")
    for r_id, fn in VALIDATORS.items():
        ok, msg = fn()
        print(f"  [{'OK  ' if ok else 'FAIL'}] {r_id}: {msg}")
        if not ok:
            all_ok = False
    state = load_state(petri)
    append_trace({
        "event": "verify_all",
        "result": "ok" if all_ok else "fail",
        "total_requirements": len(VALIDATORS),
        "marking": state["marking"],
    })
    print("\nRESULT:", "ALL REQUIREMENTS VERIFIED (App |= R)" if all_ok else "INCOMPLETE")
    return 0 if all_ok else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="Deterministic Petri Net Kernel Engine")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("status")
    p_ctx = sub.add_parser("context")
    p_ctx.add_argument("transition")
    p_fire = sub.add_parser("fire")
    p_fire.add_argument("transition")
    p_fire.add_argument("--summary", default="")
    p_fire.add_argument("--origin", default="d")
    sub.add_parser("verify-all")
    args = parser.parse_args()
    if args.cmd == "status":
        return cmd_status(args)
    if args.cmd == "context":
        return cmd_context(args)
    if args.cmd == "fire":
        return cmd_fire(args)
    if args.cmd == "verify-all":
        return cmd_verify_all(args)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
