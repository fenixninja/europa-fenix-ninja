export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  article: string;
  explanation: string;
}

export interface AuditFlashcard {
  question: string;
  evidence: string;
  tag: string;
}

export interface GuideInteraction {
  number: string;
  audioUrl: string;
  audioTitle: string;
  audioScript: string;
  flashcards: AuditFlashcard[];
  quiz: QuizQuestion[];
}

export const SITE_AUDIO_BRIEFS = {
  home: {
    id: "home",
    audioUrl: "/audio/home.mp3",
    audioTitle: "Bienvenida // De la teoría a la arquitectura real",
    audioScript:
      "[warmly] Hola, soy Fénix. Si trabajas con inteligencia artificial en Europa, seguro que te han pasado un PDF de cientos de páginas del Reglamento Europeo y has pensado... por dónde empiezo. [confident] Aquí lo he convertido en herramientas prácticas que puedes usar hoy mismo: clasifica tu sistema en dos minutos, alterna entre enfoque de dirección o ingeniería en un clic y evalúa quinientas ocho medidas sin enviar ni un dato fuera de tu navegador. [softly] Ya seas CTO, consultor o lideres producto, dominar esto te convierte en la persona que desbloquea proyectos en lugar de frenarlos. Empieza por el clasificador... y pasa de la teoría a la arquitectura real.",
  },
  puntosCiegos: {
    id: "puntos-ciegos",
    audioUrl: "/audio/puntos-ciegos.mp3",
    audioTitle: "Puntos Ciegos // Lo que nadie te cuenta en producción",
    audioScript:
      "[serious] Te voy a ahorrar un susto gordo: rellenar los doce Excel oficiales no significa que tu sistema sea seguro ni legal en producción. [confident] Aquí vas a descubrir exactamente lo que nadie te cuenta cuando despliegas modelos modernos. [dramatic] Imagina lanzar un agente con LLM conectado a los datos internos de tu empresa y sufrir una inyección de prompt... o descubrir que el proveedor de tu API cambió el modelo por debajo sin avisarte, justo el día antes de una auditoría. [softly] Además verás el choque real entre guardar logs seis meses y el derecho al olvido del RGPD. Dominar estos puntos ciegos es lo que separa a un equipo que solo rellena papeles de uno que de verdad controla su IA.",
  },
  herramientas: {
    id: "herramientas",
    audioUrl: "/audio/herramientas.mp3",
    audioTitle: "Arsenal Interactivo // De la teoría a la acción 100% privada",
    audioScript:
      "[warmly] Si ya entiendes las reglas del juego, aquí es donde pasas de la teoría a la acción real en tu empresa. [confident] He diseñado seis herramientas que funcionan cien por cien en tu navegador o en local en tu IDE, sin enviar ni un solo dato confidencial a ningún servidor externo. [curious] ¿No tienes claro si tu producto entra en alto riesgo, si el artículo 25 te convierte en fabricante o si tienes que notificar a AESIA o al Registro Europeo? En dos minutos lo despejas con enlaces oficiales y plantillas listas en Markdown. [dramatic] Además evalúas las quinientas ocho medidas, simulas matrices cinco por cinco, calculas plazos críticos de incidentes... e incluso conectas nuestro servidor MCP directo a Cursor, Claude o Antigravity para auditar tu código real. [softly] Elige la herramienta que necesitas hoy... y llévate un informe listo para dirección o auditoría.",
  },
  toolClasificador: {
    id: "tool-clasificador",
    audioUrl: "/audio/tool-clasificador.mp3",
    audioTitle: "01 // Clasificador de Riesgo y Rol RIA",
    audioScript:
      "[curious] ¿Tu sistema de IA entra en alto riesgo o te has convertido en fabricante sin saberlo por el artículo 25? [confident] En dos minutos este clasificador despeja tu régimen legal, tu plazo límite y si necesitas marcado CE o evaluación en derechos fundamentales. [dramatic] Al terminar te descargas un diagnóstico en Markdown listo para actuar, con tu rol efectivo y hoja de ruta paso a paso. [softly] Puedes guardarlo directamente en la carpeta de cumplimiento de tu repositorio Git, pegarlo en Notion para alinear a dirección y legal, o adjuntarlo al inicio de tu expediente técnico del Anexo 4.",
  },
  toolChecklists: {
    id: "tool-checklists",
    audioUrl: "/audio/tool-checklists.mp3",
    audioTitle: "02 // Autoevaluador Web L1–L9 (508 medidas)",
    audioScript:
      "[warmly] Rellenar doce hojas de Excel con quinientas ocho medidas puede paralizar a cualquier equipo... aquí lo conviertes en sprints claros sin enviar ni un dato fuera de tu navegador. [confident] Evalúas cada medida del L1 al L9 con las cuestiones oficiales de AESIA y ves al instante tu porcentaje real de madurez y tu Plan de Adaptación en cinco bloques. [dramatic] Al finalizar descargas un informe en Markdown con la tabla completa de brechas: qué falta implementar, qué ya tienes en código y solo falta documentar. [softly] Pégalo directo en Jira o Linear para crear tu backlog de cumplimiento, o guárdalo en Git como evidencia auditable.",
  },
  toolMatriz: {
    id: "tool-matriz",
    audioUrl: "/audio/tool-matriz.mp3",
    audioTitle: "03 // Simulador de Matriz de Riesgos 5×5 (Art. 9)",
    audioScript:
      "[serious] Ante una auditoría del artículo 9 no basta con decir que tu IA es segura... tienes que demostrar con números cómo bajas el riesgo inherente hasta un nivel aceptable. [confident] Aquí juegas en vivo con los once riesgos oficiales del Sandbox español, ajustando impacto y probabilidad para ver qué controles dejan tu sistema por debajo del apetito al riesgo. [dramatic] Al terminar descargas la tabla comparativa en Markdown con puntuaciones inherentes, residuales y alertas sobre umbral. [softly] Úsalo como plantilla base en tu repositorio de ingeniería o en tu memoria de riesgos para dirección antes de cada lanzamiento.",
  },
  toolPlazos: {
    id: "tool-plazos",
    audioUrl: "/audio/tool-plazos.mp3",
    audioTitle: "04 // Calculadora de Plazos e Incidentes (Art. 73)",
    audioScript:
      "[dramatic] Cuando un sistema de IA falla gravemente en producción no hay tiempo para buscar leyes: dos días para infraestructuras críticas, diez por fallecimiento y quince para el resto. [confident] Con esta calculadora introduces la fecha del incidente o del lanzamiento y obtienes al instante tus fechas límite exactas de notificación ante AESIA y ENISA, más la retención mínima de seis meses en logs y diez años de documentación técnica. [softly] Al terminar descargas tu calendario legal en Markdown para incrustarlo en tu runbook de incidentes de DevOps, configurar alertas en tu calendario corporativo o compartirlo con tu equipo de seguridad.",
  },
  toolClasificadorUso: {
    id: "tool-clasificador-uso",
    audioUrl: "/audio/tool-clasificador-uso.mp3",
    audioTitle: "Cómo usar el Clasificador sin caer en trampas (Art. 25)",
    audioScript:
      "[warmly] Ya estás dentro del clasificador... vamos paso a paso y sin autoengañarnos. [confident] Lo más importante aquí está en las preguntas tres y cinco: si usas un modelo de terceros pero le pones tu marca o haces fine-tuning, marca que sí en el artículo 25, porque aunque parezca un detalle menor cambia todo tu régimen legal. [serious] Y ojo con la biometría: desbloquear un móvil uno a uno está excluido, pero identificar personas con cámaras uno a ene te mete directo en alto riesgo. [softly] Cuando llegues al veredicto final, revisa tu radar y usa los botones de copiar o descargar para llevar el diagnóstico a tu repositorio o a tu reunión con dirección.",
  },
  toolChecklistsUso: {
    id: "tool-checklists-uso",
    audioUrl: "/audio/tool-checklists-uso.mp3",
    audioTitle: "Cómo atacar las 508 medidas L1–L9 por sprints",
    audioScript:
      "[warmly] No intentes rellenar las quinientas ocho medidas del tirón o acabarás cerrando la pestaña. [confident] Elige arriba un único ámbito, por ejemplo gestión de riesgos o datos, y ve fila por fila abriendo las cuestiones orientativas de AESIA para puntuar con honestidad del L1 al L9. [curious] ¿El truco más útil? Fíjate en la diferencia entre tener algo ya programado pero sin documentar, frente a no tenerlo implementado... la herramienta te lo separa sola en los cinco bloques del Plan de Adaptación. [softly] Activa el botón Ver Radar cuando lleves varias respuestas para comprobar cómo sube tu madurez real, y copia la tabla directo a Jira o Git para repartir trabajo por sprints.",
  },
  toolMatrizUso: {
    id: "tool-matriz-uso",
    audioUrl: "/audio/tool-matriz-uso.mp3",
    audioTitle: "Cómo leer y simular la Matriz 5×5 como un auditor",
    audioScript:
      "[confident] Aquí tienes delante cómo piensa un auditor del artículo 9... vamos a sacarle todo el jugo a esta matriz cinco por cinco. [curious] Empieza eligiendo arriba uno de los dos casos reales del Sandbox y pulsa el interruptor entre Inherente y Residual: verás al instante cómo los riesgos saltan de la zona roja a la verde al aplicar controles. [serious] Fíjate siempre en el número de apetito al riesgo: si un riesgo residual sigue por encima de ese umbral, legalmente no deberías lanzar a producción sin otra medida. [softly] Mueve los deslizadores de impacto y probabilidad para simular tus propios controles y, cuando todo quede bajo control, descarga la tabla en Markdown como base de tu memoria de riesgos.",
  },
  toolPlazosUso: {
    id: "tool-plazos-uso",
    audioUrl: "/audio/tool-plazos-uso.mp3",
    audioTitle: "Cómo usar la Calculadora en crisis (Art. 73) y retención",
    audioScript:
      "[serious] Esta pantalla está pensada para dos momentos muy distintos: apagar un fuego real o preparar tu calendario antes de lanzar. [confident] En la columna izquierda, mete la fecha en la que detectaste el incidente y elige si afecta a infraestructuras críticas, fallecimiento o el resto... la fecha roja es tu límite legal innegociable ante AESIA y ENISA. [dramatic] Y grábate esta regla: nunca toques ni reentrenes el modelo tras un incidente grave sin avisar antes a la autoridad, o podrías destruir evidencia forense. [softly] En la columna derecha fija tu fecha de lanzamiento para calcular los seis meses mínimos de logs y los diez años del Anexo 4, y llévate todo al runbook de tu equipo técnico.",
  },
  toolNotificacion: {
    id: "tool-notificacion",
    audioUrl: "/audio/tool-notificacion.mp3",
    audioTitle: "05 // Asistente de Notificación (AESIA · SEDIA · UE)",
    audioScript:
      "[curious] ¿Has creado un producto con IA y no sabes si tienes que enviarlo a AESIA, registrarlo en Europa o si no hace falta presentar nada? [confident] En dos minutos este asistente separa lo que está hecho con IA de lo que ejecuta IA en producción, te dice a qué agencia exacta toca notificar y te da los enlaces oficiales verificados. [dramatic] Te evita el error más común: enviar por error tu documentación técnica cuando la ley solo te pide custodiarla diez años. [softly] Al terminar te descargas en Markdown tu hoja de ruta con ejemplos listos de documentación técnica, supervisión humana, declaración europea y escrito de incidentes.",
  },
  toolNotificacionUso: {
    id: "tool-notificacion-uso",
    audioUrl: "/audio/tool-notificacion-uso.mp3",
    audioTitle: "Cómo saber si debes notificar y qué enviar a cada agencia",
    audioScript:
      "[warmly] Aquí vamos a quitarte el miedo a los trámites oficiales... paso a paso y sin papeleo innecesario. [confident] Si ya hiciste el clasificador, pulsa arriba para importar tu diagnóstico en un clic; si no, responde primero si tu producto solo fue creado con IA o si lleva un modelo funcionando en producción. [serious] Recuerda esta regla de oro: los checklists y la documentación técnica del Anexo 4 no se envían a AESIA de oficio, se guardan diez años... solo notificas el registro europeo en alto riesgo, la evaluación de derechos fundamentales o un incidente grave. [softly] Rellena arriba el nombre de tu sistema, alterna entre ejemplo real y plantilla limpia, y copia o descarga todo en Markdown para tu repositorio o para legal.",
  },
  toolMcp: {
    id: "tool-mcp",
    audioUrl: "/audio/tool-mcp.mp3",
    audioTitle: "06 // Servidor MCP del EU AI Act para tu IDE",
    audioScript:
      "[curious] ¿Te imaginas no tener que rellenar formularios a mano y que sea tu propio editor de código quien audite tu repositorio contra el Reglamento Europeo? [confident] Con nuestro servidor MCP cien por cien local conectas las dieciséis guías de AESIA, las quinientas ocho medidas y el notificador oficial directo a Cursor, Claude, Antigravity o Visual Studio Code. [dramatic] Corre en tu propia máquina sin enviar ni una línea de código fuera... y genera en segundos tus borradores del Anexo 4 y supervisión humana adaptados a tu arquitectura real. [softly] Entra, prueba el simulador en vivo y copia el bloque de instalación en diez segundos.",
  },
  toolMcpUso: {
    id: "tool-mcp-uso",
    audioUrl: "/audio/tool-mcp-uso.mp3",
    audioTitle: "Cómo conectar el MCP a tu IDE y auditar tu código real",
    audioScript:
      "[warmly] Aquí es donde das el salto de la web a tu código real en diez segundos. [confident] En la primera pestaña eliges tu editor y tu sistema operativo, copias las cinco líneas de JSON y listo... sin claves de API, sin servidores externos y con cero bytes saliendo de tu ordenador. [curious] ¿Quieres ver primero qué hace antes de instalar nada? Pasa a la segunda pestaña y lanza el simulador en vivo para ver cómo el agente llama a las herramientas deterministas y detecta brechas reales. [softly] Y en la tercera pestaña tienes las siete herramientas y cuatro prompts listos para copiar y pegar directo en tu chat.",
  },
  descargas: {
    id: "descargas",
    audioUrl: "/audio/descargas.mp3",
    audioTitle: "Centro de Descargas // 29 activos oficiales y cómo usarlos",
    audioScript:
      "[warmly] Aquí tienes reunidos en un solo sitio los veintinueve archivos oficiales de AESIA y SEDIA... sin tener que perder media mañana buscándolos por portales del Ministerio. [confident] Tienes los doce Excel de autoevaluación, el ejemplo real cero cinco cero uno de gestión de riesgos y los dieciséis documentos completos en PDF, todos con licencia abierta para usarlos libremente en tu empresa o con tus clientes. [serious] Un consejo rápido antes de abrir los Excel: trabaja siempre sobre la pestaña Autoeval MG y no toques nunca la hoja oculta Tablas Aux, o se romperán las fórmulas del plan de adaptación. [softly] Y si prefieres evitar peleas con versiones de Excel, recuerda que puedes rellenar todo desde el navegador en el autoevaluador web y llevarte después el Excel original como respaldo para auditoría.",
  },
  casos: {
    id: "casos",
    audioUrl: "/audio/casos.mp3",
    audioTitle: "5 Casos Patrón // Cómo clonar estos moldes a tu caso de uso",
    audioScript:
      "[warmly] Cuando lees una ley en abstracto cuesta verla en tu empresa... por eso estos cinco casos oficiales del Sandbox español son oro puro. [curious] Aunque tú no fabriques bombas de insulina ni trabajes en una comisaría, no mires el sector: mira el patrón que hay debajo. [confident] Si tu IA puntúa candidatos o clientes, copia el patrón del caso dos; si usas cámaras con reconocimiento facial, el uno te avisa de auditoría externa obligatoria; si tocas ayudas, crédito o seguros, el tres te activa la evaluación ante AESIA; y el cinco te enseña cómo reutilizar un modelo para otro fin te mete de golpe en modificación sustancial. [dramatic] Dominar estos cinco moldes te permite diagnosticar cualquier proyecto nuevo en una reunión en menos de un minuto. [softly] Filtra arriba por tu tipo de organización, inspecciona el caso más cercano al tuyo y salta en un clic al simulador de riesgos o al asistente de notificación para bajarlo a tu producto real.",
  },
} as const;

export const GUIDE_INTERACTIONS: Record<string, GuideInteraction> = {
  "01": {
    number: "01",
    audioUrl: "/audio/guia-01.mp3",
    audioTitle: "01 // Arquitectura del Reglamento y Trampa del Art. 25",
    audioScript:
      "[curious] ¿Sabías que puedes comprar una herramienta de IA hecha por otro y, sin darte cuenta, heredar toda la responsabilidad legal del fabricante? [confident] Aquí vas a entender en minutos cómo funciona la pirámide de riesgo europea: qué está prohibido desde 2025, qué entra en alto riesgo y qué exige transparencia. [dramatic] Piensa en algo muy habitual: tu empresa contrata un modelo para filtrar currículums, le hace un pequeño ajuste y lo saca con su propio logo... automáticamente el artículo 25 os convierte en Proveedores legales con todas las obligaciones. [softly] Saber esto antes de firmar un contrato te evita meses de retrabajo y te posiciona como el profesional que protege a su empresa de errores carísimos.",
    flashcards: [
      {
        tag: "ART. 25 // RECLASIFICACIÓN",
        question: "Compramos un modelo comercial de RRHH, le hacemos fine-tuning y lo integramos con nuestra marca. ¿Seguimos siendo Deployer?",
        evidence: "No. El Art. 25 te convierte automáticamente en Proveedor legal: debes asumir marcado CE, documentación Anexo IV, SGC Art. 17 y evaluación de conformidad completa.",
      },
      {
        tag: "ART. 2 // EXCLUSIONES",
        question: "¿Un proyecto de I+D científica o software open-source queda siempre fuera del Reglamento?",
        evidence: "Solo mientras no salga a producción o se comercialice como alto riesgo, GPAI o práctica prohibida. Las pruebas en condiciones reales SÍ están reguladas.",
      },
      {
        tag: "ART. 4 // ALFABETIZACIÓN",
        question: "¿Qué evidencia mínima pide un auditor sobre alfabetización en IA (Art. 4)?",
        evidence: "Registro de formación por roles (dirección, legal, ingeniería y operadores), temario adaptado al contexto de uso y control periódico de asistencia o actualización.",
      },
    ],
    quiz: [
      {
        question: "Una empresa despliega un sistema de terceros para evaluar candidatos y decide ponerle su propia marca comercial. ¿Qué ocurre según el RIA?",
        options: [
          "Mantiene el rol de Responsable del despliegue (Deployer) sin cambios.",
          "Se reclasifica automáticamente como Proveedor y asume todas las obligaciones del Art. 16.",
          "Queda exenta si el proveedor original tiene sede fuera de la UE.",
        ],
        correctIndex: 1,
        article: "Art. 25 RIA",
        explanation: "Poner nombre o marca propia, modificar sustancialmente o cambiar la finalidad prevista hacia alto riesgo transfiere íntegramente el rol de Proveedor.",
      },
      {
        question: "¿Desde qué fecha son exigibles las prohibiciones del Artículo 5 (social scoring, manipulación subliminal, etc.)?",
        options: ["Agosto de 2026", "Diciembre de 2027", "Febrero de 2025"],
        correctIndex: 2,
        article: "Art. 5 y Art. 113 RIA",
        explanation: "Las prácticas prohibidas del Art. 5 y la alfabetización en IA (Art. 4) entraron en aplicación en febrero de 2025.",
      },
      {
        question: "¿Cuál de estos sistemas está excluido por definición de la categoría de Alto Riesgo?",
        options: [
          "Verificación biométrica 1:1 para confirmar la identidad de un usuario al desbloquear acceso.",
          "Identificación biométrica remota 1:N de empleados mediante cámaras.",
          "Sistema de scoring crediticio para personas físicas.",
        ],
        correctIndex: 0,
        article: "Anexo III.1 y Considerando 15",
        explanation: "La mera verificación biométrica 1:1 (confirmar que una persona es quien dice ser) está excluida del Anexo III; la identificación 1:N sí es Alto Riesgo.",
      },
    ],
  },
  "02": {
    number: "02",
    audioUrl: "/audio/guia-02.mp3",
    audioTitle: "02 // Casos Reales del Sandbox Español",
    audioScript:
      "[warmly] La ley en abstracto aburre... hasta que la ves aplicada a proyectos reales como los que ya existen en muchas empresas. [confident] Aquí vas a recorrer cinco escenarios concretos: fichaje biométrico en la oficina, ascensos de empleados con IA, ayudas públicas, una bomba de insulina inteligente y detección de denuncias falsas. [serious] Por ejemplo, si tu compañía quiere poner reconocimiento facial en la entrada, aquí verás por qué el fichaje uno a ene exige auditoría externa obligatoria mientras que desbloquear el móvil uno a uno queda fuera. [softly] Tener estos cinco patrones en la cabeza te permite clasificar cualquier proyecto nuevo en una reunión en cuestión de segundos.",
    flashcards: [
      {
        tag: "ANEXO III.1 // BIOMETRÍA",
        question: "¿Por qué el caso de fichaje biométrico 1:N no puede ir por autoevaluación interna (Anexo VI)?",
        evidence: "Porque el Art. 43 exige Organismo Notificado (Anexo VII) para biometría del Anexo III.1 siempre que no existan normas armonizadas prEN aplicadas íntegramente.",
      },
      {
        tag: "ART. 27 // EIDF / FRIA",
        question: "¿Qué casos patrón obligan a notificar una EIDF/FRIA a AESIA antes de entrar en producción?",
        evidence: "Predicción de exclusión social (Administración Pública) y detección de denuncias falsas (fuerzas del orden), además de crédito y seguros de vida/salud.",
      },
      {
        tag: "ANEXO I.A // MDR",
        question: "¿Cómo se evalúa la bomba de insulina inteligente frente al RIA?",
        evidence: "Mediante evaluación de conformidad sectorial integrada con el Reglamento de Productos Sanitarios (MDR 2017/745), sin duplicar expedientes aislados.",
      },
    ],
    quiz: [
      {
        question: "Un sistema de RRHH filtra y puntúa empleados para decidir promociones salariales. ¿Qué vía de conformidad le aplica por defecto?",
        options: [
          "Control interno / Autoevaluación del Anexo VI.",
          "Exclusión total por uso interno empresarial.",
          "Autorización previa del Parlamento Europeo.",
        ],
        correctIndex: 0,
        article: "Anexo III.4.b y Art. 43.2",
        explanation: "Los sistemas de empleo y gestión de personal del Anexo III.4 pueden seguir control interno (Anexo VI) salvo que cambien de régimen.",
      },
      {
        question: "Si un cuerpo policial reutiliza un modelo entrenado para denuncias falsas para perfilar redes sociales de ciudadanos, ¿qué implica?",
        options: [
          "Nada si el algoritmo no se reentrena.",
          "Cambio de finalidad sustancial: reclasificación legal y posible entrada en práctica prohibida.",
          "Solo requiere actualizar el aviso de cookies.",
        ],
        correctIndex: 1,
        article: "Art. 25 y Art. 5 RIA",
        explanation: "Reutilizar un sistema fuera de su finalidad prevista constituye modificación sustancial y puede cruzar líneas rojas del Art. 5.",
      },
      {
        question: "¿Cuál de estos casos requiere evaluación integrada con legislación sectorial de producto (Anexo I.A)?",
        options: [
          "Promoción de empleados",
          "Bomba de insulina inteligente (MDR)",
          "Detección de denuncias falsas",
        ],
        correctIndex: 1,
        article: "Anexo I, Sección A.11",
        explanation: "La bomba de insulina es un producto sanitario regulado por el Reglamento MDR 2017/745, por lo que entra por Anexo I.A.",
      },
    ],
  },
  "03": {
    number: "03",
    audioUrl: "/audio/guia-03.mp3",
    audioTitle: "03 // Evaluación de Conformidad y Marcado CE",
    audioScript:
      "[curious] Llega el día de vender tu solución de IA a un gran cliente europeo y te pregunta: ¿tenéis marcado CE y registro en la Unión Europea? [confident] Aquí aprenderás exactamente cómo llegar a ese sello sin dar palos de ciego: cuándo te basta con la autoevaluación interna y cuándo necesitas sí o sí un Organismo Notificado. [serious] Imagina cerrar una venta clave y descubrir que no tienes la Declaración de Conformidad lista para conservar diez años... esa operación se congela al instante. [softly] Dominar este recorrido convierte el cumplimiento en una ventaja comercial real para cerrar contratos enterprise antes que tu competencia.",
    flashcards: [
      {
        tag: "ART. 47 // DECLARACIÓN UE",
        question: "¿Durante cuánto tiempo debes conservar la Declaración UE de Conformidad a disposición de AESIA?",
        evidence: "Mínimo 10 años desde la introducción en el mercado o puesta en servicio del sistema de IA de alto riesgo (Art. 47 y Art. 18).",
      },
      {
        tag: "ART. 43.4 // RE-EVALUACIÓN",
        question: "¿Cuándo debes repetir obligatoriamente la evaluación de conformidad tras salir a producción?",
        evidence: "Ante cualquier modificación sustancial que afecte al cumplimiento o cambie la finalidad prevista, salvo cambios previamente acotados y validados en la evaluación inicial.",
      },
      {
        tag: "ART. 49 // REGISTRO UE",
        question: "¿Dónde se registran los sistemas de alto riesgo del Anexo III antes de comercializarlos?",
        evidence: "En la base de datos pública de la UE (Art. 49), salvo la sección restringida para fuerzas del orden, migración y control fronterizo.",
      },
    ],
    quiz: [
      {
        question: "¿Qué documento formal firma el proveedor asumiendo la responsabilidad legal del cumplimiento antes del marcado CE?",
        options: [
          "El contrato de nivel de servicio (SLA).",
          "La Declaración UE de Conformidad (Art. 47).",
          "El informe anual de sostenibilidad.",
        ],
        correctIndex: 1,
        article: "Art. 47 y Anexo V RIA",
        explanation: "La Declaración UE de Conformidad (Anexo V) es obligatoria para poder colocar el marcado CE y debe mantenerse actualizada y conservada 10 años.",
      },
      {
        question: "¿Cuándo un cambio en un modelo en producción NO obliga a repetir la evaluación de conformidad?",
        options: [
          "Cuando se trata de cambios predeterminados y documentados por el proveedor en la evaluación inicial.",
          "Nunca, cualquier ajuste de hiperparámetros exige nuevo Organismo Notificado.",
          "Siempre que el modelo sea open-source.",
        ],
        correctIndex: 0,
        article: "Art. 43.4 RIA",
        explanation: "El RIA permite aprendizaje continuo o actualizaciones predefinidas si sus límites y controles fueron validados previamente en la evaluación de conformidad.",
      },
      {
        question: "¿Qué ocurre si un sistema de Anexo III no aplica normas armonizadas (prEN) y pertenece al ámbito de biometría (Anexo III.1)?",
        options: [
          "Puede usar autoevaluación interna del Anexo VI.",
          "Debe acudir obligatoriamente a un Organismo Notificado (Anexo VII).",
          "Puede comercializarse sin marcado CE de forma temporal.",
        ],
        correctIndex: 1,
        article: "Art. 43.1 RIA",
        explanation: "Sin normas armonizadas aplicadas al 100%, los sistemas biométricos del Anexo III.1 requieren intervención de un Organismo Notificado.",
      },
    ],
  },
  "04": {
    number: "04",
    audioUrl: "/audio/guia-04.mp3",
    audioTitle: "04 // Sistema de Gestión de Calidad (Art. 17)",
    audioScript:
      "[warmly] Cuando se oye hablar de un Sistema de Gestión de Calidad, mucha gente imagina carpetas llenas de burocracia. [confident] Aquí vas a ver cómo aterrizarlo en tu día a día sin frenar al equipo: control de versiones de código y datos, gestión de cambios y responsabilidades claras. [curious] ¿Tu empresa ya tiene ISO 9001 o trabaja con flujos ordenados en Git? Perfecto: verás cómo aprovechar lo que ya haces en lugar de duplicar trabajo. [softly] Si eres startup o lideras ingeniería, saber aplicar la proporcionalidad del artículo 17 te permite pasar auditorías con agilidad y demostrar madurez profesional ante clientes e inversores.",
    flashcards: [
      {
        tag: "ART. 17.1 // INTEGRACIÓN",
        question: "Ya tenemos ISO 9001 certificada. ¿Necesitamos crear un SGC paralelo solo para IA?",
        evidence: "No. Puedes integrar los 13 elementos del Art. 17 dentro de tu SGC existente (ISO 9001, ISO 13485 o ISO 42001) manteniendo trazabilidad explícita al RIA.",
      },
      {
        tag: "ART. 17.2 // PROPORCIONALIDAD",
        question: "¿Qué significa el principio de proporcionalidad del SGC para una startup o pyme?",
        evidence: "Que la documentación y estructura organizativa se adaptan al tamaño de la empresa, siempre que cubran control de cambios, riesgos, datos, incidentes y responsabilidades.",
      },
      {
        tag: "SGC // TRAZABILIDAD",
        question: "¿Qué evidencia técnica demuestra que el SGC opera de verdad en ingeniería?",
        evidence: "Flujos CI/CD con aprobaciones trazables, versionado conjunto de código, datasets y modelos, registros de revisión de cambios y actas de auditoría interna.",
      },
    ],
    quiz: [
      {
        question: "¿Cuál de estos elementos forma parte obligatoria del Sistema de Gestión de Calidad del Art. 17?",
        options: [
          "Estrategia de cumplimiento normativo, gestión de cambios, control de datos y reporte de incidentes.",
          "Exclusivamente el manual de identidad visual de la empresa.",
          "Solo el archivo de facturas de servidores GPU.",
        ],
        correctIndex: 0,
        article: "Art. 17.1 RIA",
        explanation: "El Art. 17.1 exige políticas escritas, diseño/control de calidad, gestión de datos, riesgos, vigilancia poscomercialización, incidentes y comunicación con autoridades.",
      },
      {
        question: "Respecto a normas como ISO 42001 o ISO 9001, el enfoque recomendado por AESIA es:",
        options: [
          "Descartarlas porque son incompatibles con el RIA.",
          "Integrar los requisitos específicos del Art. 17 en el SGC existente para evitar duplicidades.",
          "Sustituir el marcado CE por un certificado ISO 9001.",
        ],
        correctIndex: 1,
        article: "Art. 17 y Guía 04",
        explanation: "La integración evita burocracia duplicada, aunque una certificación ISO por sí sola no reemplaza las obligaciones legales del RIA.",
      },
      {
        question: "¿Quién asume la responsabilidad formal de mantener documentado el SGC?",
        options: [
          "El Proveedor del sistema de IA de alto riesgo.",
          "El usuario final que recibe la decisión.",
          "El proveedor de hosting exclusivamente.",
        ],
        correctIndex: 0,
        article: "Art. 16 y Art. 17 RIA",
        explanation: "El Proveedor es el obligado legal a implantar, documentar y mantener vivo el Sistema de Gestión de Calidad.",
      },
    ],
  },
  "05": {
    number: "05",
    audioUrl: "/audio/guia-05.mp3",
    audioTitle: "05 // Gestión de Riesgos Continua (Art. 9)",
    audioScript:
      "[serious] Hacer una matriz de riesgos el día del lanzamiento y olvidarla en una carpeta es la receta perfecta para suspender una inspección. [confident] Aquí aprenderás a montar una gestión de riesgos viva durante todo el ciclo de vida, siguiendo el orden que exige Europa: primero eliminar el peligro por diseño, luego añadir controles técnicos y solo al final poner avisos en el manual. [dramatic] Piensa en un sistema de crédito o recursos humanos que empieza a perjudicar a un colectivo sin que nadie lo note: si mides riesgo inherente frente a residual, lo frenas antes de que salga en prensa. [softly] Como profesional, dominar esta metodología te da argumentos sólidos y medibles frente a dirección y legal.",
    flashcards: [
      {
        tag: "ART. 9.5 // JERARQUÍA DE CONTROLES",
        question: "¿En qué orden obligatorio deben aplicarse las medidas de mitigación de riesgos?",
        evidence: "1) Eliminación o reducción por diseño; 2) Medidas técnicas de mitigación y control; 3) Información, advertencias y formación a responsables del despliegue.",
      },
      {
        tag: "ART. 9.2 // USO INDEBIDO PREVISIBLE",
        question: "¿Basta con evaluar riesgos del uso previsto en el manual?",
        evidence: "No. El Art. 9.2.b exige evaluar riesgos derivados de usos indebidos razonablemente previsibles (ej. automatización ciega sin revisión humana o entrada de datos fuera de dominio).",
      },
      {
        tag: "EJEMPLO 05.01 // APETITO AL RIESGO",
        question: "¿Qué debes hacer si un riesgo residual sigue por encima del umbral de apetito al riesgo?",
        evidence: "No puedes desplegarlo así: debes añadir nuevos controles técnicos/organizativos hasta reducirlo al nivel aceptable o descartar el despliegue.",
      },
    ],
    quiz: [
      {
        question: "Según la jerarquía de controles del Art. 9.5, ¿cuál es la medida de ÚLTIMO recurso?",
        options: [
          "Eliminar el riesgo mediante diseño seguro.",
          "Implementar guardrails técnicos y controles automáticos.",
          "Limitarse a añadir advertencias en el manual e instrucciones de uso.",
        ],
        correctIndex: 2,
        article: "Art. 9.5 RIA",
        explanation: "Las advertencias y formación son el tercer nivel: no sustituyen controles de diseño ni mitigaciones técnicas cuando estos son viables.",
      },
      {
        question: "¿Cuándo debe ejecutarse el Sistema de Gestión de Riesgos del Art. 9?",
        options: [
          "Solo antes de firmar el contrato comercial.",
          "De forma continua e iterativa a lo largo de todo el ciclo de vida del sistema.",
          "Únicamente después de sufrir un incidente grave.",
        ],
        correctIndex: 1,
        article: "Art. 9.2 RIA",
        explanation: "El Art. 9 define la gestión de riesgos como un proceso continuo e iterativo desde el diseño hasta la retirada del mercado.",
      },
      {
        question: "¿Qué colectivos obliga el Art. 9.9 a considerar de forma específica durante el análisis de riesgos?",
        options: [
          "Menores de edad y otros grupos vulnerables potencialmente afectados.",
          "Solo a los accionistas de la compañía proveedora.",
          "Únicamente a los administradores de sistemas.",
        ],
        correctIndex: 0,
        article: "Art. 9.9 RIA",
        explanation: "El RIA exige analizar expresamente si el sistema puede tener impacto adverso sobre menores u otros grupos vulnerables.",
      },
    ],
  },
  "06": {
    number: "06",
    audioUrl: "/audio/guia-06.mp3",
    audioTitle: "06 // Supervisión Humana Real (Art. 14)",
    audioScript:
      "[serious] Poner a alguien delante de una pantalla haciendo clic en aceptar a todo lo que dice el algoritmo... no es supervisión humana, es el sesgo de automatización. [confident] Aquí vas a descubrir cómo diseñar interfaces donde las personas realmente manden: viendo la incertidumbre del modelo, pudiendo corregir decisiones sin fricción y con un botón de parada segura siempre a mano. [dramatic] Por ejemplo, si un analista rechaza candidatos siguiendo ciegamente una puntuación automática, tu empresa asume un riesgo legal enorme. [softly] Saber diseñar este control humano te hace indispensable tanto si diseñas producto como si auditas sistemas en producción.",
    flashcards: [
      {
        tag: "ART. 14.4.B // SESGO DE AUTOMATIZACIÓN",
        question: "¿Cómo demuestras en auditoría que combates el sesgo de automatización?",
        evidence: "Diseño UI que muestra incertidumbre/confianza del modelo, exige justificación en decisiones críticas, evita defaults ciegos y monitoriza la tasa real de override humano.",
      },
      {
        tag: "ART. 14.4.E // KILL SWITCH",
        question: "¿Qué requisito técnico implica el botón de parada segura?",
        evidence: "Mecanismo accesible que detiene o revierte el sistema a un estado seguro (fallback determinista o modo manual) sin causar daños colaterales.",
      },
      {
        tag: "ART. 14.5 // DOBLE VERIFICACIÓN",
        question: "¿Cuándo exige el RIA verificación independiente por al menos dos personas físicas?",
        evidence: "En sistemas de identificación biométrica remota del Anexo III.1.a antes de adoptar cualquier medida o acción basada en el resultado.",
      },
    ],
    quiz: [
      {
        question: "¿Qué es el 'sesgo de automatización' que el Art. 14 obliga a mitigar?",
        options: [
          "La tendencia humana a confiar ciegamente en las salidas de la IA sin cuestionarlas.",
          "El sobreajuste de una red neuronal por falta de datos.",
          "El coste energético de entrenar modelos grandes.",
        ],
        correctIndex: 0,
        article: "Art. 14.4.b RIA",
        explanation: "Los operadores tienden a aceptar automáticamente la recomendación algorítmica; el diseño de interfaz y la formación deben contrarrestarlo activamente.",
      },
      {
        question: "¿Qué capacidad operativa mínima debe tener el supervisor humano designado?",
        options: [
          "Solo acceso de lectura a informes trimestrales.",
          "Autoridad real, competencia técnica y capacidad para no usar, anular o detener el sistema en estado seguro.",
          "Ninguna, basta con firmar un descargo de responsabilidad.",
        ],
        correctIndex: 1,
        article: "Art. 14.4 y Art. 26.2 RIA",
        explanation: "El supervisor debe tener formación, autoridad y herramientas reales para intervenir o detener el sistema.",
      },
      {
        question: "¿Qué exige el Art. 14.5 para sistemas de identificación biométrica remota?",
        options: [
          "Verificación separada por al menos dos personas físicas competentes antes de actuar.",
          "Publicar las fotos en internet para validación comunitaria.",
          "Eliminar cualquier intervención humana para reducir latencia.",
        ],
        correctIndex: 0,
        article: "Art. 14.5 RIA",
        explanation: "Salvo excepciones tasadas de seguridad/policía donde sea desproporcionado, se exige doble verificación humana independiente.",
      },
    ],
  },
  "07": {
    number: "07",
    audioUrl: "/audio/guia-07.mp3",
    audioTitle: "07 // Datos, Gobernanza y Sesgos (Art. 10)",
    audioScript:
      "[curious] ¿Crees que quitando la columna de género o edad de tu base de datos ya tienes un modelo justo? [serious] Mala noticia: el código postal o las pausas laborales pueden reconstruir ese mismo sesgo por detrás. [confident] Aquí aprenderás a documentar el linaje de tus datos, detectar variables proxy y usar la excepción legal del artículo 10 punto 5 para auditar discriminación con datos sensibles bajo salvaguardas estrictas. [softly] Imagina lanzar un modelo entrenado solo con datos de otro país y que falle estrepitosamente en España: dominar la gobernanza de datos te evita modelos rotos en producción y protege la reputación de tu compañía.",
    flashcards: [
      {
        tag: "ART. 10.2 // LINAJE DE DATOS",
        question: "¿Qué documentación mínima espera un auditor sobre tus datasets?",
        evidence: "Datasheets con origen, base legal, criterios de filtrado/etiquetado, partición train/val/test, cobertura geográfica/demográfica y brechas identificadas.",
      },
      {
        tag: "ART. 10.5 // DATOS SENSIBLES PARA SESGOS",
        question: "¿Puedes usar datos sensibles (etnia, salud, género) para auditar sesgos?",
        evidence: "Sí, solo si es estrictamente necesario y con salvaguardas: datos sintéticos/anonimizados si bastan, control de acceso estricto, prohibición de cesión y borrado tras corregir el sesgo.",
      },
      {
        tag: "VARIABLES PROXY // SESGO OCULTO",
        question: "¿Eliminar el campo 'género' o 'edad' garantiza un modelo sin discriminación?",
        evidence: "No. Variables correlacionadas (código postal, centro educativo, pausas laborales) actúan como proxies y reproducen sesgos interseccionales si no se auditan métricas por subgrupos.",
      },
    ],
    quiz: [
      {
        question: "¿Bajo qué condición permite el Art. 10.5 tratar categorías especiales de datos personales (Art. 9 RGPD)?",
        options: [
          "Para cualquier campaña comercial si mejora el accuracy.",
          "Exclusivamente cuando sea estrictamente necesario para detectar y corregir sesgos, bajo salvaguardas estrictas.",
          "Nunca está permitido bajo ninguna circunstancia.",
        ],
        correctIndex: 1,
        article: "Art. 10.5 RIA",
        explanation: "El Art. 10.5 habilita esta base legal estricta solo para detección y corrección de sesgos, con medidas técnicas de seguridad y borrado posterior.",
      },
      {
        question: "Un modelo entrenado solo con datos de EE. UU. se despliega en hospitales españoles sin validar población local. ¿Qué requisito del Art. 10 incumple?",
        options: [
          "Representatividad y adecuación al entorno geográfico, contextual y demográfico previsto.",
          "Formato de compresión de imágenes.",
          "Registro de dominio DNS.",
        ],
        correctIndex: 0,
        article: "Art. 10.3 y 10.4 RIA",
        explanation: "Los conjuntos de datos deben ser pertinentes, suficientemente representativos y reflejar el contexto geográfico y conductual donde operará el sistema.",
      },
      {
        question: "¿Por qué quitar el atributo 'sexo' del dataset no elimina automáticamente el sesgo discriminatorio?",
        options: [
          "Porque existen variables proxy correlacionadas que reconstruyen indirectamente el atributo protegido.",
          "Porque los modelos de ML no leen columnas de texto.",
          "Porque el RIA prohíbe eliminar columnas de un CSV.",
        ],
        correctIndex: 0,
        article: "Art. 10.2.f y Guía 07",
        explanation: "Es obligatorio medir disparidad de resultados entre subgrupos (fairness) y analizar variables proxy.",
      },
    ],
  },
  "08": {
    number: "08",
    audioUrl: "/audio/guia-08.mp3",
    audioTitle: "08 // Transparencia e Instrucciones (Arts. 13 y 50)",
    audioScript:
      "[warmly] Hoy casi todas las empresas están poniendo chatbots en su web o generando imágenes y textos con IA... pero muy pocas saben qué tienen que avisar exactamente. [confident] Aquí vas a separar con claridad dos mundos: lo que debes entregar a tus clientes profesionales en las Instrucciones de Uso si vendes alto riesgo, y lo que exige el artículo 50 frente a cualquier usuario final. [serious] Por ejemplo, si despliegas un asistente conversacional que no deja claro que es una IA, incumples desde el primer minuto. [softly] Tener claras estas reglas te permite lanzar productos con IA generativa rápido, limpio y sin sustos legales.",
    flashcards: [
      {
        tag: "ART. 13 // INSTRUCCIONES DE USO",
        question: "¿Qué no puede faltar en las Instrucciones de Uso de un sistema de alto riesgo?",
        evidence: "Finalidad prevista, niveles de precisión/solidez/ciberseguridad, circunstancias previsibles de fallo o sesgo, requisitos de datos de entrada y guía de supervisión humana.",
      },
      {
        tag: "ART. 50 // CHATBOTS Y CONTENIDO SINTÉTICO",
        question: "¿Qué obligaciones dispara el Art. 50 para agentes conversacionales y contenido generado por IA?",
        evidence: "Aviso claro e inequívoco de interacción con IA, y marcado técnico legible por máquina (metadatos/watermarks) para audio, imagen, vídeo o texto sintético.",
      },
      {
        tag: "EXPLICABILIDAD // XAI",
        question: "¿El Art. 13 obliga a entregar el código fuente al cliente?",
        evidence: "No, protege secretos comerciales; pero sí exige transparencia suficiente (factores de decisión, límites y trazabilidad) para que el Deployer interprete salidas y cumpla sus obligaciones.",
      },
    ],
    quiz: [
      {
        question: "¿A quién van dirigidas principalmente las Instrucciones de Uso del Artículo 13?",
        options: [
          "A los Responsables del despliegue (Deployers) para operar e interpretar correctamente el sistema.",
          "Exclusivamente a los desarrolladores del proveedor.",
          "A los motores de búsqueda web.",
        ],
        correctIndex: 0,
        article: "Art. 13.3 RIA",
        explanation: "El Art. 13 garantiza que el Deployer reciba toda la información técnica y operativa necesaria para un uso seguro y conforme.",
      },
      {
        question: "Un chatbot de atención al cliente en una web europea no avisa de que es una IA. ¿Qué artículo vulnera?",
        options: ["Artículo 50 (obligaciones de transparencia).", "Artículo 2 (exclusión militar).", "Artículo 73 (incidentes graves)."],
        correctIndex: 0,
        article: "Art. 50.1 RIA",
        explanation: "Toda persona física que interactúe directamente con un sistema de IA debe ser informada de ello de manera clara y oportuna.",
      },
      {
        question: "¿Cuál es una diferencia clave entre el Art. 13 y el Art. 50?",
        options: [
          "El Art. 13 aplica a Alto Riesgo (B2B/operación); el Art. 50 aplica a interacción humana y contenido sintético independientemente de si es Alto Riesgo.",
          "Son idénticos y solo cambian de número.",
          "El Art. 50 solo aplica a productos sanitarios.",
        ],
        correctIndex: 0,
        article: "Arts. 13 y 50 RIA",
        explanation: "Un sistema puede estar sujeto al Art. 50 sin ser Alto Riesgo, o estar sujeto a ambos a la vez (ej. chatbot en contexto de alto riesgo).",
      },
    ],
  },
  "09": {
    number: "09",
    audioUrl: "/audio/guia-09.mp3",
    audioTitle: "09 // Precisión y Métricas que Importan (Art. 15)",
    audioScript:
      "[serious] Presumir de un noventa y cinco por ciento de acierto global queda muy bien en una diapositiva... pero ante un auditor técnico se cae en diez segundos. [confident] Aquí aprenderás a elegir las métricas que de verdad importan según el daño potencial: falsos negativos, rendimiento desagregado por subgrupos y vigilancia de la degradación cuando los datos del mundo real cambian. [curious] Piensa en un sistema de diagnóstico médico o de fraude: un falso negativo cuesta mucho más que una falsa alarma. [softly] Si eres desarrollador o lideras datos, aplicar esto te convierte en el perfil riguroso al que todos consultan antes de subir un modelo a producción.",
    flashcards: [
      {
        tag: "ART. 15.3 // MÉTRICAS DESAGREGADAS",
        question: "¿Por qué un auditor rechazará una única métrica global de 'accuracy 94%'?",
        evidence: "Porque oculta falsos negativos críticos y brechas entre subgrupos. Debes reportar matriz de confusión, sensibilidad/especificidad y rendimiento desagregado por colectivos.",
      },
      {
        tag: "MLOPS // DRIFT",
        question: "¿Cómo mantienes la precisión declarada a lo largo del ciclo de vida?",
        evidence: "Monitorización continua de data drift y concept drift en producción con umbrales de alerta y protocolo documentado de reentrenamiento o recalibración.",
      },
      {
        tag: "LLMS // PUNTO CIEGO",
        question: "¿Cómo acreditas 'precisión' en un sistema basado en LLM o RAG?",
        evidence: "Batería de evaluación (golden dataset) versionada con métricas de fidelidad a fuentes (faithfulness), tasa de alucinación y regresión automática en cada cambio de prompt o modelo.",
      },
    ],
    quiz: [
      {
        question: "En un sistema médico de detección temprana (bomba de insulina o triaje), ¿qué error suele ser más crítico vigilar?",
        options: [
          "Los falsos negativos (no detectar un riesgo real para la salud/vida).",
          "El tamaño del archivo CSS.",
          "Solo el tiempo de compilación.",
        ],
        correctIndex: 0,
        article: "Art. 15.1 y Guía 09",
        explanation: "La elección de métricas (recall/sensibilidad vs precisión) debe alinearse con el impacto real de los falsos negativos y falsos positivos.",
      },
      {
        question: "¿Dónde deben declararse explícitamente los niveles y métricas de precisión del sistema de alto riesgo?",
        options: [
          "En las Instrucciones de Uso (Art. 13) y en la Documentación Técnica (Anexo IV).",
          "En un correo interno sin archivar.",
          "No es necesario declararlos si superan el 80%.",
        ],
        correctIndex: 0,
        article: "Art. 15.3 RIA",
        explanation: "El Art. 15.3 exige declarar los niveles de precisión y las métricas relevantes en las instrucciones de uso que acompañan al sistema.",
      },
      {
        question: "¿Qué fenómeno degrada la precisión de un modelo aunque nadie toque su código?",
        options: [
          "Data drift / concept drift (cambio en la distribución de datos reales frente al entrenamiento).",
          "Usar TypeScript en el frontend.",
          "Activar HTTPS en el servidor.",
        ],
        correctIndex: 0,
        article: "Art. 15 y Art. 72 RIA",
        explanation: "El mundo real cambia; sin monitorización de drift, un modelo preciso en laboratorio se degrada silenciosamente en producción.",
      },
    ],
  },
  "10": {
    number: "10",
    audioUrl: "/audio/guia-10.mp3",
    audioTitle: "10 // Solidez y Tolerancia a Fallos (Art. 15)",
    audioScript:
      "[curious] ¿Qué hace tu sistema de IA cuando un sensor envía basura, se cae una API externa o llega un caso que jamás vio en entrenamiento? [serious] Si responde con una decisión absurda y total confianza, tienes un problema serio. [confident] Aquí aprenderás a diseñar sistemas resilientes: validación estricta de entradas, detección de casos fuera de dominio, planes de respaldo y freno a bucles de aprendizaje que amplifican errores. [softly] En tu empresa, construir modelos que sepan decir aquí no estoy seguro, paso el control a un humano, ahorra crisis operativas y demuestra ingeniería de primer nivel.",
    flashcards: [
      {
        tag: "ART. 15.4 // FAIL-SAFE",
        question: "¿Qué significa 'resiliencia ante errores y fallos' en arquitectura de software IA?",
        evidence: "Validación estricta de inputs (esquemas y rangos), detección de entradas fuera de distribución (OOD), circuitos de fallback determinista y escalado automático a operador humano.",
      },
      {
        tag: "ART. 15.4 // FEEDBACK LOOPS",
        question: "¿Qué riesgo específico regula el Art. 15.4 en modelos que siguen aprendiendo tras el despliegue?",
        evidence: "Bucles de retroalimentación (feedback loops) donde las salidas sesgadas del propio modelo contaminan futuros datos de entrenamiento y amplifican errores.",
      },
      {
        tag: "PRUEBAS // STRESS TESTING",
        question: "¿Qué pruebas evidencian la solidez técnica ante un auditor?",
        evidence: "Informes de pruebas con datos corruptos/ruidosos, casos límite (edge cases), pruebas de carga/caída de dependencias y verificación del modo seguro.",
      },
    ],
    quiz: [
      {
        question: "Un sensor envía valores nulos o corruptos a un modelo en producción. ¿Cuál es el comportamiento sólido conforme al Art. 15.4?",
        options: [
          "Rellenar con ceros en silencio y ejecutar la acción automática igualmente.",
          "Detectar la anomalía, abstenerse de decidir automáticamente y activar el plan de contingencia o revisión humana.",
          "Reiniciar la base de datos de usuarios.",
        ],
        correctIndex: 1,
        article: "Art. 15.4 RIA",
        explanation: "La solidez exige tolerancia a fallos, validación de entradas y transición controlada a estado seguro o respaldo.",
      },
      {
        question: "¿Qué riesgo crítico vigila el Art. 15.4 en sistemas con aprendizaje continuo en producción?",
        options: [
          "Bucles de retroalimentación que amplifiquen salidas sesgadas.",
          "El tamaño de la tipografía del dashboard.",
          "La falta de animaciones CSS.",
        ],
        correctIndex: 0,
        article: "Art. 15.4 RIA",
        explanation: "Los sistemas que aprenden continuamente deben incluir controles para evitar que sus propias salidas generen bucles de sesgo.",
      },
      {
        question: "¿Qué medida organizativa y técnica recomienda el Art. 15.4 para garantizar disponibilidad y seguridad?",
        options: [
          "Soluciones técnicas de redundancia y planes de respaldo o recuperación ante fallos.",
          "Desactivar los registros de errores.",
          "Eliminar las pruebas de integración.",
        ],
        correctIndex: 0,
        article: "Art. 15.4 RIA",
        explanation: "La redundancia y los mecanismos de backup/fail-safe son pilares explícitos de la solidez técnica.",
      },
    ],
  },
  "11": {
    number: "11",
    audioUrl: "/audio/guia-11.mp3",
    audioTitle: "11 // Ciberseguridad Específica de IA (Art. 15)",
    audioScript:
      "[serious] Tener un buen firewall y HTTPS ya no basta cuando tu negocio depende de modelos de inteligencia artificial. [confident] Aquí vas a entender las amenazas que atacan directamente al cerebro de tu sistema: envenenamiento de datos, manipulación de pesos, entradas adversarias para engañar al modelo y robo de propiedad intelectual. [dramatic] Imagina un agente conectado a tu CRM al que un correo malicioso le inyecta instrucciones ocultas para filtrar datos de clientes. [softly] Dominar esta nueva capa de ciberseguridad te coloca muy por delante en el mercado: hoy casi ninguna empresa tiene perfiles que unan seguridad clásica con defensa de IA.",
    flashcards: [
      {
        tag: "ART. 15.5 // ATAQUES A IA",
        question: "¿Qué 4 amenazas específicas de IA menciona expresamente el Art. 15.5?",
        evidence: "Data poisoning (envenenamiento de datos), model poisoning (alteración del modelo), adversarial examples (entradas manipuladas) y vulnerabilidades de confidencialidad/extracción.",
      },
      {
        tag: "LLMS & RAG // PUNTO CIEGO",
        question: "¿Qué controles adicionales exige un sistema LLM/RAG en producción que no cubren los checklists clásicos?",
        evidence: "Sanitización de contexto RAG, aislamiento de privilegios en tool-calling, guardrails de entrada/salida frente a prompt injection y red-teaming adversarial periódico.",
      },
      {
        tag: "SUPPLY CHAIN // INTEGRIDAD",
        question: "¿Cómo acreditas que los pesos del modelo en producción no han sido alterados?",
        evidence: "Firma criptográfica y checksums (SHA-256) de artefactos/modelos, registro de artefactos con acceso RBAC y verificación de integridad en despliegue CI/CD.",
      },
    ],
    quiz: [
      {
        question: "Un atacante inyecta registros manipulados en los datos de entrenamiento para crear una puerta trasera en el modelo. ¿Cómo se llama este ataque?",
        options: ["Data poisoning (envenenamiento de datos).", "Cross-Site Scripting (XSS).", "Denegación de servicio DNS."],
        correctIndex: 0,
        article: "Art. 15.5 RIA",
        explanation: "El envenenamiento de datos altera el comportamiento del modelo durante el entrenamiento y está citado expresamente en el Art. 15.5.",
      },
      {
        question: "¿Basta con pasar un pentest web tradicional para cumplir el Art. 15.5 en un sistema de IA de alto riesgo?",
        options: [
          "Sí, el pentest web cubre todo.",
          "No, debes incluir controles y pruebas frente a ataques específicos de IA (adversarial, poisoning, extracción, prompt injection).",
          "Solo si usas contenedores Docker.",
        ],
        correctIndex: 1,
        article: "Art. 15.5 y Guía 11",
        explanation: "La superficie de ataque de la IA incluye datasets, pipelines de entrenamiento, pesos, prompts y entradas adversarias.",
      },
      {
        question: "¿Qué medida protege la integridad de los artefactos del modelo entre entrenamiento y producción?",
        options: [
          "Firma criptográfica, control de versiones inmutable y verificación de hashes en despliegue.",
          "Enviar el modelo por correo electrónico.",
          "Desactivar la autenticación en el registro de modelos.",
        ],
        correctIndex: 0,
        article: "Guía 11 // Ciberseguridad",
        explanation: "La seguridad de la cadena de suministro ML exige integridad criptográfica y control de acceso estricto sobre datasets y pesos.",
      },
    ],
  },
  "12": {
    number: "12",
    audioUrl: "/audio/guia-12.mp3",
    audioTitle: "12 // Registros y Logs Automáticos (Arts. 12 y 19)",
    audioScript:
      "[curious] Si hoy un cliente te reclama por una decisión automática que tomó tu sistema hace cuatro meses, ¿podrías demostrar qué versión del modelo actuó y por qué? [confident] Aquí aprenderás cómo diseñar logs automáticos e inmutables que cumplan los seis meses mínimos de conservación que exige la ley. [dramatic] Pero atención al problema real que bloquea a muchos equipos: si guardas datos personales en claro en esos logs, chocas de frente con el derecho de borrado del RGPD. [softly] Aprender a resolverlo con pseudonimización y trazabilidad limpia te ahorra discusiones eternas entre legal y DevOps, y deja tu arquitectura lista para cualquier auditoría.",
    flashcards: [
      {
        tag: "ARTS. 19 Y 26.6 // RETENCIÓN",
        question: "¿Cuál es el periodo mínimo legal de conservación de los logs automáticos?",
        evidence: "Al menos 6 meses (salvo que otra norma sectorial exija un plazo mayor), con protección frente a manipulación e integridad verificable.",
      },
      {
        tag: "ART. 12.3 // LOGS BIOMÉTRICOS",
        question: "¿Qué campos adicionales exigen los logs en identificación biométrica remota?",
        evidence: "Periodo de cada uso, base de datos de referencia consultada, datos de entrada que generaron coincidencia e identificación de las personas físicas que verificaron el resultado.",
      },
      {
        tag: "PUNTO CIEGO // RGPD VS LOGS",
        question: "¿Cómo resuelves el choque entre logs inmutables (6 meses) y borrado RGPD (Art. 17)?",
        evidence: "Pseudonimización con tabla de mapeo separada (crypto-shredding / referencias por hash), minimización de PII en el log y políticas de retención automatizadas.",
      },
    ],
    quiz: [
      {
        question: "¿Cuál es el plazo mínimo de conservación de los registros automáticos (logs) según los Arts. 19 y 26.6?",
        options: ["30 días", "6 meses", "48 horas"],
        correctIndex: 1,
        article: "Arts. 19 y 26.6 RIA",
        explanation: "Tanto proveedores como desplegadores (cuando estén bajo su control) deben conservar los logs un mínimo de 6 meses.",
      },
      {
        question: "¿Cuál es la mejor práctica arquitectónica para cumplir Art. 12 sin violar el principio de minimización del RGPD?",
        options: [
          "Guardar DNI y texto completo de usuarios en ficheros planos sin cifrar.",
          "Pseudonimizar identificadores, registrar metadatos y versiones del modelo, y proteger la integridad del log.",
          "Desactivar el logging para evitar problemas de privacidad.",
        ],
        correctIndex: 1,
        article: "Art. 12 RIA y Art. 5 RGPD",
        explanation: "La pseudonimización y separación de PII permite trazabilidad forense completa respetando la protección de datos.",
      },
      {
        question: "¿Qué permite reconstruir obligatoriamente el registro automático del Art. 12?",
        options: [
          "Situaciones que puedan generar riesgo, modificaciones sustanciales y eventos relevantes de vigilancia poscomercialización.",
          "Solo el número de visitas a la landing page.",
          "Exclusivamente el consumo de RAM del navegador del usuario.",
        ],
        correctIndex: 0,
        article: "Art. 12.2 RIA",
        explanation: "Los logs deben garantizar trazabilidad suficiente para auditar riesgos, cambios sustanciales y funcionamiento en producción.",
      },
    ],
  },
  "13": {
    number: "13",
    audioUrl: "/audio/guia-13.mp3",
    audioTitle: "13 // Vigilancia Poscomercialización (Art. 72)",
    audioScript:
      "[warmly] Lanzar un sistema de IA a producción no es la línea de meta... es solo el pitido inicial. [confident] Aquí descubrirás cómo montar una vigilancia activa en producción para detectar cuanto antes si tu modelo pierde precisión, empieza a sesgar resultados o interactúa mal con otras herramientas de tu empresa. [serious] Esperar pasivamente a que un cliente se queje por correo ya no es aceptable bajo el Reglamento europeo. [softly] Si gestionas producto o MLOps, conectar esta telemetría con tu análisis de riesgos te da control real sobre lo que hace tu IA cada día y evita sorpresas desagradables meses después del lanzamiento.",
    flashcards: [
      {
        tag: "ART. 72.2 // RECOGIDA ACTIVA",
        question: "¿Basta con esperar pasivamente a que los clientes abran tickets de soporte?",
        evidence: "No. El Art. 72 exige recogida activa y sistemática de datos de rendimiento, drift, incidencias e interacción con otros sistemas en producción.",
      },
      {
        tag: "ART. 72.3 // PLAN DOCUMENTADO",
        question: "¿Dónde debe integrarse el Plan de Vigilancia Poscomercialización?",
        evidence: "Forma parte obligatoria de la Documentación Técnica del Anexo IV y se coordina directamente con el Sistema de Gestión de Riesgos (Art. 9) y Calidad (Art. 17).",
      },
      {
        tag: "ACCIONES CORRECTIVAS // ART. 20",
        question: "¿Qué debes hacer si la vigilancia detecta que el sistema ha dejado de ser conforme?",
        evidence: "Adoptar medidas correctivas inmediatas (parchear, retirar o recuperar el sistema) e informar a distribuidores, desplegadores y autoridades competentes.",
      },
    ],
    quiz: [
      {
        question: "¿Cuál es el objetivo principal del Plan de Vigilancia Poscomercialización (Art. 72)?",
        options: [
          "Evaluar de forma continua que el sistema sigue cumpliendo el RIA durante toda su vida útil en producción.",
          "Hacer campañas de marketing tras el lanzamiento.",
          "Sustituir las pruebas previas al despliegue.",
        ],
        correctIndex: 0,
        article: "Art. 72.1 y 72.2 RIA",
        explanation: "Garantiza detección temprana de degradación, nuevos riesgos o incumplimientos tras la puesta en mercado.",
      },
      {
        question: "¿Con qué otro proceso obligatorio debe conectarse directamente la vigilancia poscomercialización?",
        options: [
          "Con el Sistema de Gestión de Riesgos (Art. 9) y la Documentación Técnica (Anexo IV).",
          "Solo con el departamento de compras.",
          "Con ninguno, es un documento aislado.",
        ],
        correctIndex: 0,
        article: "Art. 72.3 y Art. 9 RIA",
        explanation: "Los hallazgos en producción deben actualizar el análisis de riesgos y, si procede, disparar acciones correctivas.",
      },
      {
        question: "¿Qué debe incluir el análisis poscomercialización además del rendimiento aislado del modelo?",
        options: [
          "La interacción con otros sistemas de IA y las quejas o incidencias reportadas por desplegadores.",
          "Exclusivamente el precio de la licencia.",
          "El número de seguidores en redes sociales.",
        ],
        correctIndex: 0,
        article: "Art. 72.2 RIA",
        explanation: "El Art. 72.2 menciona expresamente el análisis de la interacción con otros sistemas de IA cuando proceda.",
      },
    ],
  },
  "14": {
    number: "14",
    audioUrl: "/audio/guia-14.mp3",
    audioTitle: "14 // Notificación de Incidentes Graves (Art. 73)",
    audioScript:
      "[dramatic] Cuando un sistema de IA falla gravemente en producción, no hay tiempo para improvisar ni para buscar teléfonos a última hora. [serious] Aquí vas a interiorizar los tres plazos legales que te marcan el reloj: dos días si afecta a infraestructuras críticas, diez días en caso de fallecimiento y quince para el resto de incidentes graves. [confident] Imagina que tu equipo técnico, con buena intención, borra el contenedor defectuoso y redespliega rápido para apagar el fuego... sin saber que destruir evidencias forenses sin avisar a la autoridad es una infracción seria. [softly] Tener este protocolo claro protege a tu empresa en su momento más crítico y demuestra liderazgo bajo presión.",
    flashcards: [
      {
        tag: "ART. 73 // PLAZOS 2 / 10 / 15 DÍAS",
        question: "¿Cuáles son exactamente los tres plazos máximos de notificación de incidentes graves?",
        evidence: "2 días (infraestructura crítica / infracción generalizada), 10 días (fallecimiento) y 15 días (resto de incidentes graves).",
      },
      {
        tag: "ART. 73.6 // PRESERVACIÓN FORENSE",
        question: "¿Puedes redesplegar y borrar el modelo defectuoso inmediatamente tras un incidente grave?",
        evidence: "No sin avisar previamente a la autoridad de vigilancia (AESIA): está prohibido alterar el sistema de forma que impida investigar las causas del incidente.",
      },
      {
        tag: "ART. 73.5 // INFORME INICIAL",
        question: "¿Qué haces si se acerca el plazo de 2 días y aún no has terminado el análisis de causa raíz?",
        evidence: "Enviar obligatoriamente un informe inicial incompleto dentro del plazo legal y entregar el informe completo posterior cuando finalice la investigación.",
      },
    ],
    quiz: [
      {
        question: "Un sistema de IA provoca una interrupción grave en una infraestructura crítica. ¿Cuál es el plazo máximo para notificarlo?",
        options: ["15 días naturales", "10 días naturales", "2 días naturales"],
        correctIndex: 2,
        article: "Art. 73.3 RIA",
        explanation: "Las infracciones generalizadas o alteraciones graves de infraestructuras críticas tienen el plazo más urgente: 2 días naturales.",
      },
      {
        question: "Tras un incidente grave con un sistema médico de IA, ¿qué debe evitar el equipo técnico antes de informar a la autoridad?",
        options: [
          "Alterar el sistema o borrar logs de forma que dificulte la investigación forense.",
          "Documentar la línea temporal del incidente.",
          "Aislar el impacto para proteger a los pacientes.",
        ],
        correctIndex: 0,
        article: "Art. 73.6 RIA",
        explanation: "Debe preservarse la integridad forense del sistema y sus registros, informando a la autoridad antes de realizar alteraciones que afecten la investigación.",
      },
      {
        question: "¿Cuál es el plazo máximo de notificación cuando un incidente grave implica el fallecimiento de una persona?",
        options: ["10 días naturales", "30 días hábiles", "6 meses"],
        correctIndex: 0,
        article: "Art. 73.4 RIA",
        explanation: "El Art. 73.4 fija un plazo máximo de 10 días naturales para incidentes graves con resultado de fallecimiento.",
      },
    ],
  },
  "15": {
    number: "15",
    audioUrl: "/audio/guia-15.mp3",
    audioTitle: "15 // Documentación Técnica Anexo IV (Arts. 11 y 18)",
    audioScript:
      "[serious] En cualquier inspección regulatoria hay una regla de oro: si un control o una prueba no está documentado... legalmente no existe. [confident] Aquí aprenderás qué debe contener tu expediente técnico antes de salir al mercado y por qué debes custodiarlo durante diez años. [curious] ¿Y cómo lo haces sin que tu equipo de ingeniería pierda semanas redactando documentos Word que caducan al día siguiente? [softly] Aplicando Docs as Code: versionando evidencias, fichas de modelo y pruebas directamente en Git dentro de tu flujo de despliegue. Saber implantar esto ahorra cientos de horas a tu empresa y convierte cada release en código auditable.",
    flashcards: [
      {
        tag: "ART. 18 // RETENCIÓN 10 AÑOS",
        question: "¿Cuánto tiempo debe conservarse la Documentación Técnica (Anexo IV) y quién la custodia?",
        evidence: "10 años desde la introducción en el mercado o puesta en servicio, bajo responsabilidad del Proveedor (con mecanismos de continuidad incluso ante cese/quiebra).",
      },
      {
        tag: "ART. 11.1 // PYMES",
        question: "¿Existe algún formato simplificado de Documentación Técnica para pymes y startups?",
        evidence: "Sí: el Art. 11.1 prevé un formulario simplificado de la Comisión Europea para pymes/startups, manteniendo todos los elementos esenciales del Anexo IV.",
      },
      {
        tag: "DOCS AS CODE // INGENIERÍA",
        question: "¿Cómo evitar que la Documentación Técnica quede obsoleta a las dos semanas?",
        evidence: "Manteniéndola versionada en Git junto al código (model cards, datasheets, resultados de tests y changelog de riesgos) e integrando checks automáticos en cada release.",
      },
    ],
    quiz: [
      {
        question: "¿Cuándo debe estar elaborada la Documentación Técnica del Anexo IV?",
        options: [
          "Antes de introducir el sistema en el mercado o ponerlo en servicio, y actualizada continuamente.",
          "Solo cuando AESIA envíe un requerimiento de inspección.",
          "Un año después del lanzamiento comercial.",
        ],
        correctIndex: 0,
        article: "Art. 11.1 RIA",
        explanation: "Es requisito previo a la puesta en mercado y debe mantenerse al día durante todo el ciclo de vida.",
      },
      {
        question: "¿Durante cuántos años obliga el Art. 18 a conservar la Documentación Técnica y el SGC?",
        options: ["6 meses", "3 años", "10 años"],
        correctIndex: 2,
        article: "Art. 18.1 RIA",
        explanation: "El Art. 18 establece una retención obligatoria de 10 años a disposición de las autoridades nacionales competentes.",
      },
      {
        question: "¿Qué diferencia la Documentación Técnica (Art. 11) de las Instrucciones de Uso (Art. 13)?",
        options: [
          "El Anexo IV es el expediente técnico completo para autoridades y organismos; el Art. 13 es la guía operativa para el cliente/Deployer.",
          "Son exactamente el mismo archivo PDF.",
          "El Anexo IV solo lo redacta el cliente final.",
        ],
        correctIndex: 0,
        article: "Arts. 11 y 13 RIA",
        explanation: "El expediente técnico Anexo IV contiene arquitectura, pruebas y detalle completo para auditoría; las instrucciones de uso se enfocan en operación segura.",
      },
    ],
  },
  "16": {
    number: "16",
    audioUrl: "/audio/guia-16.mp3",
    audioTitle: "16 // Cómo Operar los 12 Checklists L1–L9",
    audioScript:
      "[warmly] Enfrentarse a más de quinientas medidas regulatorias impone respeto... pero con el método adecuado se vuelve completamente manejable. [confident] Aquí aprenderás a usar la escala del L1 al L9 para fotografiar el estado real de tu empresa en minutos y convertirlo en un plan de acción priorizado. [curious] Por ejemplo, descubrirás que muchos equipos técnicos ya tienen controles funcionando en producción pero sin documentar —eso es un L7—, lo que significa que estás mucho más cerca de cumplir de lo que pensabas. [softly] Con esta foto clara podrás pedir presupuesto con datos reales, priorizar sprints y demostrar avance mes a mes ante dirección o clientes.",
    flashcards: [
      {
        tag: "ESCALA L1–L9 // DIAGNÓSTICO",
        question: "¿Qué diferencia los niveles L4 y L7 en los checklists de AESIA?",
        evidence: "L4 significa 'Documentada y no implementada' (Plan 02: Implementar); L7 significa 'No documentada e Implementada' (Plan 04: Documentar). Muy típico en equipos técnicos ágiles.",
      },
      {
        tag: "L9 // NO APLICABLE",
        question: "¿Puedes marcar una medida como L9 ('No necesaria') sin más?",
        evidence: "No: toda exclusión L9 debe quedar justificada técnicamente según la arquitectura y finalidad prevista de tu sistema, para resistir una auditoría.",
      },
      {
        tag: "EXCEL // NOTA TÉCNICA",
        question: "¿Por qué fallan algunas fórmulas en LibreOffice al abrir las pestañas opcionales MA?",
        evidence: "Porque las pestañas de Medidas Adicionales (MA) usan funciones de Excel 365 (_xlfn.LET). La pestaña principal Autoeval MG y nuestro Autoevaluador Web funcionan al 100%.",
      },
    ],
    quiz: [
      {
        question: "Tu equipo ya tiene implementados controles técnicos de logs en producción, pero no existe ninguna documentación formal. ¿Qué nivel L1–L9 corresponde?",
        options: [
          "L1 (No documentada ni implementada)",
          "L7 (No documentada e Implementada → Plan 04: Documentar)",
          "L6 (Documentada e Implementada)",
        ],
        correctIndex: 1,
        article: "Guía 16 // Escala L1–L9",
        explanation: "L7 identifica precisamente controles ya implantados en ingeniería a los que solo les falta la evidencia documental.",
      },
      {
        question: "¿Qué nivel de madurez indica 'Adaptación completa' (Plan 03)?",
        options: ["L3", "L6", "L9"],
        correctIndex: 1,
        article: "Guía 16 // Escala L1–L9",
        explanation: "L6 (Documentada e Implementada) corresponde al 100% de madurez y al Plan 03: Adaptación completa.",
      },
      {
        question: "¿Rellenar al 100% los 12 checklists oficiales garantiza automáticamente el cumplimiento total del EU AI Act?",
        options: [
          "Sí, no hace falta revisar nada más.",
          "No: son una base excelente, pero omiten obligaciones clave (como EIDF/FRIA, marcado CE, registro UE y puntos ciegos de LLMs/RAG).",
          "Solo si se imprimen en papel.",
        ],
        correctIndex: 1,
        article: "Guía 16 y Análisis de Puntos Ciegos",
        explanation: "Los checklists cubren los requisitos técnicos del Capítulo III, pero debes complementarlos con conformidad, registro UE, FRIA y seguridad específica de IA generativa.",
      },
    ],
  },
};
