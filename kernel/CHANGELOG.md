# Changelog del Kernel (`europa.fenix.ninja`)

## v1.1.0 — 2026-12-09
- Alineación de `K_apariencia` con la identidad visual real de `https://unicornstamers.com/` (`void` `#050505`/`#0A0A0A`/`#121212`, `crimson` `#DC2626`/`#EF4444`/`#7F1D1D`, `Orbitron` + `Rajdhani` + `font-mono`, `bg-cyber-grid`, geometría afilada e inclinada `-skew-x-12`).
- Documentación canónica añadida en `docs/SISTEMA_VISUAL.md` y limpieza de activos legacy (`public/fonts/`, `public/images/fenix_poligon.png`).
- Validadores `R-UI-01` y `R-UI-02` actualizados con bloqueo determinista anti-regresión contra tokens legacy (`#F25C1F`, `#32C6C0`, `Ethnocentric`, `Cinderblock`).

## v1.0.0 — 2026-12-09
- Composición inicial: `K_seguridad ⊕ K_datos ⊕ K_apariencia ⊕ K_estatico`.
- Red de Petri con patrón Fork-Join y arcos de rollback (`kernel/petri_net.json`).
- 16 requisitos verificables automáticamente (`R-SEC-01..04`, `R-DAT-01..04`, `R-UI-01..04`, `R-STA-01..04`).
- Motor determinista local (`kernel/engine.py`) con traza inmutable (`kernel/trace.jsonl`).
