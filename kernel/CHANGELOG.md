# Changelog del Kernel (`europa.fenix.ninja`)

## v2.8.2 — 2026-12-09
- Nuevo motor de audio singleton global (`src/lib/audioEngine.ts`, persistente en `window.__fenixAudioEngine`): elimina definitivamente las colisiones entre islas Astro y el bloqueo de autoplay de Brave al navegar con `ClientRouter`, garantizando Play/Pause instantáneo y voz única en toda la web.
- Suite `scripts/test_audio_all_pages.py` actualizada para probar Brave con política **estricta real** (sin bypass de autoplay): Escenario A (`Play/Pause/Play`), Escenario B (cadena SPA `/` → `/guias` → `/guias/01` → `/herramientas` → tarjeta Matriz → `/descargas`) y Escenario C (las 25 páginas).

## v2.8.1 — 2026-12-09
- Corrección de raíz en `GuideAudioPlayer.tsx` y `ToolsCommandCenter.tsx`: llamada directa a `audio.play()` en montaje (evitando esperar un `canplay` que Brave/Chrome difería cuando `readyState < 2`), eliminación del desmontaje (`key={activeTool.id}`) en la consola de `/herramientas` y aislamiento del listener de desbloqueo frente al botón Play.
- Nueva suite automatizada E2E de audio `scripts/test_audio_all_pages.py` (`npm run test:audio`), ejecutada y verificada en **Brave real** sobre las **25 páginas con audio + 28 MP3 + cambio de tarjeta en `/herramientas`** (`25/25 OK`, `playing=1`, `0` errores JS/hidratación).

## v2.8.0 — 2026-12-09
- Upgrade visual de frontera en la Home (`/`) y el Gráfico de Radar (`ComplianceRadar.tsx`):
  - **Radar con Sonar 360° giratorio** recortado dentro del hexágono (`clipPath`), anillo de umbral `50%` punteado, halo pulsante en la `Brecha #1`, **tira LED de 6 pilares** y selector de perfiles **Split-Channel con Spotlight Magnético**.
  - **Tarjetas de la Suite en `HomeCommandTabs.tsx`** potenciadas con sus 4 micro-gráficos SVG únicos (`pyramid`, `ring`, `heatmap`, `bars`), `.fenix-spotlight`, `.fenix-reticle` y `fenix-scan-line`.
  - **Hero y columna derecha en `index.astro`:** botón `Descargas (29)` con `.fenix-border-beam` + Scramble Binario, franja de 4 KPIs como cápsula Split-Channel Spotlight y tarjeta inferior con CTA `Fenix →` en `.fenix-border-beam-hover`.
- Documentado el patrón Sonar 360° + LEDs en `docs/SISTEMA_VISUAL.md` (Sección 12, punto 13).

## v2.7.1 — 2026-12-09
- Extendido el **Border Beam** (`.fenix-border-beam-hover`) y el **Scramble Binario** (`[data-scramble]`) a todos los botones de navegación del header en `BaseLayout.astro` (con cero peso de hidratación extra).
- Accesos del **Footer Táctico HUD** migrados a cápsulas **Split-Channel con Spotlight Magnético** (`[data-spotlight-dock]`) + Scramble Binario, incluyendo accesos directos a `CV`, `LinkedIn`, `Ninja` y `Binario`.

## v2.7.0 — 2026-12-09
- Nuevo componente reutilizable de frontera `src/components/FenixFrontierLinks.tsx` integrado en `/sobre-mi`:
  - Botón **CV (`fenixbinario.com/aboutme/`)** con haz láser perimetral giratorio (`.fenix-border-beam` vía `@property` + `conic-gradient`), expansión horizontal suave en hover y decodificador binario (`useBinaryScramble`).
  - Módulo **Split-Channel 2-en-1** (`GH | NINJA | BINARIO`) para `github.com/fenixninja` y `github.com/fenixbinario` con spotlight magnético reactivo al cursor (`.fenix-spotlight`) y scramble binario individual.
- Documentados los 3 nuevos patrones de frontera en `docs/SISTEMA_VISUAL.md` (Sección 12, puntos 10–12).

## v2.6.1 — 2026-12-09
- Anillo orbital SVG táctico giratorio (`28s`) + micro-LED verde de presencia exterior en el avatar de `/sobre-mi` (sin tapar `#FRONTIER AI BUILDER`).
- Gráfico radial táctico mejorado en `VisitorTelemetryPanel.tsx` (cortes de `4px`, doble anillo punteado, leyenda apilada sin desbordamiento y etiqueta limpia `Escáner Puntos Ciegos`).
- Documentados los 3 nuevos patrones UX en `docs/SISTEMA_VISUAL.md` (Sección 12, puntos 7–9).

## v2.6.0 — 2026-12-09
- Nuevo **Footer Táctico HUD auto-ocultable** en `BaseLayout.astro`: micro-barra de `36px` en reposo que despliega la atribución `AESIA / SEDIA · CC-BY 4.0` y accesos rápidos solo al pasar el ratón (o tocar en móvil), eliminando el bloque antiguo de 3 columnas.
- Navbar simplificado (`fenix.ninja` → `Fenix`) y eliminadas todas las menciones visibles a "Kernel" en Home, Footer y `/sobre-mi`.
- Renovación completa de `/sobre-mi` (`sobre-mi.astro`): avatar circular transparente (`public/images/fenix-avatar.png`), copy moderno `#Frontier AI Builder` sin clichés de "marca personal" y CTA principal directo a LinkedIn (`https://www.linkedin.com/in/fenixbinario/`).
- Botón **`Descargar Todo (.ZIP · 29)`** en `DownloadsVault.tsx` (`/descargas`) con paquete oficial pre-empaquetado (`public/downloads/europa-fenix-paquete-oficial-aesia.zip`, 17,25 MB) organizado en carpetas `01-checklists-excel/` y `02-guias-pdf/`.

## v2.5.0 — 2026-12-09
- Nuevo panel interactivo **«Tu Caja Negra de Sesión»** (`src/components/VisitorTelemetryPanel.tsx`) integrado en `/sobre-mi`: muestra en tiempo real el tiempo total en foco, perfil detectado automáticamente, gráfico **Donut SVG** de distribución de atención, **Top 6 zonas por foco**, 4 micro-anillos de progreso real (`Módulos`, `Medidas L1–L9`, `Descargas`, `Puntos Ciegos`), descarga del **Informe Global .MD** y botón de borrado local (`100% localStorage`, 0 KB enviados a servidores).

## v2.4.0 — 2026-12-09
- Ampliado `FenixMicroViz.tsx` a **19 micro-gráficos SVG únicos** (`sandbox-5`, `ce-seal`, `kill-switch`, `data-filter`, `transparency-eye`, `precision-curve`, `failsafe-dual`, `log-chain`, `fria-balance` + helper `getGuideMicroViz("01".."16")`) para que cada tarjeta de `/guias`, `/casos` y `/descargas` tenga su propia insignia visual temática (con pulso carmesí al sonar audio).
- Diferenciación visual fuerte en `DownloadsVault.tsx` (`/descargas`): franja lateral de `3px` verde para `.XLSX` y carmesí para `.PDF`, insignia única por módulo y micro-barra proporcional al peso real (`size_kb`).

## v2.3.0 — 2026-12-09
- Ampliada la librería `FenixMicroViz.tsx` con 5 nuevos micro-gráficos SVG tácticos (`timeline`, `pulse-wave`, `radar-mini`, `vault-stack`, `kernel-nodes`) y añadida la utilidad CSS `.fenix-reticle` (escuadras ópticas carmesí en hover/activo).
- Nueva **Bóveda Interactiva** en `/descargas` (`DownloadsVault.tsx`): filtros instantáneos (`Todos`, `Checklists Excel`, `Ejemplo 05.01`, `PDF`), buscador en vivo, micro-viz `vault-stack`, focus timer y memoria local de descargas (`X/29` + sello verde `DESCARGADO`).
- Micro-viz y trucos UX desplegados en `/guias` y `/casos` (`pulse-wave` animado al sonar audio + `.fenix-reticle`), `/guias/[slug]` (`radar-mini` iluminando el eje activo), `/puntos-ciegos` (medidor LED de 10 segmentos en `FenixAlertBoard.tsx`), Home (`timeline` en `HomeCommandTabs.tsx`) y `/sobre-mi` (`kernel-nodes` + `shield-matrix`).
- Documentado el recetario completo en `docs/SISTEMA_VISUAL.md` (Sección 12).

## v2.2.1 — 2026-12-09
- Nuevo logo geométrico carmesí recortado con precisión (`640×271` transparente en `public/images/fenix-logo.png`, `favicon.png` `256×256` optimizado a 24 KB y tarjeta OpenGraph `1200×630` en `public/images/fenix-og.png`), aplicado en navbar, footer, Home y `/sobre-mi`, eliminando los logos anteriores y actualizando `R-UI-02`.

## v2.2.0 — 2026-12-09
- Exportación real a **Excel (`.xlsx`) 100% en el navegador** (`src/lib/excelExport.ts` con carga diferida de `write-excel-file/browser`) integrada en `ToolDeliverableHelper.tsx` y conectada en las 4 herramientas (`ChecklistEvaluator.tsx`, `RiskMatrixSimulator.tsx`, `RIAClassifier.tsx` y `DeadlinesCalculator.tsx`) con libros multi-hoja ya rellenos con las respuestas del usuario.

## v2.1.1 — 2026-12-09
- Generado el audio `public/audio/descargas.mp3` (`eleven_v4`, voz `Fenix`) e integrado `<GuideAudioPlayer />` en modo `COPILOTO FENIX // CENTRO DE DESCARGAS` en `src/pages/descargas.astro` (28 archivos MP3 activos).

## v2.1.0 — 2026-12-09
- Separación entre audios de escaparate (`/herramientas`, el *porqué*) y 4 nuevos audios **Modo Copiloto** (`tool-clasificador-uso.mp3`, `tool-checklists-uso.mp3`, `tool-matriz-uso.mp3`, `tool-plazos-uso.mp3`, el *cómo* paso a paso dentro de cada herramienta; 27 archivos MP3 activos en `public/audio/`).
- Prop `eyebrow` añadida a `GuideAudioPlayer.tsx` para mostrar `COPILOTO FENIX // CÓMO USAR ESTA PANTALLA` dentro de `/herramientas/*`.

## v2.0.1 — 2026-12-09
- Reproducción automática inteligente de la voz de Fénix sin añadir botones al header: `<ClientRouter />` en `BaseLayout.astro` para mantener el contexto de audio entre páginas, desbloqueo automático en el primer clic/tecla cuando el navegador bloquea la carga en frío (`NotAllowedError`), botón `Auto` persistente dentro de `GuideAudioPlayer.tsx` (`localStorage`) y bloqueo global `fenix-audio-playing` para evitar solapamientos entre reproductores.
- Autoplay instantáneo al seleccionar herramientas en `ToolsCommandCenter.tsx` (`/herramientas`) y módulos en `InteractiveCatalogDeck.tsx` (`/guias`).

## v2.0.0 — 2026-12-09
- Generados 4 nuevos audios persuasivos `eleven_v4` con voz clonada `Fenix` (`tool-clasificador.mp3`, `tool-checklists.mp3`, `tool-matriz.mp3`, `tool-plazos.mp3`; 23 archivos MP3 activos en `public/audio/`) explicando para qué sirve cada herramienta, qué entregable `.MD` se descarga y cómo integrarlo en el flujo real del equipo.
- `<GuideAudioPlayer />` integrado en las 4 páginas individuales (`/herramientas/clasificador`, `/herramientas/checklists`, `/herramientas/matriz-riesgos`, `/herramientas/plazos`) y en modo `compact` dentro de la Consola de Inspección sticky de `/herramientas` (`ToolsCommandCenter.tsx`).
- Nuevo componente reutilizable `src/components/ToolDeliverableHelper.tsx` (cero emojis) desplegado en las 4 herramientas: doble salida (`Descargar .MD` + `Copiar .MD`) y micro-guía interactiva de 1 clic (`Git / Docs as Code`, `Jira / Linear`, `Notion / Legal`) con ruta recomendada e instrucciones concretas de integración.

## v1.9.1 — 2026-12-09
- Regla **Cero Emojis** aplicada en todo `src/` (sustituidos por iconos Lucide y micro-gráficos SVG propios en la librería reutilizable `src/components/FenixMicroViz.tsx`: `pyramid`, `ring`, `heatmap`, `bars`, `shield-matrix`).
- Exportación `.MD` añadida también en `RiskMatrixSimulator.tsx` y `DeadlinesCalculator.tsx` (100% de herramientas con entregable descargable).
- `<ComplianceRadar />` integrado en vivo en `RIAClassifier.tsx` (al completar diagnóstico) y en `ChecklistEvaluator.tsx` (toggle `Ver Radar`), más nuevo exportador unificado `src/lib/executiveReport.ts` (`Informe Global .MD`) en el Radar y `/herramientas`.

## v1.9.0 — 2026-12-09
- Rediseño interactivo de `/herramientas` como Arsenal en 1 pantalla (`ToolsCommandCenter.tsx`): accesos rápidos por dolor, 4 tarjetas con mini-gráficos SVG únicos (pirámide de riesgo, anillo circular de progreso real `X/508`, mini-heatmap 5×5, barras de plazos `2d/10d/15d`), focus timers individuales y Consola de Inspección sticky.
- Generado el audio `public/audio/herramientas.mp3` con voz clonada `Fenix` (`eleven_v4` + subtítulos Reel) integrado en `/herramientas`.

## v1.8.1 — 2026-12-09
- Contadores de foco en vivo (`useFocusTimer`) extendidos a nivel de tarjeta/paso en toda la plataforma: `InteractiveCatalogDeck` (`/guias` y `/casos`), `FenixAlertBoard`, `ChecklistEvaluator`, `RiskMatrixSimulator`, `RIAClassifier` y `DeadlinesCalculator`.
- Página `/casos` migrada al Cockpit reutilizable `InteractiveCatalogDeck` para eliminar scroll largo y añadir filtros por sector y foco en vivo por caso.
- Corrección responsive del header (`max-w-[1440px]`, `whitespace-nowrap`, parpadeo de `:` por opacidad) para evitar saltos de línea en `GlobalFocusHud` y CTA `Diagnosticar IA`.

## v1.8.0 — 2026-12-09
- Telemetría de foco global en todas las páginas mediante `GlobalFocusHud.tsx` montado en `BaseLayout.astro`: cápsula táctica en el header con LED `LIVE`/`PAUSA`, tiempo de foco por página y popover desplegable con tiempo total web, top 5 secciones visitadas y botón `Reset` (`100% localStorage`).
- Integración de `useFocusTimer` también en las 3 pestañas de `HomeCommandTabs.tsx` (`Suite`, `Plazos 2025–2030`, `Puntos Ciegos`).

## v1.7.0 — 2026-12-09
- Nuevo componente reutilizable `src/components/FenixAlertBoard.tsx` (Escáner de Puntos Ciegos a ancho completo en 2 columnas, chips técnicos automáticos, filtros por tipo/estado, triaje `⚠ Me afecta` / `✓ Cubierto` guardado en `localStorage`, medidor de exposición y botón `Copiar .MD`).
- Aplicado a la pestaña `04 P. Ciegos` de las 16 guías (`GuideViewer.tsx`) y a la página global `/puntos-ciegos` (`src/pages/puntos-ciegos.astro`), eliminando el espacio vacío de media columna y las listas estáticas.
- Documentado en `docs/SISTEMA_VISUAL.md` (Sección 10) y `docs/ARQUITECTURA.md`.

## v1.6.0 — 2026-12-09
- Nuevo hook reutilizable `src/lib/useFocusTimer.ts`: cronómetro de foco por pestaña/sección con pausa automática (`visibilitychange` / `blur`), contador total minimalista y persistencia en `localStorage`.
- Barra sticky de `GuideViewer.tsx` rediseñada como HUD táctico en 2 zonas: 4 pasos numerados (`01 Legal`, `02 Ingeniería`, `03 Práctica`, `04 P. Ciegos`) con reloj individual y atajos de teclado `1`–`4`, cápsula minimalista `FOCUS MM:SS`, micro-barra de exploración de `2px` y panel desplegable `↓ Recursos ▾`.
- Documentado el patrón en `docs/SISTEMA_VISUAL.md` (Sección 9).

## v1.5.1 — 2026-12-09
- Nuevo componente reutilizable `FenixFlashcardDeck.tsx` con tipografía reforzada (`16–17 px`), escuadras técnicas, barrido `fenix-scan-line`, elevación en hover y giro 3D fluido (documentado en `docs/SISTEMA_VISUAL.md`, Sección 8).
- Metadatos oficiales de las guías replegados en el botón `ⓘ Ficha` junto a `PDF`/`XLSX` en `GuideViewer.tsx` para iniciar la lectura sin desplazamiento vertical innecesario.
- Badges inclinados estilo Fenix (`-skew-x-12` + glow carmesí) para indicadores interactivos en `GuideFlashcards.tsx` y `GuideQuiz.tsx`.

## v1.5.0 — 2026-12-09
- Motor compartido de progreso y Radar (`src/lib/radarProgress.ts`) conectando Home (`ComplianceRadar.tsx`), los 16 módulos (`GuideViewer.tsx`) y los 12 checklists en `localStorage`.
- Test Express de 60 segundos integrado en `ComplianceRadar.tsx` con CTA claro en `Mi Estado`, 6 preguntas prácticas (1 por pilar) y polígono SVG animándose en vivo al responder.
- Rediseño del interior de `/guias/[slug]` a Workspace por pestañas (sin scroll largo), barra superior de salto entre módulos (`← | 01..16 | →`), etiquetas clicables con deep-link a `/guias?cat/mission/q`, 3 micro-hitos (`Audio`, `Leído`, `Test`), widget en vivo del pilar del Radar y módulos relacionados.

## v1.4.0 — 2026-12-09
- Rediseño de la Home (`/`) a Centro de Mando en 1 pantalla (`max-w-[1440px]`), eliminando el scroll largo mediante el módulo de 3 pestañas `HomeCommandTabs.tsx`.
- Nuevo componente reutilizable `ComplianceRadar.tsx`: gráfico de radar SVG interactivo de 6 pilares del EU AI Act con glow carmesí, 3 presets de empresa (`Startup LLM`, `SaaS RRHH`, `Salud / Crítico`), modo `Mi Estado` en vivo desde `localStorage`, vértices clicables y detección automática de `Brecha #1`.
- Documentado el patrón de Home + Radar en `docs/SISTEMA_VISUAL.md` (Sección 6).

## v1.3.1 — 2026-12-09
- Corrección responsive en modo `compact` de `GuideAudioPlayer.tsx` para apilar cabecera y controles en filas separadas dentro de la Consola derecha de `InteractiveCatalogDeck` sin solapamientos.
- Documentada la regla de contenedores estrechos (`compact={true}`) en `docs/SISTEMA_VISUAL.md` y `docs/AUDIO_Y_COPYWRITING_VOZ.md`.

## v1.3.0 — 2026-12-09
- Componente reutilizable y responsive `InteractiveCatalogDeck.tsx` (patrón Cockpit Maestro-Detalle `max-w-[1440px]`: barra de comando con rutas rápidas, filtros y búsqueda + grid compacto con botón `▶` directo + Consola Fenix sticky con audio y subtítulos Reel en vivo).
- Rediseño completo de `/guias` con hooks persuasivos únicos por módulo (`src/data/guideCatalogMeta.ts`), eliminando etiquetas repetitivas y reduciendo drásticamente el scroll.
- Patrón reutilizable documentado en `docs/SISTEMA_VISUAL.md` (Sección 5).

## v1.2.0 — 2026-12-09
- Capa interactiva completa en las 16 guías: 48 Flashcards 3D de auditoría AESIA (`GuideFlashcards.tsx`), 48 preguntas de test práctico con progreso en `localStorage` (`GuideQuiz.tsx`, `GuidesProgressBanner.tsx`), barra de progreso de lectura y secciones colapsables (`GuideViewer.tsx`).
- Generación de 18 audios en español con voz clonada `Fenix` (`eleven_v4`, `mp3_44100_128`) para Home, Puntos Ciegos y Guías 01–16 (`scripts/generate_audio.py`), archivando la versión previa en `public/audiolatam/`.
- Reproductor `GuideAudioPlayer.tsx` actualizado con barra de progreso a 60 fps (`requestAnimationFrame`), subtítulos sincronizados estilo Reel (`CC`) y limpieza automática de Audio Tags en texto visible.
- Documentación de tono de voz, fórmula de copy persuasivo y flujo ElevenLabs añadida en `docs/AUDIO_Y_COPYWRITING_VOZ.md`.

## v1.1.0 — 2026-12-09
- Alineación de `K_apariencia` con la identidad visual real de `https://unicornstamers.com/` (`void` `#050505`/`#0A0A0A`/`#121212`, `crimson` `#DC2626`/`#EF4444`/`#7F1D1D`, `Orbitron` + `Rajdhani` + `font-mono`, `bg-cyber-grid`, geometría afilada e inclinada `-skew-x-12`).
- Documentación canónica añadida en `docs/SISTEMA_VISUAL.md` y limpieza de activos legacy (`public/fonts/`, `public/images/fenix_poligon.png`).
- Validadores `R-UI-01` y `R-UI-02` actualizados con bloqueo determinista anti-regresión contra tokens legacy (`#F25C1F`, `#32C6C0`, `Ethnocentric`, `Cinderblock`).

## v1.0.0 — 2026-12-09
- Composición inicial: `K_seguridad ⊕ K_datos ⊕ K_apariencia ⊕ K_estatico`.
- Red de Petri con patrón Fork-Join y arcos de rollback (`kernel/petri_net.json`).
- 16 requisitos verificables automáticamente (`R-SEC-01..04`, `R-DAT-01..04`, `R-UI-01..04`, `R-STA-01..04`).
- Motor determinista local (`kernel/engine.py`) con traza inmutable (`kernel/trace.jsonl`).
