# europa.fenix.ninja — Plataforma Interactiva del Reglamento de IA (EU AI Act)

Web estática de marca personal (**fenix.ninja**) desplegable en **GitHub Pages**, construida bajo arquitectura determinista de Kernels:

$$\text{europa.fenix.ninja} = \text{IA} \triangleright (K_{\text{seguridad}} \oplus K_{\text{datos}} \oplus K_{\text{apariencia}} \oplus K_{\text{estatico}})(d) \implies (\text{App} \models R) \land \text{Traza}(\text{App})$$

## Qué incluye
- **16 Guías interactivas** de AESIA/SEDIA con selector instantáneo de perfil: **Dirección / Legal / Compliance** vs. **Ingeniería / ML / DevOps**, más bloques de omisiones y puntos ciegos.
- **Suite interactiva 100% client-side (0 datos enviados a terceros):**
  - **Clasificador de Riesgo y Rol RIA** (exclusiones Art. 2, trampa de reclasificación Art. 25, EIDF/FRIA, Anexo VI/VII + exportación `.md`).
  - **Autoevaluador Web de los 12 Checklists** (`508` filas `Autoeval MG`, escala `L1–L9`, cuestiones orientativas oficiales, `localStorage` y exportación `.md`).
  - **Simulador de Matriz de Riesgos 5×5 (Art. 9)** precargado con los 2 casos completos del Excel `05.01` (*Promoción de empleados* y *Bomba de insulina*).
  - **Calculadora de Plazos Art. 73 e Incidentes** (`2 / 10 / 15 días`, `6 meses` logs, `10 años` documentación técnica).
- **Puntos Ciegos del EU AI Act** (LLMs, RAG, APIs de terceros, falta de `prEN`, choques con RGPD) y **5 Casos Patrón**.
- **Centro de Descargas (29 archivos oficiales CC-BY 4.0)** centralizado en `<DownloadGate />` listo para activar registro previo (`PUBLIC_DOWNLOAD_GATE_MODE=auth`) en la fase final.

## Comandos principales
```bash
# Re-sincronizar datos desde los .md y .xlsx fuente
npm run sync

# Desarrollo local
npm run dev

# Build estático para GitHub Pages (genera dist/)
npm run build

# Motor determinista del Kernel
python3 kernel/engine.py status
python3 kernel/engine.py verify-all
```

## Documentación
- [docs/SISTEMA_VISUAL.md](./docs/SISTEMA_VISUAL.md) *(especificación oficial de colores, fuentes y estilo `unicornstamers.com`)*
- [docs/ARQUITECTURA.md](./docs/ARQUITECTURA.md)
- [docs/DESPLIEGUE_GITHUB_PAGES.md](./docs/DESPLIEGUE_GITHUB_PAGES.md)
- [docs/KERNEL_Y_TRAZABILIDAD.md](./docs/KERNEL_Y_TRAZABILIDAD.md)
- Traza inmutable del motor: [kernel/trace.jsonl](./kernel/trace.jsonl)

## Licencia y Atribución
Los PDFs, checklists Excel y el ejemplo `05.01` son obra de **AESIA / SEDIA (Ministerio para la Transformación Digital y de la Función Pública)** bajo licencia **Creative Commons Atribución 4.0 Internacional (CC-BY 4.0)**.
