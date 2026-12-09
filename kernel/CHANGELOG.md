# Changelog del Kernel (`europa.fenix.ninja`)

## v1.0.0 — 2026-12-09
- Composición inicial: `K_seguridad ⊕ K_datos ⊕ K_apariencia ⊕ K_estatico`.
- Red de Petri con patrón Fork-Join y arcos de rollback (`kernel/petri_net.json`).
- 16 requisitos verificables automáticamente (`R-SEC-01..04`, `R-DAT-01..04`, `R-UI-01..04`, `R-STA-01..04`).
- Motor determinista local (`kernel/engine.py`) con traza inmutable (`kernel/trace.jsonl`).
