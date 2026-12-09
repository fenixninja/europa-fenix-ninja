# Sistema Visual Oficial de `europa.fenix.ninja` (Basado en `https://unicornstamers.com/`)

> **Fuente de verdad visual:** `index.html` en producción de `https://unicornstamers.com/` (configuración `tailwind.config` inline).
>
> **Advertencia anti-regresión:** El repositorio histórico `unicorns_tamers-privado` contenía archivos legacy (`colors.md`, `styles.css`, `fonts/Ethnocentric`, `fonts/Cinderblock`) con paleta naranja/turquesa que **NO** se usan en la web real. Esos activos y tokens quedan **prohibidos y eliminados** de este proyecto y bloqueados automáticamente por el validador determinista `R-UI-01` y `R-UI-02` del Kernel (`kernel/checks/validators.py`).

---

## 1. Paleta de Colores Oficial

| Token | HEX | Uso |
| :--- | :--- | :--- |
| `--color-void-900` (`bg-void-900`) | `#050505` | Fondo principal absoluto (Deep Black) |
| `--color-void-800` (`bg-void-800`) | `#0A0A0A` | Superficie de tarjetas, paneles y contenedores |
| `--color-void-700` (`bg-void-700`) | `#121212` | Estados hover / superficies elevadas |
| `--color-crimson-500` (`crimson-500`) | `#EF4444` | Etiquetas técnicas, acentos brillantes, alertas críticas |
| `--color-crimson-600` (`crimson-600`) | `#DC2626` | **Acento principal de marca** (CTAs, bordes hover, glows, gradiente) |
| `--color-crimson-700` (`crimson-700`) | `#B91C1C` | Estados activos / bordes secundarios |
| `--color-crimson-900` (`crimson-900`) | `#7F1D1D` | Fin de gradiente carmesí (`from-crimson-600 to-crimson-900`) |
| `--color-text-heading` | `#FFFFFF` | Titulares (`h1`–`h4`) y énfasis principal |
| `--color-text-body` | `#A3A3A3` (`neutral-400`) | Texto de cuerpo y descripciones |
| `--color-text-muted` | `#737373` (`neutral-500`) | Metadatos y texto secundario |
| `--color-border-base` | `#262626` (`neutral-800`) | Borde por defecto de tarjetas y divisores |

### Colores semánticos de herramientas interactivas (uso estricto en estados)
Para matrices de riesgo 5×5, niveles `L1–L9` y avisos de cumplimiento se mantienen únicamente indicadores semánticos de estado sobre fondo `#0A0A0A`:
- **Crítico / Prohibido / Riesgo Muy Alto:** `#DC2626` / `#EF4444`
- **Advertencia / Riesgo Medio:** `#F59E0B` (`amber-500`)
- **Cumplido / Riesgo Bajo / Privado:** `#22C55E` (`green-500`)
- **Neutral / No aplica (`L9`) / Enfoque Tech:** `#A3A3A3` / `#FFFFFF` con borde `neutral-700`

---

## 2. Tipografía Oficial

Cargada desde Google Fonts en `src/layouts/BaseLayout.astro`:

- **Display / Titulares (`--font-display`, `.font-display`):** **`Orbitron`** (`500`, `700`, `800`, `900`), `uppercase`, `tracking-tighter` / `tracking-widest`.
- **Cuerpo / UI (`--font-body`, `.font-body`):** **`Rajdhani`** (`400`, `500`, `600`, `700`).
- **Técnico / Badges / Código (`--font-mono`, `font-mono`):** Monospace de sistema (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`), `uppercase`, `tracking-widest`.

---

## 3. Geometría, Texturas y Efectos (`unicornstamers.com`)

1. **Fondo `bg-cyber-grid` + Viñeta:**
   - Cuadrícula técnica fija `40px × 40px` (`linear-gradient` `#1a1a1a` `1px`) al `10%` de opacidad.
   - Gradiente vertical de viñeta (`from-void-900 via-transparent to-void-900`).
2. **Esquinas afiladas (Cyber-Industrial):**
   - Sin `rounded-xl` / `rounded-2xl` genéricos en tarjetas principales ni botones CTA; bordes rectos (`0px`) con `border border-neutral-800 hover:border-crimson-600`.
3. **Geometría inclinada (`-skew-x-12` / `-skew-x-6`):**
   - Aplicada en botones CTA principales, badges destacados y tarjetas escaparate (con contenido interno contra-inclinado `skew-x-12` / `skew-x-6` para legibilidad limpia).
   - **Excepción de legibilidad AAA:** Las 16 guías largas (`.prose-ria`), tablas de datos, los 12 checklists interactivos (`508` filas) y formularios complejos permanecen rectos (`skew-x-0`) con esquinas afiladas y bordes `neutral-800` / `crimson-600`.
4. **Botón CTA Glitch (`.glitch-btn-crimson`):**
   - Primario: `bg-crimson-600 text-black hover:bg-white` con sombra `0 0 20px rgba(220, 38, 38, 0.4)` y efecto glitch en hover (desfase rojo/azul).
   - Secundario: `bg-transparent border border-crimson-600 text-crimson-500 hover:bg-crimson-600 hover:text-white`.
5. **Gradiente y Glow Carmesí en Titulares:**
   - Texto destacado: `bg-gradient-to-r from-crimson-600 to-crimson-900 bg-clip-text text-transparent`.
   - Glow de hero: `drop-shadow-[0_0_30px_rgba(220,38,38,0.5)]`.

---

## 4. Elementos Legacy Prohibidos y Eliminados

Los siguientes elementos **no deben volver a introducirse** en `src/` ni en `public/`:
- Colores legacy: `#F25C1F` (naranja fuego), `#C0392B` (rojo ladrillo antiguo), `#32C6C0` (turquesa), `#0F0F0F` como fondo principal, `#F2F2F0` como texto base.
- Fuentes legacy eliminadas de `public/fonts/`: `Ethnocentric-Rg.otf`, `Cinderblock-Regular.otf`, `Cinderblock-Regular.woff`.
- Clases CSS legacy: `.font-brand`, `.text-gradient-fire`, `.bg-gradient-fire`, `.card-turquoise`.
- Imagen duplicada sin uso eliminada: `public/images/fenix_poligon.png`.
