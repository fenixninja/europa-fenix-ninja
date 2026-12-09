# Arquitectura de `europa.fenix.ninja`

## 1. Visión General
`europa.fenix.ninja` es una plataforma estática interactiva de marca personal (**fenix.ninja**) centrada en el **Reglamento de Inteligencia Artificial de la UE (RIA / EU AI Act — Reglamento (UE) 2024/1689)** y el paquete práctico de guías y checklists de **AESIA / SEDIA**.

## 2. Stack Tecnológico
- **Framework:** Astro 5 (`output: "static"`) — compila HTML, CSS y JS estático en `dist/`, ideal para GitHub Pages y SEO técnico.
- **Islas interactivas:** React 19 (`client:load` / `client:visible`) únicamente en las herramientas que requieren estado en cliente (Clasificador RIA, Autoevaluador de los 12 Checklists, Simulador de Matriz de Riesgos Art. 9, Calculadora de Plazos, Selector de Perfil Legal/Tech).
- **Estilos:** Tailwind CSS v4 + sistema visual oficial de `https://unicornstamers.com/` documentado en [docs/SISTEMA_VISUAL.md](./SISTEMA_VISUAL.md) (`void-900 #050505`, `void-800 #0A0A0A`, `crimson-600 #DC2626`, `crimson-500 #EF4444`, `bg-cyber-grid`, geometría afilada/inclinada `-skew-x-12` y fuentes `Orbitron` + `Rajdhani` + `font-mono`).
- **Pipeline de datos:** `scripts/sync_content.py` (Python + `openpyxl`) lee la carpeta fuente (`Checklists y ejemplos`) y genera JSON tipado y validado en `src/data/generated/`.

## 3. Estrategia de Descargas con Registro Previo (`<DownloadGate />`)
Todas las descargas del sitio están centralizadas en:
- `src/data/downloads.ts` — catálogo único de activos descargables (12 checklists `.xlsx`, ejemplo `05.01`, 16 guías PDF).
- `src/lib/downloadGate.ts` — capa de abstracción controlada por `PUBLIC_DOWNLOAD_GATE_MODE`:
  - **`open` (Fases iniciales):** descarga directa desde `/downloads/...` para validar UX y flujo completo en GitHub Pages.
  - **`auth` (Fase final):** muestra modal de registro/login, autentica al usuario contra un backend externo ligero (p. ej. Supabase Auth + Storage con URLs firmadas o Cloudflare Worker + R2) y entrega un enlace firmado de un solo uso sin exponer los ficheros en el repositorio público.

## 4. Privacidad por Diseño
Las herramientas interactivas (Clasificador RIA, Autoevaluador `L1–L9`, Simulador de Riesgos Art. 9 y Calculadora de Plazos) se ejecutan **100% en cliente** con persistencia opcional en `localStorage`. Ningún dato introducido por el visitante sobre sus sistemas de IA se transmite a servidores externos.
