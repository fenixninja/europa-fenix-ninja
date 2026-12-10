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

---

## 5. Patrón Reutilizable de Catálogo: Cockpit Interactivo (`InteractiveCatalogDeck`)

Para evitar listados largos con mucho scroll y tarjetas con copy repetitivo, todas las páginas de catálogo deben usar el componente reutilizable [src/components/InteractiveCatalogDeck.tsx](../src/components/InteractiveCatalogDeck.tsx).

### Principios de UX y Copy del Cockpit
1. **Aprovechamiento máximo de pantalla (Responsive `max-w-[1440px]`):**
   - **Desktop (`lg+`):** diseño maestro-detalle en 12 columnas (`lg:col-span-7 xl:col-span-8` para el grid compacto a la izquierda + `lg:col-span-5 xl:col-span-4` para la **Consola Fenix sticky** a la derecha). En pantallas anchas (`2xl`) el grid pasa a 3 columnas para ver casi todo sin scroll.
   - **Móvil y Tablet (`< lg`):** la Consola Fenix se renderiza arriba con acceso inmediato al reproductor de audio + subtítulos Reel y CTAs; al pulsar `▶` en cualquier tarjeta inferior hace scroll suave hacia la consola.
2. **Cero etiquetas repetitivas:**
   - Prohibido repetir `LEGAL + TECH`, `AUDIO + TEST` o prefijos `"Guía X."` en cada tarjeta.
   - Cada tarjeta debe tener un **`impactTag` único** (`TRAMPA ART. 25`, `CHOQUE RGPD`, `PLAZOS 2/10/15D`, `PROMPT INJECTION`) y un **`hook` persuasivo de 1 línea** orientado a beneficio o riesgo real.
3. **Interacción directa sin recargar página:**
   - Clic en la tarjeta → actualiza la Consola derecha con *"Por qué te importa hoy"*, arsenal incluido y CTA.
   - Clic en `▶` en la tarjeta → selecciona el módulo e inicia la reproducción directa del audio `Fenix` + subtítulos estilo Reel en la Consola.
   - Barra superior compacta con **Rutas rápidas (`missions`)**, **tabs de categoría**, **buscador instantáneo** y **progreso `localStorage`**.

### Contrato de reutilización (`CatalogDeckItem`)
Para aplicar este mismo Cockpit en cualquier otra página (`/casos`, `/puntos-ciegos`, `/descargas`, `/herramientas`), basta con pasar:
- `items: CatalogDeckItem[]` (`id`, `code`, `title`, `hook`, `whyItMatters`, `impactTag`, `category`, `href`, `audioUrl?`, `audioScript?`, `pills`, `missions`)
- `missions?: CatalogMission[]` (rutas rápidas por perfil o urgencia)
- `progressStorageKey?: string` (opcional, para mostrar barra de progreso local)

> **Regla responsive en contenedores estrechos:** cualquier reproductor o barra de acciones embebida en la Consola derecha (`~380 px`) debe pasar `compact={true}` para apilar cabecera y controles en filas separadas y evitar solapamientos con breakpoints basados en viewport (`md:flex-row`).

---

## 6. Home en 1 Pantalla + Radar de Cumplimiento (`ComplianceRadar`)

Para eliminar el scroll vertical innecesario en la portada (`/`), la Home utiliza un layout **Centro de Mando (`max-w-[1440px]`, 12 columnas)**:
- **Izquierda (`7` cols):** Hero compacto + 2 CTAs inclinados + Audio de bienvenida `Fenix` + módulo de 3 pestañas [HomeCommandTabs.tsx](../src/components/HomeCommandTabs.tsx) (`Suite Interactiva (4)` | `Plazos 2025–2030` | `Puntos Ciegos`).
- **Derecha (`5` cols):** gráfico de radar SVG interactivo y reutilizable [ComplianceRadar.tsx](../src/components/ComplianceRadar.tsx) sobre los 6 pilares del RIA (`Riesgos`, `Datos`, `Transparencia`, `Supervisión`, `Ciber IA`, `Logs & Inc.`), con 3 presets de simulación (`Startup LLM`, `SaaS RRHH`, `Salud / Crítico`), modo `Mi Estado` conectado a `localStorage` (`src/lib/radarProgress.ts`), **Test Express de 60 segundos** (6 preguntas inline que dibujan el polígono en vivo), vértices clicables y alerta automática de `Brecha #1`.

---

## 7. Interior de cada Módulo (`/guias/[slug]`): Workspace por Pestañas + Radar Vivo

Para eliminar el scroll infinito dentro de los módulos y motivar al usuario a completar la comprensión:
- **Navegación rápida superior:** botones `← Anterior`, selector desplegable `01..16` (con `✓` verde en los dominados) y `Siguiente →`, sin tener que bajar al footer.
- **Etiquetas clicables con deep-link:** `Categoría`, `impactTag` y `Misiones` enlazan a `/guias?cat=...`, `/guias?q=...` o `/guias?mission=...` prefiltrando el Cockpit automáticamente.
- **3 Micro-hitos + Pilar del Radar en vivo:** `1. Audio` (auto-completado al escuchar ≥70%), `2. Marcar leído` y `3. Hacer Test`. Cada hito sube en tiempo real la barra del pilar del Radar asignado al módulo (`src/lib/radarProgress.ts`).
- **Workspace enfocado en pestañas:** arranca en `Legal / Dirección` (con transiciones fluidas hacia `Ingeniería / ML`, `Flashcards & Test`, `Puntos Ciegos` y opción `Todo`), más módulos hermanos del mismo pilar del Radar al pie.

---

## 8. Flashcards 3D Reutilizables (`FenixFlashcardDeck`)

El componente [src/components/FenixFlashcardDeck.tsx](../src/components/FenixFlashcardDeck.tsx) encapsula el patrón de tarjetas interactivas con giro 3D reutilizable en cualquier sección (auditoría, casos prácticos, puntos ciegos):
- **Legibilidad reforzada:** tipografía `16–17px` (`font-semibold`, `leading-relaxed`) sobre fondo `void-800/900` y etiquetas `tag` en caja `crimson-600/10`.
- **Animaciones estilo Fenix:** elevación en hover (`-translate-y-1`), escuadras técnicas en esquinas que iluminan en carmesí, barrido `fenix-scan-line`, giro 3D `cubic-bezier(0.22, 1, 0.36, 1)` y rotación `180°` del icono al pasar el ratón.

---

## 9. HUD Táctico de Foco y Telemetría (`useFocusTimer`)

Para medir atención real por sección y evitar barras llenas de botones con el mismo peso visual, se ha creado el hook reutilizable [src/lib/useFocusTimer.ts](../src/lib/useFocusTimer.ts):
- **Cronómetro por sección (`01 Legal` · `02 Ingeniería` · `03 Práctica` · `04 P. Ciegos`):** solo avanza el reloj de la pestaña activa (con punto carmesí pulsante `●` y `tabular-nums`); al cambiar de pestaña, el contador anterior se congela y arranca el nuevo.
- **Pausa automática real:** escucha `visibilitychange`, `blur` y `focus` del navegador para detenerse al salir de la pestaña, con persistencia local por módulo en `localStorage` (`europa_fenix_focus_time_v1`).
- **Cápsula Total Minimalista (`● FOCUS 01:52`):** separador `:` pulsante en modo `LIVE`, micro-check verde `✓` tras `≥ 20s` de foco, barra de exploración de `2px`, atajos de teclado `1`–`4` y recursos (`Checklist Web`, `PDF`, `XLSX`) agrupados en un único botón `↓ Recursos ▾`.
- **Telemetría Global en toda la web (`GlobalFocusHud.tsx` en `BaseLayout.astro`):** cápsula fija en el header en todas las rutas (`whitespace-nowrap`, parpadeo de `:` por opacidad sin espacios para evitar saltos de línea) con popover clicable (**Tiempo Total en la Web**, top 5 secciones y `Reset` local).
- **Contadores de foco por tarjeta/paso en toda la plataforma:** integrados mediante `useFocusTimer` en `GuideViewer` (4 pasos), `HomeCommandTabs` (3 pestañas), `InteractiveCatalogDeck` (`/guias` y `/casos`), `FenixAlertBoard` (tarjetas de `/puntos-ciegos` y `04 P. Ciegos`), `ChecklistEvaluator` (12 tarjetas), `RiskMatrixSimulator` (casos 05.01), `RIAClassifier` (paso actual vs total) y `DeadlinesCalculator` (severidades Art. 73).

---

## 10. Escáner Interactivo de Riesgos y Puntos Ciegos (`FenixAlertBoard`)

Para convertir listas largas de riesgos u omisiones en una herramienta interactiva a ancho completo (`2` columnas en `lg+`), se ha creado el componente reutilizable [src/components/FenixAlertBoard.tsx](../src/components/FenixAlertBoard.tsx) (usado en la pestaña `04 P. Ciegos` de los 16 módulos y en `/puntos-ciegos`):
- **Parseo inteligente (`parseMarkdownAlerts`):** transforma listas Markdown en tarjetas tácticas con chips técnicos extraídos automáticamente (`prEN 18286`, `ISO 42001`, `RGPD`, `Art. XX`).
- **Triaje en 1 clic (`localStorage`):** botones `⚠ Me afecta` (ilumina en carmesí con glow + cuenta en barra de exposición) y `✓ Cubierto` (atenúa en verde para limpiar ruido).
- **Filtros y exportación inmediata:** `Todos` · `Omisiones` · `Lagunas` · `Me afecta` · `Pendientes` + botón **`Copiar .MD`** listo para pegar en Jira, Notion o correo.

---

## 11. Regla Cero Emojis + Micro-Gráficos SVG Fenix (`FenixMicroViz`) + Entregables (`ToolDeliverableHelper`)

- **Prohibido usar emojis en la interfaz (`src/`):** cualquier icono o indicador visual debe construirse con **Lucide Icons** o con **micro-gráficos SVG propios** de estilo `void` + `crimson` definidos en [src/components/FenixMicroViz.tsx](../src/components/FenixMicroViz.tsx) (`pyramid`, `ring`, `heatmap`, `bars`, `shield-matrix`).
- **Entregables e integración en las 6 herramientas (`src/components/ToolDeliverableHelper.tsx` + `src/lib/excelExport.ts` + `MCPCommandDeck.tsx`):** las herramientas web (`/herramientas/*`) ofrecen triple salida 100% en cliente (**`Descargar .MD`** + **`Descargar Excel (.xlsx)`** ya relleno con varias pestañas + **`Copiar .MD`**) y micro-guía interactiva de 1 clic (**`Git / Docs as Code`** · **`Jira / Linear`** · **`Notion / Legal`**), cerrando la cuadrícula 2×3 con **`06 // Servidor MCP para tu IDE`** (`/herramientas/mcp` + `/llms.txt`), además del `<ComplianceRadar />` en vivo y el **Informe Ejecutivo Global** (`src/lib/executiveReport.ts`).
- **Experiencia de Audio Dual (Escaparate vs. Modo Copiloto):** en `/herramientas` la consola sticky reproduce el pitch de cada herramienta en modo `compact`, mientras que dentro de `/herramientas/*` y `/descargas` el reproductor adopta el rótulo `COPILOTO FENIX` con navegación fluida (`<ClientRouter />`), botón `Auto` interno y bloqueo de voz única sin añadir botones al header.

---

## 12. Recetario de Trucos UX Fenix (Patrones Reutilizables)

Para mantener esta estética "de consola táctica" en cualquier vista nueva o futuro proyecto:

1. **Micro-visualizaciones SVG a medida (`src/components/FenixMicroViz.tsx`):** 19 variantes reutilizables sin dependencias (`pyramid`, `ring`, `heatmap`, `bars`, `shield-matrix`, `timeline`, `pulse-wave`, `radar-mini`, `vault-stack`, `kernel-nodes`, `sandbox-5`, `ce-seal`, `kill-switch`, `data-filter`, `transparency-eye`, `precision-curve`, `failsafe-dual`, `log-chain`, `fria-balance`) con mapeo único `getGuideMicroViz("01".."16")` para que ninguna tarjeta de `/guias`, `/casos` o `/descargas` repita el mismo gráfico. Regla de color: **`fill-opacity="0.58"` + `stroke="#171717"`** sobre `void-800`.
2. **Trío tipográfico «Cajetín + Mono + Display»:** índice numerado en cajetín (`03` en `bg-void-900 border-neutral-800`, invertido a `bg-crimson-600 text-void-900` al activar), micro-etiqueta superior `text-[10px] font-mono uppercase tracking-wider` con `//`, titular en `Orbitron` blanco y texto de apoyo en `neutral-300`.
3. **Asimetría blindada (`flex items-start justify-between gap-3` + `shrink-0`):** texto a la izquierda y micro-viz anclada arriba a la derecha con `shrink-0` para evitar deformaciones en cualquier viewport.
4. **Escuadras ópticas (`.fenix-reticle`) + Barrido escáner (`.fenix-scan-line`):** al hacer hover o activar (`data-active="true"`), 4 escuadras carmesí de `8px` aparecen en las esquinas mientras la banda `fenix-scan-line` barre por debajo del contenido (`relative z-10`).
5. **Medidor LED de 10 segmentos (`FenixAlertBoard.tsx`):** bloques discretos que se encienden progresivamente (verde → ámbar → carmesí con glow) en lugar de barras de progreso genéricas.
6. **Telemetría sin temblor (`tabular-nums`) y Bóveda con memoria (`DownloadsVault.tsx`):** relojes de foco con ancho fijo de dígito, paquete completo `.ZIP` en 1 clic y seguimiento local de descargas (`fenix_downloaded_assets_v1`, `X / 29` en anillo SVG).
7. **Anillo orbital SVG táctico + Micro-LED exterior (`sobre-mi.astro`):** para avatares o insignias circulares, rodear la imagen con un `<svg>` externo (`pointer-events-none`, `animate-[spin_28s_linear_infinite]`) de doble círculo discontinuo y 4 muescas cardinales carmesí + micro-LED verde con onda `animate-ping` fuera del aro, evitando tapar cualquier texto o borde de la foto.
8. **Footer Táctico HUD auto-ocultable (`BaseLayout.astro`):** micro-barra fija de `36px` (`bg-void-900/90 backdrop-blur-md`) que permanece casi invisible en reposo y despliega hacia arriba el panel legal/accesos solo en `group-hover` o toque móvil (`data-open="true"`), con `pb-14` en `<main>` para no solapar contenido.
9. **Gráfico radial táctico con cortes y doble anillo punteado (`VisitorTelemetryPanel.tsx`):** separar segmentos con `gap = 4px` en `strokeDasharray`, añadir anillos interior/exterior punteados estilo instrumento de radar y apilar la leyenda debajo con `overflow-hidden` para garantizar cero desbordamiento en cualquier ancho.
10. **Borde de haz láser giratorio (`.fenix-border-beam` con `@property --beam-angle`):** `conic-gradient` de `1px` rotando a 60 fps (`3.2s` en reposo, `1.5s` + glow en hover) alrededor del botón de CV/Dossier sin librerías externas.
11. **Decodificador Binario en Hover (`useBinaryScramble` en `FenixFrontierLinks.tsx`):** al pasar el ratón, el texto se descifra en ~220 ms pasando por glifos binarios/hex (`0101#X/[]`) en fuente monoespaciada de ancho fijo (cero reflow), acompañado de expansión suave horizontal (`max-w-0` → `max-w-[130px]`).
12. **Cápsula Split-Channel con Spotlight Magnético (`.fenix-spotlight`):** agrupa múltiples enlaces del mismo servicio (`GH | NINJA | BINARIO`, KPIs de Home o selector de perfiles del Radar) en un único módulo dividido con `1px` y un `radial-gradient` que sigue al puntero en tiempo real (`--mx` / `--my`).
13. **Barrido Sonar 360° + Tira LED de 6 Pilares en Radar (`ComplianceRadar.tsx`):** cono SVG translúcido giratorio (`9s`) recortado dentro del hexágono mediante `<clipPath>`, anillo umbral de `50%` punteado en carmesí, halo pulsante en la `Brecha #1` y 6 micro-LEDs de estado (verde/ámbar/carmesí) junto al porcentaje global.
14. **Cockpit Táctico sin Scroll Largo + Scrollbar Carmesí (`.fenix-scroll` en `global.css` + `NotificationAssistant.tsx`):** en herramientas con múltiples vistas (diagnóstico, directorio oficial y bóveda de plantillas), agrupar en 3 pestañas tácticas con cronómetro `useFocusTimer` por pestaña, tira colapsable de alertas para no empujar el contenido, y aplicar `.fenix-scroll` (`6px` en `#0a0a0a` con thumb degradado `#ef4444 → #991b1b`) junto a una micro-barra de progreso de lectura carmesí (`0–100%`) y contador de líneas sobre el visor `.MD`.
15. **Simulador Interactivo de Consola MCP + Selector IDE/OS (`MCPCommandDeck.tsx`):** demostración en vivo paso a paso (`USER` → `CALL` → `MCP` → `FILE`) con timestamps `tabular-nums`, LED pulsante y barra de progreso carmesí dentro de `.fenix-border-beam` para enseñar el valor del servidor MCP `stdio` antes de instalarlo, junto al selector de editor + sistema operativo con descarga directa de `mcp.json`.
16. **Contenedor Fluido `.fenix-shell` + Navbar Responsive `xl:` (`global.css` + `BaseLayout.astro`):** contenedor unificado `max-width: min(1840px, 96vw)` en las 13 páginas y barras HUD para llenar pantallas `1920px` / `2K` sin encajonar las herramientas, acompañado de grillas `2xl:grid-cols-3` en `/herramientas` y salto desktop en `xl:` (`1280px+`) para que el botón `Diagnosticar IA` (con `skewX(-6deg)` reducido en `< 640px`) nunca rompa ni colisione en móvil o tablet.
