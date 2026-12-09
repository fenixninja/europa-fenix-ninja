# Guía de Audio, Voz y Copywriting (`eleven_v4` · `europa.fenix.ninja`)

Este documento define **cómo habla Fénix en los audios de la plataforma**, cómo se redacta el copy persuasivo para locución natural en español y cómo se generan e integran los archivos `.mp3` con **ElevenLabs `eleven_v4`** y subtítulos estilo Reel.

---

## 1. Identidad Vocal y Reglas de Copywriting

Los audios de `europa.fenix.ninja` **no son resúmenes académicos ni lecturas literales de PDFs**. Deben sonar como una conversación directa, humana y persuasiva entre profesionales de tecnología y negocio.

### Reglas invariantes de estilo
1. **Prohibido lenguaje robótico o de manual:**
   - **Nunca** empezar con *"Briefing de la guía..."*, *"En esta guía veremos..."* ni repetir la palabra **"guía"**.
   - **Nunca** leer tablas Markdown, viñetas literales, códigos NIPO ni URLs crudas.
2. **Habla en español natural (escrito para el oído, no para la vista):**
   - Escribe números y siglas como se pronuncian: *"uno a ene"* (`1:N`), *"artículo 10 punto 5"* (`Art. 10.5`), *"europa punto fénix punto ninja"*, *"quinientas ocho medidas"*.
   - Usa puntos suspensivos `...` para provocar pausas breves y naturales sin cortar la frase.
3. **Orientado siempre a valor real (empresa o carrera profesional):**
   - Cada audio debe responder implícitamente a: *"¿Por qué me importa esto hoy en mi trabajo o en mi empresa?"*
   - Incluir siempre **al menos un ejemplo concreto y reconocible** (un contrato enterprise bloqueado, un modelo de RRHH que te reclasifica como Proveedor, un agente conectado al CRM con prompt injection, borrar logs tras un incidente grave, etc.).
4. **Duración y extensión óptima:**
   - Entre **600 y 810 caracteres** por pieza (~40 a 55 segundos de audio).
   - Suficiente para enganchar, enseñar los puntos clave y motivar a profundizar en la página sin cansar.

---

## 2. Fórmula de Copy en 4 Actos

Todos los guiones en [src/data/guideInteractions.ts](../src/data/guideInteractions.ts) siguen esta estructura probada:

| Acto | Objetivo | Tag `v4` habitual | Ejemplo real |
| :--- | :--- | :--- | :--- |
| **1. Gancho humano** | Romper la indiferencia con una pregunta incómoda o verdad directa | `[curious]`, `[serious]` o `[warmly]` | *`[curious]` ¿Sabías que puedes comprar una herramienta de IA hecha por otro y, sin darte cuenta, heredar toda la responsabilidad legal del fabricante?* |
| **2. Puntos clave** | Explicar qué va a dominar en lenguaje claro y directo | `[confident]` | *`[confident]` Aquí vas a entender en minutos cómo funciona la pirámide de riesgo europea...* |
| **3. Escenario real / Alerta** | Aterrizar el riesgo o la oportunidad en un caso tangible de empresa | `[dramatic]` o `[serious]` | *`[dramatic]` Tu empresa contrata un modelo para filtrar currículums, le pone su logo... y el artículo 25 os convierte en Proveedores legales.* |
| **4. Cierre de valor profesional** | Conectar el aprendizaje con ventaja competitiva o crecimiento profesional | `[softly]` | *`[softly]` Saber esto antes de firmar un contrato te evita meses de retrabajo y te posiciona como el profesional que protege a su empresa.* |

---

## 3. Catálogo de Audio Tags (`eleven_v4`)

ElevenLabs `eleven_v4` interpreta etiquetas entre corchetes `[ ]` como instrucciones de actuación sin leerlas en voz alta. En la interfaz web ([GuideAudioPlayer.tsx](../src/components/GuideAudioPlayer.tsx)), estos tags se eliminan automáticamente con `replace(/\[[^\]]+\]\s*/g, "")` tanto en los subtítulos estilo Reel como en el texto completo desplegable.

| Tag | Efecto vocal en `Fenix` | Cuándo usarlo |
| :--- | :--- | :--- |
| `[warmly]` | Cercano, acogedor, profesional | Aperturas amigables y bienvenidas |
| `[curious]` | Inquisitivo, abre conversación | Preguntas retóricas que enganchan al oyente |
| `[confident]` | Firme, estructurado, autoridad tranquila | Explicación de conceptos clave y marcos del RIA |
| `[serious]` | Más pausado y sobrio | Advertencias legales, riesgos ocultos y errores frecuentes |
| `[dramatic]` | Énfasis marcado en momentos críticos | Consecuencias graves (sanciones, incidentes Art. 73, prompt injection) |
| `[softly]` | Reflexivo y cercano | Cierres que refuerzan el beneficio profesional |

---

## 4. Arquitectura Técnica del Audio y Subtítulos Reel

### Activos y carpetas
- **`public/audio/` (28 archivos activos en producción):**
  - `home.mp3` — Bienvenida en `/` ([src/pages/index.astro](../src/pages/index.astro))
  - `puntos-ciegos.mp3` — Manifiesto en `/puntos-ciegos` ([src/pages/puntos-ciegos.astro](../src/pages/puntos-ciegos.astro))
  - `herramientas.mp3` — Arsenal interactivo en `/herramientas` ([src/pages/herramientas/index.astro](../src/pages/herramientas/index.astro))
  - `casos.mp3` — Cómo clonar los 5 casos patrón del Sandbox a tu caso de uso en `/casos` ([src/pages/casos.astro](../src/pages/casos.astro))
  - `descargas.mp3` — Copiloto del paquete oficial en `/descargas` ([src/pages/descargas.astro](../src/pages/descargas.astro))
  - `tool-clasificador.mp3`, `tool-checklists.mp3`, `tool-matriz.mp3`, `tool-plazos.mp3`, `tool-notificacion.mp3`, `tool-mcp.mp3` — Cápsulas de escaparate (*porqué* y entregable) en la Consola de Inspección de `/herramientas` ([src/components/ToolsCommandCenter.tsx](../src/components/ToolsCommandCenter.tsx))
  - `tool-clasificador-uso.mp3`, `tool-checklists-uso.mp3`, `tool-matriz-uso.mp3`, `tool-plazos-uso.mp3`, `tool-notificacion-uso.mp3`, `tool-mcp-uso.mp3` — Cápsulas **Modo Copiloto** (*cómo usar la pantalla paso a paso*) dentro de `/herramientas/*`
  - `guia-01.mp3` … `guia-16.mp3` — Cápsulas interactivas en `/guias/[slug]` ([src/components/GuideViewer.tsx](../src/components/GuideViewer.tsx))
- **`public/audiolatam/` (16 archivos archivados):**
  - Copia de respaldo de la primera tanda de audios generados en español neutro/LATAM (`guia-01.mp3` … `guia-16.mp3`) para futura versión regional.

### Configuración ElevenLabs (`scripts/generate_audio.py`)
- **Voz clonada:** `Fenix` (`ELEVENLABS_VOICE_ID=go2sPdhRA6jSLdwGHf8d`)
- **Modelo:** `ELEVENLABS_MODEL_ID=eleven_v4`
- **Formato:** `mp3_44100_128` (44,1 kHz · 128 kbps, máxima calidad MP3 del plan `starter`)
- **Idioma:** `language_code: "es"`
- **Voice settings:** `stability: 0.50`, `similarity_boost: 0.78`
- **Coste verificado:** ~`0,4` créditos por carácter en `eleven_v4` (tanda inicial de 18 audios = `4.798` créditos; 4 audios de herramientas = `2.528` caracteres = **`1.012` créditos** reales).
- **Seguridad (`K_seguridad` / `R-SEC-03`):** la clave `ELEVENLABS_API_KEY` reside exclusivamente en `.env` local (ignorado por `.gitignore`) y nunca se sube a Git. En producción la web reproduce `.mp3` estáticos sin ninguna llamada externa.

### Reproductor y Subtítulos Estilo Reel (`src/components/GuideAudioPlayer.tsx`)
- **Dos modos responsive (`compact={false}` vs. `compact={true}`):**
  - En ancho completo (Home, Puntos Ciegos y página de guía) usa diseño horizontal en desktop (`md:flex-row`).
  - Dentro de contenedores estrechos o sidebars (como la Consola Fenix de `InteractiveCatalogDeck`), **`compact={true}` apila obligatoriamente en 2 filas** (cabecera `Play + VOZ FENIX + título` arriba y franja de controles `-10s / +10s / 1x / CC / Texto` debajo) para evitar cualquier solapamiento en paneles de ~380 px.
- **Barra de progreso fluida a 60 fps:** lectura inmediata de `el.duration` en hidratación + eventos `loadedmetadata`, `durationchange`, `canplay`, `timeupdate` + bucle `requestAnimationFrame` durante reproducción.
- **Motor Singleton Global (`src/lib/audioEngine.ts` + `<ClientRouter />` en `BaseLayout.astro`):**
  - Toda la plataforma comparte **un único objeto `HTMLAudioElement` persistente en `window.__fenixAudioEngine`**.
  - Garantiza físicamente que **nunca puedan solaparse dos voces** entre islas Astro (incluso en `/herramientas` con dos reproductores simultáneos).
  - Mantiene el desbloqueo de usuario de Brave/Chrome/Safari entre navegaciones SPA (`ClientRouter`), logrando reproducción automática continua tras el primer clic del visitante y respuesta instantánea del botón Play/Pause sin colisiones.
  - Botón interno **`Auto`** persistente en `localStorage` (`fenix_auto_voice_v1`, sin botones extra en el header) y aviso `CLIC PARA ACTIVAR VOZ` si el navegador bloquea la primera carga en frío.
- **Subtítulos tipo Reel / Karaoke (0 créditos extra):**
  - Divide el texto limpio en bloques de 5–7 palabras respetando pausas naturales (`.` `?` `!` `,` `...`).
  - Calcula el peso temporal de cada palabra por longitud fonética y puntuación.
  - Ilumina en vivo la palabra activa en rojo carmesí (`#EF4444` + glow), las anteriores en blanco y las siguientes en gris.
  - Botón `CC` para activar/ocultar subtítulos, velocidad `1x / 1.25x / 1.5x / 2x`, salto `±10s` y visor de texto completo.

---

## 5. Cómo Regenerar o Añadir Nuevos Audios

1. Edita o añade el guion con sus Audio Tags en [src/data/guideInteractions.ts](../src/data/guideInteractions.ts).
2. Asegúrate de tener `.env` local con `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID=go2sPdhRA6jSLdwGHf8d` y `ELEVENLABS_MODEL_ID=eleven_v4`.
3. Ejecuta el generador:
   ```bash
   # Generar solo un audio concreto (ej. home o guia-01)
   python3 scripts/generate_audio.py --only guia-01 --force

   # Generar solo los que falten (no sobreescribe existentes)
   python3 scripts/generate_audio.py
   ```
4. Verifica el build, todos los checks del Kernel y la **suite automatizada de audio E2E en navegador real (28 páginas + 33 MP3s + cambio de tarjeta en `/herramientas`)**:
   ```bash
   python3 kernel/engine.py verify-all
   npm run test:audio
   ```
   El test ([scripts/test_audio_all_pages.py](../scripts/test_audio_all_pages.py)) levanta `dist/` en local, abre Brave/Chromium en modo headless y comprueba en cada una de las 25 páginas que:
   - Todos los 28 `.mp3` existen, superan 50 KB y tienen cabecera ID3/MPEG válida.
   - Hay `0` errores JS o de hidratación en consola.
   - El audio arranca automáticamente (`!audio.paused && audio.currentTime > 0 && duration > 5s`).
   - El bloqueo de voz única (`fenix-audio-playing`) mantiene `playingCount === 1` incluso al cambiar entre tarjetas en `/herramientas`.
