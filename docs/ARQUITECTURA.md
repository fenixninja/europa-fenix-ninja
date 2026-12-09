# Arquitectura de `europa.fenix.ninja`

## 1. Visión General
`europa.fenix.ninja` es una plataforma estática interactiva de marca personal (**fenix.ninja**) centrada en el **Reglamento de Inteligencia Artificial de la UE (RIA / EU AI Act — Reglamento (UE) 2024/1689)** y el paquete práctico de guías y checklists de **AESIA / SEDIA**.

## 2. Stack Tecnológico
- **Framework:** Astro 5 (`output: "static"`) — compila HTML, CSS y JS estático en `dist/`, ideal para GitHub Pages y SEO técnico.
- **Islas interactivas:** React 19 (`client:load` / `client:visible`) únicamente en las herramientas que requieren estado en cliente (Clasificador RIA, Autoevaluador de los 12 Checklists, Simulador de Matriz de Riesgos Art. 9, Calculadora de Plazos, Asistente de Notificación y Registro AESIA/UE, Selector de Perfil Legal/Tech).
- **Estilos:** Tailwind CSS v4 + sistema visual oficial de `https://unicornstamers.com/` documentado en [docs/SISTEMA_VISUAL.md](./SISTEMA_VISUAL.md) (`void-900 #050505`, `void-800 #0A0A0A`, `crimson-600 #DC2626`, `crimson-500 #EF4444`, `bg-cyber-grid`, geometría afilada/inclinada `-skew-x-12` y fuentes `Orbitron` + `Rajdhani` + `font-mono`).
- **Pipeline de datos:** `scripts/sync_content.py` (Python + `openpyxl`) lee la carpeta fuente (`Checklists y ejemplos`) y genera JSON tipado y validado en `src/data/generated/`.

## 3. Estrategia de Descargas con Registro Previo (`<DownloadGate />`)
Todas las descargas del sitio están centralizadas en:
- `src/data/downloads.ts` — catálogo único de activos descargables (12 checklists `.xlsx`, ejemplo `05.01`, 16 guías PDF).
- `src/lib/downloadGate.ts` — capa de abstracción controlada por `PUBLIC_DOWNLOAD_GATE_MODE`:
  - **`open` (Fases iniciales):** descarga directa desde `/downloads/...` para validar UX y flujo completo en GitHub Pages.
  - **`auth` (Fase final):** muestra modal de registro/login, autentica al usuario contra un backend externo ligero (p. ej. Supabase Auth + Storage con URLs firmadas o Cloudflare Worker + R2) y entrega un enlace firmado de un solo uso sin exponer los ficheros en el repositorio público.

## 4. Privacidad por Diseño
Las herramientas interactivas (Clasificador RIA, Autoevaluador `L1–L9`, Simulador de Riesgos Art. 9, Calculadora de Plazos y Asistente de Notificación AESIA/UE), así como el progreso de dominio de las 16 guías (`europa_fenix_guide_progress_v1`), se ejecutan **100% en cliente** con persistencia opcional en `localStorage` (`fenix_ria_classifier_v1`, `fenix_ria_notification_v1`). Ningún dato introducido por el visitante sobre sus sistemas de IA se transmite a servidores externos.

## 5. Capa Interactiva y Audio (`unicornstamers.com` + ElevenLabs `v4`)
Para transformar la lectura normativa en experiencia activa y memorable:
- **31 Audios estáticos (`public/audio/`):** generados con la voz clonada `Fenix` (`eleven_v4`, `mp3_44100_128`) para Home, Puntos Ciegos, `/casos`, `/herramientas` (general + 5 cápsulas de escaparate), 5 cápsulas **Modo Copiloto** dentro de `/herramientas/*`, `/descargas` y las 16 guías (con respaldo regional en `public/audiolatam/`). Ver metodología completa de tono, copy persuasivo y Audio Tags en [docs/AUDIO_Y_COPYWRITING_VOZ.md](./AUDIO_Y_COPYWRITING_VOZ.md).
- **Reproductor con Subtítulos Estilo Reel y Autoplay Inteligente (`src/components/GuideAudioPlayer.tsx` + `<ClientRouter />` en `BaseLayout.astro`):** progreso a 60 fps (`requestAnimationFrame`), salto `±10s`, velocidad `1x–2x`, botón `CC` con resaltado karaoke palabra por palabra, botón `Auto` persistente en `localStorage` (sin añadir botones al header), desbloqueo en primer clic ante bloqueo de autoplay del navegador, bloqueo global `fenix-audio-playing` para evitar solapamientos, modo `compact` de 2 filas en sidebars y prop `eyebrow` para distinguir **Modo Copiloto** en herramientas y descargas.
- **Cockpit Reutilizable (`src/components/InteractiveCatalogDeck.tsx`) y Radar de Cumplimiento (`src/components/ComplianceRadar.tsx`):** catálogo maestro-detalle aplicado en `/guias` y `/casos` con filtros/rutas, reloj de foco por tarjeta y audio en vivo, más radar SVG interactivo de 6 pilares con Test Express de 60 s conectado a `src/lib/radarProgress.ts`.
- **48 Flashcards 3D Reutilizables (`src/components/FenixFlashcardDeck.tsx` + `GuideFlashcards.tsx`):** tarjetas con tipografía legible, escuadras técnicas, barrido `fenix-scan-line` y giro 3D (*Pregunta del auditor* → *Evidencia requerida*).
- **48 Preguntas de Test Práctico (`src/components/GuideQuiz.tsx`):** 3 casos reales por módulo con feedback legal inmediato y progreso conectado al Radar (`localStorage`).
- **Workspace de Módulo sin scroll largo + HUD de Foco (`src/components/GuideViewer.tsx` + `src/lib/useFocusTimer.ts`):** navegación superior `← | 01..16 | →`, etiquetas clicables con deep-link, 3 micro-hitos (`Audio`, `Leído`, `Test`), ficha oficial colapsable (`ⓘ`), panel desplegable `↓ Recursos ▾`, atajos `1`–`4` y cronómetro de foco por sección + contador total minimalista (`FOCUS MM:SS`) con pausa automática al perder visibilidad (`localStorage`).
- **Escáner de Puntos Ciegos Reutilizable (`src/components/FenixAlertBoard.tsx`):** aplicado tanto en la pestaña `04 P. Ciegos` de los 16 módulos como en `/puntos-ciegos`, con grid completo de 2 columnas, chips normativos automáticos, triaje interactivo (`Me afecta` / `Cubierto` en `localStorage`) y exportación `.MD` al portapapeles.
- **Arsenal Interactivo y Helper de Entregables (`src/components/ToolsCommandCenter.tsx` + `src/components/ToolDeliverableHelper.tsx` + `src/lib/excelExport.ts`):** vista en 1 pantalla en `/herramientas` con micro-gráficos SVG propios (`FenixMicroViz.tsx`), consola sticky con audio de escaparate e integración directa en las 5 herramientas (`/herramientas/*`) con triple salida 100% client-side (`Descargar .MD`, `Descargar Excel (.xlsx)` multi-hoja vía `write-excel-file/browser` cargado bajo demanda, y `Copiar .MD`) más micro-guía de 1 clic (`Git / Docs as Code`, `Jira / Linear`, `Notion / Legal`).
