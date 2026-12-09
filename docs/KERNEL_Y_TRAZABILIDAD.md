# Especificación del Kernel y Trazabilidad (`europa.fenix.ninja`)

Este proyecto implementa la arquitectura determinista:

$$\text{App} = \text{IA} \triangleright (K_{\text{seguridad}} \oplus K_{\text{datos}} \oplus K_{\text{apariencia}} \oplus K_{\text{estatico}})(d) \implies (\text{App} \models R) \land \text{Traza}(\text{App})$$

## 1. Kernels Compuestos (Jerarquía: Seguridad > Datos > Apariencia > Estático)

| Kernel | Prioridad | Responsabilidad | Requisitos ($R$) |
| :--- | :---: | :--- | :--- |
| `K_seguridad` | 1 | Privacidad client-side, `<DownloadGate />`, CC-BY 4.0, cero secretos | `R-SEC-01` .. `R-SEC-04` |
| `K_datos` | 2 | Ingesta íntegra de 16 `.md`, 12 `.xlsx` (`Autoeval MG`), ejemplo `05.01` | `R-DAT-01` .. `R-DAT-04` |
| `K_apariencia` | 3 | Sistema visual real `unicornstamers.com` (`#050505`, `#DC2626`, `Orbitron`/`Rajdhani`, `cyber-grid`, anti-legacy) | `R-UI-01` .. `R-UI-04` |
| `K_estatico` | 4 | Build Astro `dist/`, `CNAME`, GitHub Actions, 0 enlaces internos rotos | `R-STA-01` .. `R-STA-04` |

## 2. Red de Petri (`kernel/petri_net.json`)
- **Plazas ($P$):** `P0_sources`, `P1_bootstrapped`, `P2_datos_ok`, `P2_apariencia_ok`, `P2_seguridad_ok`, `P3_mvp_joined`, `P4_interactive_ok`, `P5_app_verified`.
- **Transiciones ($T$):**
  - `t0_bootstrap_ingest`: `P0_sources` → `P1_bootstrapped` (scaffold Astro + ingesta de datos + tokens).
  - *Fork paralelo desde `P1_bootstrapped`*:
    - `t1a_datos_content` → `P2_datos_ok`
    - `t1b_apariencia_ui` → `P2_apariencia_ok`
    - `t1c_seguridad_gate` → `P2_seguridad_ok`
  - `t2_join_mvp`: `{P2_datos_ok, P2_apariencia_ok, P2_seguridad_ok}` → `P3_mvp_joined`.
  - `t3_interactive_suite`: `P3_mvp_joined` → `P4_interactive_ok`.
  - `t4_verify_release`: `P4_interactive_ok` → `P5_app_verified` (exige $\forall r \in R : \text{ok}$).

## 3. Trazabilidad Inmutable
Todas las ejecuciones, checks y rollbacks quedan registrados en `kernel/trace.jsonl` (formato JSON Lines, solo escritura desde `kernel/engine.py`).
Los supuestos de diseño explícitos se registran en `kernel/assumptions.json`.
