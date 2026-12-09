# AGENTS.md — Gobernanza de `europa.fenix.ninja`

Este repositorio se construye bajo la metodología **Kernel Engine**:

$$\text{App} = \text{IA} \triangleright (K_{\text{seguridad}} \oplus K_{\text{datos}} \oplus K_{\text{apariencia}} \oplus K_{\text{estatico}})(d) \implies (\text{App} \models R) \land \text{Traza}(\text{App})$$

## Reglas invariantes
1. **Jerarquía de gobernanza (Axioma 3):** En cualquier conflicto entre requisitos prevalece estrictamente **Seguridad > Datos > Apariencia > Estático**.
2. **Control determinista (Axiomas 1 y 2):** Ninguna fase se considera completada hasta ejecutar `python3 kernel/engine.py fire <transicion>` y obtener `ok` en todos sus checks.
3. **Sin mutación manual de estado:** Está prohibido editar `kernel/state.json` o `kernel/trace.jsonl` a mano; solo `kernel/engine.py` escribe en ellos.
4. **Completitud (Axioma 5):** No existe entrega válida hasta que `python3 kernel/engine.py verify-all` confirme que el 100% de los requisitos $r \in R$ están en estado `ok`.
5. **Privacidad y licencia:**
   - Todas las herramientas interactivas operan **100% en el navegador** (cero envío de datos de usuario a terceros).
   - Todo material derivado de AESIA/SEDIA debe mantener atribución explícita **Creative Commons Atribución 4.0 Internacional (CC-BY 4.0)**.
   - Todas las descargas deben pasar exclusivamente por el componente `<DownloadGate />` y el manifiesto `src/data/downloads.ts`.
