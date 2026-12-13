# Ruta académica: reto técnico para la Unidad de Estrategia del Dato y Analítica

Este documento es el contexto completo del proyecto. Está escrito para que Claude Code (u otra persona que tome el proyecto) entienda qué se está construyendo, qué ya se decidió, en qué estado está el código y cómo trabajar con Santiago. Lo carga el `CLAUDE.md` de este repo (`ruta-academica-back`); el front, en `ruta-academica-front`, lo enlaza.

- **Quién:** Santiago, estudiante y desarrollador, aspirante a practicante en la Unidad de Estrategia del Dato y Analítica de la Universidad Católica Luis Amigó (Medellín).
- **Qué:** un MVP funcional que responda a un reto técnico de selección (enunciado completo en el PDF `reto-tecnico.pdf`, que Santiago entrega aparte).
- **Cuándo:** entrega y sustentación presencial el **lunes 14 de diciembre de 2026, 10:00 a. m.** Este documento está actualizado al domingo 13 de diciembre (versión 9).
- **Programa de referencia:** Ingeniería de Sistemas, Medellín, presencial (SNIES 11846), 10 semestres, 150 créditos.
- **Idioma:** español en la interfaz, los comentarios del código y la conversación.

---

## 1. Cómo trabajar con Santiago

Estas reglas salen de cómo prefiere trabajar. Síguelas siempre.

1. **Confirma antes de implementar.** Antes de cada iteración, propón un plan corto con alcance explícito (qué entra y qué no) y espera su aprobación.
2. **Itera en pasos pequeños y visibles.** Cada paso debe poder verse en el navegador. No construyas varias piezas grandes de una vez.
3. **Explica el código.** Santiago tiene que defender cómo está construido todo ante el equipo evaluador. Explica cada pieza nueva, y no entregues soluciones que funcionen pero que él no pueda explicar.
4. **JSX limpio, sin funciones auxiliares cuando se pueda.** Prefiere expresiones en línea (`.filter`, `.map`) dentro del componente. Si una función auxiliar es realmente necesaria, di por qué.
5. **Identidad institucional.** Colores del Manual de Identidad Visual (azul `#007b99`, naranja `#f39200`, gris `#848585`) con franja y banda petróleo, como la web institucional, y tarjetas blancas que flotan sobre la banda. Los botones naranja llevan texto oscuro por contraste. Los tokens están en `front/src/styles.css`.
6. **No inventes datos como si fueran oficiales.** Todo dato nuevo lleva el campo `fuente` (`oficial`, `propuesto`, `onet`, `validado`, `ejemplo` o `simulado`) y la interfaz debe dejar claro qué es qué.
7. **No agregues dependencias sin preguntar.** El tablero se hizo sin librerías de gráficos.
8. **No salgas del alcance.** Lo que está fuera del MVP (sección 6) no se implementa, aunque parezca fácil.
9. **Texto de la interfaz:** minúsculas con la primera en mayúscula, verbos claros, sin todo en mayúsculas.

---

## 2. El reto

**Contexto.** Cada programa tiene un plan de estudios, pero la universidad ofrece además electivas, cursos complementarios y certificaciones. A un estudiante le cuesta identificar esas alternativas, entender cómo se relacionan y reconocer cuáles aportan a un perfil profesional.

**Necesidad.** Dar al estudiante una visión integral de su trayectoria:

1. Conocer su progreso.
2. Reconocer las competencias que ha desarrollado.
3. Identificar oportunidades de formación.
4. Explorar caminos posibles según sus intereses profesionales.

**Qué se espera**

- Un producto tangible y funcional (aplicativo o visualizador), lo más avanzado posible. No se espera una solución terminada.
- Entregar también los recursos, datos y desarrollos usados.
- Sustentación presencial: arquitectura y herramientas, fuentes y tratamiento de datos, lógica y criterios, decisiones tomadas y retos encontrados.
- Libertad de enfoque y alcance. Se evalúa la iniciativa, cómo se interpreta la necesidad y el criterio, además del resultado.

---

## 3. La propuesta

Un grafo **Oferta formativa ↔ Competencia ↔ Rol** con conexiones ponderadas, que se recorre en dos sentidos:

- **"Me interesa…" (gustos a rol):** el estudiante elige una materia, curso o certificación que le interesa, y ve qué competencias desarrolla y a qué roles lleva.
- **"Quiero ser…" (rol a ruta):** el estudiante elige un rol y ve qué competencias exige y qué ofertas las desarrollan.

Al tocar un nodo del grafo, la ruta continúa desde ahí, así que se puede ir de una materia a un rol y de ese rol a otras materias.

**Tres piezas del MVP**

1. **Vista del estudiante (grafo):** ya existe una primera iteración (sección 8).
2. **Pasaporte de competencias:** nivel de dominio por competencia para estudiantes simulados (sección 9).
3. **Vista institucional (tablero):** indicadores agregados y anonimizados a partir de eventos de interés simulados (sección 9).

**Diferenciadores frente a lo que existe** (hay trabajos académicos y productos como Coursera Coach, y que el concepto no sea nuevo no importa): usa el pensum y el perfil ocupacional reales de la universidad, une progreso, competencias y caminos en un solo modelo de datos, incluye analítica institucional y mantiene las recomendaciones explicables.

---

## 4. Decisiones tomadas

| Tema | Estado | Detalle |
|---|---|---|
| Sistema bidireccional sobre un mismo grafo | Decidido | Gustos a rol y rol a ruta. |
| Identidad visual | Decidido (12 de diciembre) | Colores del Manual de Identidad Visual v02 (p. 06). Fuente del sistema, porque las del manual (Ingra CD y Azo Sans) son comerciales, y así la app funciona sin internet. Sin logo, porque no se tiene el archivo. En el grafo: ofertas en gris, competencias en azul y roles en naranja. |
| Capa de analítica institucional | Decidido | Mapear el interés de los estudiantes a partir de los datos del grafo. |
| Alcance de programa | Decidido | Solo Ingeniería de Sistemas. |
| Stack | Decidido (ampliado el 12 de diciembre) | Front en React + Vite (JavaScript) dentro de `front/`. Backend opcional (Node + Express + SQLite) en `api/`, que se decide el domingo a mediodía. El front lee todo desde `src/datos.js`, el único punto de acceso: si se hace el backend, solo cambia ese archivo, y si la API falla se usan los JSON locales. d3-force solo se agrega para el mapa del tablero. |
| Más roles que los 5 oficiales | Decidido | Se agregaron 5 propuestos; Santiago retiró Ingeniero de calidad de software en la revisión del 13 de diciembre, así que quedan 4 (9 roles en total). |
| Dinámica del grafo | Decidido (12 de diciembre) | El estudiante ve tres columnas (oferta → competencias → roles) con la ruta elegida y una explicación en texto de cada camino. Se probó un mapa estilo Obsidian: es poco amigable para el estudiante (no tiene orden de lectura, satura, depende del mouse y no funciona en celular), pero sirve para mostrar el modelo completo. Se pensó para el tablero, pero Santiago decidió dejarlo fuera; queda como trabajo futuro. |
| Formación transversal | Decidido (12 de diciembre) | Campo `transversal` en `oferta.json`. `"identidad"`: Contexto Amigoniano, Antropología y Cosmovisiones, Ética y Axiología, y Desarrollo Humano y Formación Sociopolítica. Las ven todos los estudiantes y no orientan ninguna ruta, así que están ocultas por defecto en el grafo (con un interruptor) y fuera del tablero; en el pasaporte cuentan, en un bloque aparte. Si se ocultan, también se oculta la competencia Ética y formación humana, que solo se alimenta de ellas. `"ingles"`: los 4 niveles de inglés, marcados pero visibles, porque el inglés pesa en 5 de los 9 roles. |
| Grafo recomienda con explicabilidad, sin caja negra | Decidido | Cada conexión se puede explicar y rastrear a su fuente. |
| Pesos competencia → rol | Decidido (12 de diciembre) | Calculados con O*NET 31.0 (CC BY 4.0) por `herramientas/onet.mjs`. Cada rol se asocia a una o más ocupaciones de O*NET (si son varias, se promedian sus importancias) y cada competencia a elementos de O*NET (skills y knowledge). Peso = importancia promedio ÷ 5, y solo si la importancia es 3.0 o más (el umbral de "importante" de O*NET). Cada conexión guarda su evidencia (ocupación, elementos y puntuaciones) y se ve en la interfaz. Hoy hay 48: 29 de O*NET, 2 de O*NET ajustadas en revisión (`validado`) y 17 propuestas. |
| Competencias sin O*NET | Decidido | Bases de datos, analítica e IA, e innovación (sin un elemento específico con importancia), inglés (en O*NET es la lengua materna) y ética (sin equivalente). Sus pesos siguen como propuestos. Se descartaron *Computers and Electronics*, *Critical Thinking* y *Complex Problem Solving* porque puntúan alto en las 10 ocupaciones de TI y no distinguen entre roles, y *Law and Government* porque borraba la conexión de calidad con QA. |
| Ocupación del auditor | Aproximación | O*NET no tiene "auditor de TI"; se usa 15-1212.00 Information Security Analysts. |
| Ocupación del arquitecto de software | Decidido (13 de diciembre) | O*NET no tiene "arquitecto de software". Con solo 15-1299.08 (arquitecto de sistemas), Redes salía como la competencia más pesada (Telecommunications 3.95 → 0.8), cosa que Santiago señaló como poco razonable. Ahora se combina con 15-1252.00 Software Developers: Programación 0.8, Ingeniería de software 0.7, Redes 0.7, Estadística 0.6. Calidad, Gestión de TI e Investigación quedaron por debajo de 3 y salieron; se revisan en `validacion-roles.md`. |
| Revisión manual competencia → rol | Hecha (13 de diciembre) | Santiago revisó las conexiones en `Docs and md/validacion-roles.md`. Dos correcciones, aplicadas en `onet.mjs` como lista `VALIDADOS` con `fuente: "validado"` (el script sigue siendo reproducible): Ingeniería de software → arquitecto 0.7 → 0.9 y Redes → ingeniero de infraestructura 0.7 → 0.8. Además retiró el rol Ingeniero de calidad de software. Las filas marcadas ok conservan su fuente (`onet` o `propuesto`). La idea para la sustentación: O*NET propone, el programa valida. |
| Competencias (14) y relaciones materia → competencia | Propuesto y revisado (13 de diciembre) | Las generó Claude a partir del nombre y nivel de cada materia (no había microcurrículos). Santiago, como estudiante del programa, las revisó en `Docs and md/validacion-materias.md`: 6 correcciones (3 pesos con `fuente: "validado"` y 3 conexiones quitadas: Big Data → Programación, Videojuegos → Matemáticas e Innovación). No es un dato oficial; si se consiguen los microcurrículos, se usan como evidencia. |
| Oferta complementaria (8 ejemplos) y 5 roles extra | Propuesto | Por validar. |
| Fórmula del pasaporte | Propuesto | Ver sección 9. |
| Pipeline con ESCO y embeddings | Aplazado | Primero algo tangible. Ver sección 10. |
| Asistente conversacional (RAG) | Aplazado | Fuera del MVP. |
| Entrenar modelos con trayectorias reales | Aplazado | No hay datos reales. |
| Escala de notas | Decidido (12 de diciembre) | De 0 a 5; se aprueba con 3.0 o más. En el pasaporte solo suman las aprobadas. |
| Diferencia entre "Electiva" y "Electiva disciplinar" | Abierto | El pensum tiene 3 ranuras de cada grupo (`programa.json`). Según Santiago, las electivas se pueden tomar en cualquier momento, así que las 8 conocidas se guardan sin grupo ni nivel. |
| Ranking en la Ruta | Decidido (13 de diciembre) | El panel "Por qué este camino" (tres cajas que repetían el grafo) se reemplaza por "Lo que más te acerca": el mejor camino de cada oferta (modo rol) o de cada rol (modo materia), con barra de fuerza; el ítem abierto ilumina su camino y lo explica en una frase con pesos, fuente y evidencia. Para el estudiante: "✓ Ya la aprobaste" / "Por aprobar" (la cursó y no la aprobó) / "No cursada" y "Ya aprobaste N de M" (ver sección 8.1). Todas las líneas del grafo en azul con intensidad según la fuerza; el camino leído, en naranja y encima. |
| Cuentas, encuesta y Mis caminos | Decidido (13 de diciembre) | Cuentas de demostración sin contraseña con permisos en el servidor (token guardado en SQLite, tabla `sesiones`; el front lo guarda en localStorage, recuerda al último estudiante y vuelve a la entrada si el servidor responde 401): el estudiante entra a su pasaporte y tiene Ruta (Mis caminos quedó como pestaña del pasaporte, sección 8.1); el administrador, Tablero y Ruta. Encuesta por estudiante en SQLite (materias que disfrutó entre sus aprobadas, 1 a 3 roles, competencias): el primer rol reemplaza al simulado como rol objetivo (`rolDeclarado`). Mis caminos compara el rol favorito, el más afín a sus gustos y el más afín a su desempeño con la misma fórmula de afinidad; un clic abre la Ruta en modo rol y cuenta como exploración. El tablero muestra encuestas respondidas y roles declarados (solo conteos). |
| Cursos complementarios | Decidido (13 de diciembre) | El reto los nombra y no hay catálogo oficial: 4 cursos de ejemplo (`tipo: "curso"`, `fuente: "ejemplo"`): Excel avanzado y Power BI, Git y GitHub para equipos, SQL práctico, y Liderazgo y comunicación de proyectos, con 7 relaciones de ejemplo. No afectan los hallazgos del tablero, que solo cuentan ofertas oficiales. |
| Backend y dos repos | Decidido (13 de diciembre) | Front (`ruta-academica-front`, React + Vite, solo interfaz) y back (`ruta-academica-back`) en repos separados; Santiago hace los commits en la rama `dev`. El back usa `node:http` y `node:sqlite` (Node 22.5+), sin dependencias. **Público:** el catálogo (`GET /api/catalogo`). **Privado:** las notas; el navegador solo recibe al estudiante consultado (`/api/pasaporte/:id`, con nivel y promedio del grupo ya calculados en `calculos.mjs`) y agregados del tablero (`/api/tablero`). Los eventos de la Ruta se guardan en SQLite con `fuente: "registrado"` y un id anónimo de sesión, y el tablero los suma en vivo; no traen semestre, así que no entran en el mapa de calor. `POST /api/eventos` valida tipo, objeto, id y tamaño. **Límites:** sin autenticación (en producción el id vendría del inicio de sesión institucional); SQLite de `node:sqlite` aún es experimental. Despliegue: Google Cloud, ver `despliegue.md` y la fila "Despliegue". |
| Despliegue | Decidido (13 de diciembre) | Una VM e2-micro de Google Cloud (gratis siempre en us-central1), no un contenedor, porque SQLite necesita disco persistente. El back también entrega el front compilado (`FRONT`, por defecto `../ruta-academica-front/dist`), así que todo queda en una sola URL, sin CORS ni `VITE_API_URL`. La ruta se normaliza para no poder salir de esa carpeta (ni `ruta.db` ni `datos/`). HTTPS con Caddy y `<ip>.sslip.io`, y systemd para mantenerlo encendido. Pasos en `despliegue.md`. |
| Orden flexible de materias | Decidido (13 de diciembre) | Santiago aclaró que, fuera de los prerrequisitos, cada estudiante elige qué ver en cada semestre (por ejemplo, Innovación en 9.º). El nivel de `oferta.json` se presenta como "nivel sugerido" en toda la interfaz, la simulación usa un desfase aleatorio respecto a ese nivel y la tabla de materias aprobadas del pasaporte muestra el periodo real en que se cursó. El hallazgo "analítica e IA llega tarde" se mantiene, porque es sobre el plan ("el plan la sugiere en el nivel 8"). |
| Umbrales de nivel del pasaporte | Decidido (13 de diciembre) | Sin iniciar (0), Inicial, Básico desde 25 %, Intermedio desde 50 %, Competente desde 80 % y Avanzado desde 90 %. Con todas las materias cursadas el nivel es nota ÷ 5: terminar con 3.0 da Intermedio (60 %), con 4.0 Competente y con 4.5 Avanzado. Santiago descartó Avanzado desde 75 % (nota 3.75) porque terminar con 4.5 o más es raro y eso es lo que debe distinguir Avanzado; Competente cubre el tramo de 4.0 a 4.5. |
| Electivas en el pasaporte | Propuesto (12 de diciembre) | El total posible incluye todas las materias obligatorias, pero solo las electivas que el estudiante cursó. Si contara las 8, nadie llegaría a 100 %, porque el plan solo tiene 6 cupos. |
| Comparación con el grupo | Decidido | Contra el promedio de su mismo semestre, solo si el grupo tiene 5 o más estudiantes. |

**Por qué no hay deep learning ahora:** no hay trayectorias históricas reales. Entrenar con datos sintéticos haría que el modelo solo aprenda las reglas con que se generaron. El sistema se diseña para poder aprender después (registrando qué rutas elige el estudiante), y eso se declara abiertamente.

---

## 5. Estado actual

**Hecho**

- Pensum oficial transcrito y verificado: 138 créditos de obligatorias + 12 de electivas = 150.
- Competencias, roles, oferta de ejemplo y relaciones generados (sección 7).
- El proyecto se rearmó desde cero el 12 de diciembre, en git, con el front en `front/` (sección 8). Los datos originales están respaldados en `Docs and md/datos-v1/`.
- Grafo en columnas, explicación en texto e interruptor de formación transversal, probados en Chrome con Playwright.
- Back sin dependencias, cuentas de demostración, encuesta, pasaporte, Ruta con ranking y tablero simplificado e interactivo. El estado vigente de la interfaz está en la sección 8.1; donde otra sección la contradiga, manda la 8.1.

**Pendiente** (ver el plan en la sección 11)

- Guion de la demo (a partir de `sustentacion.md`).
- Despliegue en Google Cloud: el código está listo; falta crear la VM siguiendo `despliegue.md`.
- Día de la entrega: hacer públicos los repos y borrar `ruta.db`.

---

## 6. Alcance

**Dentro del MVP:** grafo con las dos direcciones, filtro por tipo de oferta, pasaporte de competencias, tablero institucional con 3 o 4 indicadores, datos simulados claramente marcados.

**Fuera del MVP** (se mencionan como trabajo futuro):

- Asistente conversacional (RAG).
- Pipeline con ESCO y embeddings.
- Entrenamiento de modelos con trayectorias reales.
- Predicción de roles del futuro como modelo.
- Autenticación y datos reales de estudiantes. El backend es opcional (ver sección 11).
- Otros programas distintos a Ingeniería de Sistemas.

---

## 7. Datos

Todos los archivos están en `src/data/`. Cada registro lleva un campo `fuente` para saber qué es real.

### 7.1 Archivos existentes

**`oferta.json`** (61 registros: 47 materias oficiales, 8 electivas oficiales y 6 certificaciones de ejemplo)
```json
{ "id": "bd2", "nombre": "Bases de Datos II", "tipo": "materia",
  "creditos": 3, "semestre": 6, "fuente": "oficial" }
```
- `tipo`: `materia`, `electiva` o `certificacion`. El tipo `curso` está previsto, pero hoy no hay ninguno.
- Las 8 electivas las compartió Santiago y la universidad las ofrece: Análisis y Visualización de Datos, Big Data, Cloud Computing, Machine Learning, Programación en Python, Fundamentos en Python, Programación de Videojuegos y Desarrollo Web. Tienen 2 créditos, `semestre: null` (se pueden tomar en cualquier momento de la carrera) y no tienen grupo asignado.
- Las ofertas complementarias tienen `creditos` y `semestre` en `null`, `fuente: "ejemplo"` y un objeto opcional `detalle` (por ejemplo `{ "entidad": "Cisco" }`).
- La oferta complementaria actual son 6 certificaciones de ejemplo: AWS Certified Cloud Practitioner, Cisco CCNA, PMI CAPM, Scrum Master (PSM I), ISTQB Foundation Level y Google Data Analytics. Los cursos de ejemplo (SQL avanzado y Python para ciencia de datos) se quitaron el 12 de diciembre porque se cruzaban con las materias y electivas reales.
- No hay prerrequisitos, descripciones ni áreas por materia, porque el pensum no los trae.

**`competencias.json`** (14)
```json
{ "id": "bases_datos", "nombre": "Bases de datos", "componente": "Analítica de Datos", "fuente": "propuesto" }
```
`componente` es uno de los componentes del perfil de egreso oficial. Las 14: programación y algoritmia; ingeniería y arquitectura de software; bases de datos; estadística; analítica de datos e inteligencia artificial; redes y comunicaciones; sistemas operativos y hardware; gestión estratégica de TI; calidad, auditoría y normativa; matemáticas y ciencias básicas; investigación; innovación y emprendimiento; inglés; ética y formación humana.

**`roles.json`** (10)
```json
{ "id": "analista_datos", "nombre": "Analista de datos", "descripcion": "...", "fuente": "oficial" }
```
- Oficiales (perfil ocupacional del programa): desarrollador de software, analista de datos, arquitecto de software, líder de proyectos TI y consultor en TI.
- Propuestos: científico de datos, administrador de bases de datos, ingeniero de infraestructura y redes y auditor de sistemas de información.

**`relaciones.json`**
```json
{
  "ofertaCompetencia": [ { "oferta": "bd2", "competencia": "bases_datos", "peso": 1.0 } ],
  "competenciaRol":    [ { "competencia": "bases_datos", "rol": "analista_datos", "peso": 0.8 } ]
}
```
84 relaciones oferta → competencia (3 con `fuente: "validado"`) y 48 competencia → rol (29 de O*NET con `fuente: "onet"` y `evidencia`, 2 `validado` y 17 `propuesto`). Pesos de 0.3 a 1.0 (1.0 central, 0.6 medio, 0.3 débil). Son heurísticos, revisados por Santiago el 13 de diciembre. En oferta → competencia el peso es cuánto la materia desarrolla la competencia, y en competencia → rol, qué tan importante es la competencia para el rol.

**`programa.json`**: datos del programa, las 6 ranuras de electivas (`electiva_1` a `electiva_3` y `electiva_disc_1` a `electiva_disc_3`, de 2 créditos cada una, niveles 5 a 10), los roles del perfil ocupacional y los componentes del perfil de egreso.

### 7.2 Datos simulados (generados por `herramientas/simular.mjs`)

Se generan con `node herramientas/simular.mjs`. El script usa un generador aleatorio con semilla fija (mulberry32, semilla 20261214), así que cada corrida da exactamente los mismos archivos. Todo registro lleva `"fuente": "simulado"`, un valor distinto de `ejemplo` para que no se confunda, y la interfaz debe decirlo.

**`estudiantes.json`** (50: 5 por semestre, del 1 al 10, con el periodo actual 2026-2; 5 es el mínimo para mostrar la comparación con el grupo)
```json
{ "id": "est01", "alias": "Estudiante 01", "semestre": 5, "cohorte": "2024-1", "rolObjetivo": "analista_datos",
  "cursadas": [ { "oferta": "bd1", "nota": 4.2, "periodo": "2025-1" } ], "fuente": "simulado" }
```
- **Cursadas (orden flexible, 13 de diciembre):** el nivel de cada materia en el plan es una sugerencia. Para cada estudiante y materia se sortea un desfase de `[-1, 0, 0, 0, 1, 1, 2, 3, 4 a 8]`: la mayoría la ve en su nivel o la aplaza, rara vez la deja para mucho después y a veces la adelanta uno. Cuenta como cursada si `max(1, nivel + desfase)` es menor que su semestre, en el periodo correspondiente. Así, dos estudiantes del mismo semestre no tienen las mismas materias. **Límite:** `oferta.json` no tiene prerrequisitos, así que el modelo podría poner, por ejemplo, Cálculo Integral antes que Diferencial; el desfase es pequeño para que sea raro, y si se consiguen los prerrequisitos se respetan ahí. Además, `floor((semestre - 1) × 6 / 10)` electivas al azar, sin repetir.
- **Nota:** habilidad base (cercana a 3.6) + 0.3 si la materia aporta a una competencia de su `rolObjetivo` + ruido de ±0.8, recortada entre 1.0 y 5.0. Sale alrededor de un 11 % de reprobadas (< 3.0), que sirven para probar la regla del pasaporte. Cada materia tiene un solo intento: no se simulan repeticiones.
- **Rol objetivo:** se elige de forma uniforme entre los 9 roles, para **no plantar hallazgos**. Lo que muestre el tablero es ruido simulado, y así se dice.
- Se cambió `intereses` por `rolObjetivo`, que es lo que usa el tablero, y se omitió `exclusiones` porque el MVP no la usa.

**`eventos.json`** (unos 500, entre agosto y noviembre de 2026)
```json
{ "id": "ev001", "estudiante": "est01", "tipo": "explora_rol", "objeto": "cientifico_datos", "semestre": 5, "fecha": "2026-08-03", "fuente": "simulado" }
```
- `tipo`: `explora_rol` (la mitad de los eventos; en el 70 % de los casos es el rol objetivo del estudiante), `marca_interes` o `selecciona_oferta` (una oferta conectada con su rol a través de alguna competencia).
- Solo lleva el id anónimo del estudiante.

---

## 8. Código existente (v0.2, rearmado)

```
ruta-academica/          repositorio git
  Docs and md/           documentos, manual de identidad y respaldo datos-v1/
  front/
    index.html
    package.json         react, react-dom; vite y @vitejs/plugin-react en desarrollo
    vite.config.js
    src/
      main.jsx
      datos.js           único punto de acceso a los datos
      App.jsx            estado, cálculo de la ruta y explicación
      Grafo.jsx          tres columnas en SVG
      styles.css         paleta institucional
      data/              los 5 JSON
```

Para correrlo: `cd front && npm install && npm run dev`.

**`herramientas/onet.mjs`** (fuera de `front/`): recalcula las conexiones competencia → rol desde los CSV de O*NET (la carpeta se pasa como argumento). Sin `--escribir` solo muestra el diff; con `--escribir` actualiza `relaciones.json` y `Docs and md/fuentes/onet-extracto.csv`, con las filas usadas y la atribución. Es reproducible: dos corridas dan el mismo archivo.

**`datos.js`** (front): único punto de acceso a la API. `cargarCatalogo()` llena el catálogo una vez (App espera a tenerlo), `pedir()` trae el pasaporte y el tablero, y `registrarEvento()` envía los eventos de la Ruta sin esperar respuesta.

**`App.jsx`**: guarda `modo` (`'interes'` o `'rol'`), `seleccion`, `umbral` (0.3 a 1.0, por defecto 0.5), `verTransversal` y `tipos` (los tipos de oferta visibles). Calcula la ruta en pasos comentados:
- **Paso 0:** filtrar la oferta por tipo y por formación transversal, y ocultar las competencias que quedan sin ninguna oferta visible. Si la oferta elegida queda oculta, el valor derivado `sel` la trata como si no hubiera selección, sin borrarla: al volver a mostrarla, la ruta reaparece.
- **Pasos 1 a 4:** filtrar por umbral, obtener las competencias de la ruta, filtrar los dos tramos y armar los nodos de cada columna.
- **Paso 5:** armar los caminos oferta → competencia → rol, con fuerza = peso × peso, ordenados de mayor a menor. Se muestran bajo el grafo como "Por qué esta ruta".

**`Grafo.jsx`**: tres columnas (oferta, competencias y roles) en SVG propio. Las curvas tienen el grosor según la fuerza, y los nodos son `foreignObject` con HTML para cortar el texto largo en dos líneas. Al tocar una oferta o un rol, la ruta continúa desde ahí.

**Convenciones:** variables y comentarios en español, constantes de diseño en mayúsculas al inicio de `Grafo.jsx`, y colores institucionales por tipo de nodo (gris para oferta, azul para competencias, naranja para roles).

**`App.jsx`**: encabezado y tres pestañas (Ruta, Pasaporte y Tablero institucional) con un estado `vista`, sin router.

**`Ruta.jsx`**: la vista del grafo (antes estaba en `App.jsx`).

**`Pasaporte.jsx`**: selector de estudiante simulado y cuatro bloques:
- **Progreso:** semestre, cohorte, créditos aprobados de 150, promedio ponderado por créditos y rol objetivo, más la lista de materias por recuperar.
- **Barras de competencia,** ordenadas de mayor a menor, con la etiqueta "pide su rol" cuando la competencia aparece en su rol objetivo y una línea naranja con el promedio de su semestre.
- **Bloque de formación transversal.** Se detecta por los datos: es la competencia cuyas fuentes son todas de identidad.
- **Resumen de perfil por plantilla,** con un botón para copiarlo.

`nivel(est, competencia)` es la única función auxiliar, porque se calcula para el estudiante y para cada compañero del grupo. Se verificó contra un cálculo independiente en Node.

**`Tablero.jsx`**: cuatro indicadores agregados, sin datos individuales y sin la formación transversal de identidad, con barras y tablas en CSS (sin librería de gráficos):
1. **Interés por rol:** exploraciones y estudiantes distintos por rol.
2. **Brecha entre interés y oferta:** la demanda de cada competencia (participación del rol en el interés × peso competencia → rol) frente a la cobertura oficial (materias y electivas que la desarrollan con 0.6 o más, y el primer nivel en que aparece). Si hay una sola materia, se marca "cobertura baja". El back también entrega los nombres de esas materias (`ensenan`), que el tablero muestra al pasar el mouse por la competencia.
3. **Ofertas con más interés:** veces que se marcaron o seleccionaron, y a cuántos roles llevan.
4. **Evolución por semestre:** un mapa de calor con la participación de cada rol en las exploraciones de cada semestre.

Avisa que los eventos son simulados, que el interés declarado no es comportamiento ni aptitud, y menciona la Ley 1581.

**Hallazgos reales (datos oficiales del plan, no simulados; desde el 13 de diciembre ya no tienen tarjeta propia en el tablero, el primero se ve como "baja" en Demanda vs. cobertura):** Redes y comunicaciones, Gestión estratégica de TI, e Innovación y emprendimiento tienen una sola materia que las desarrolla con fuerza. La analítica de datos e IA aparece tarde: Inteligencia Artificial en el nivel 8 y Analítica de Datos en el 9.

**Limitaciones conocidas:** Al cambiar de pestaña se pierde la selección de la ruta. En celular el grafo se desplaza horizontalmente.

### 8.1 Estado de la interfaz (cierre del 13 de diciembre)

Ajustes hechos con Santiago sobre capturas, en este orden de importancia. Archivos del front: `App.jsx`, `Pasaporte.jsx`, `MisCaminos.jsx`, `Ruta.jsx`, `Grafo.jsx`, `Tablero.jsx`, `styles.css`.

**Navegación:** el estudiante ve Pasaporte | Ruta; el administrador, Tablero | Ruta. Mis caminos ya no es una vista aparte.

**Pasaporte (`Pasaporte.jsx`):**
- Tarjeta de perfil con un solo chip: "N.º semestre" (se quitaron cohorte y rol).
- Tres pestañas (`.pestanas-perfil`): Competencias, Materias aprobadas y Mis caminos (el formulario de la encuesta o su resultado, `MisCaminos.jsx`).
- **Aside derecho:** promedio acumulado y, debajo, "Tus caminos" siempre visibles: el rol que le gusta, el más afín a sus gustos y el más afín a su desempeño (`caminosDe(datos, encuesta)`, exportada desde `MisCaminos.jsx`). Cada uno es un botón que abre la Ruta en ese rol. Sin encuesta muestra "Tu rol (simulado)", la invitación a la encuesta y el más afín a su desempeño. Se quitó la tarjeta "Estadísticas".
- **Competencias:** sin chips de electivas en "Tus fortalezas" y sin la línea naranja del promedio del grupo (el back aún calcula `grupo`, pero no se muestra). Ética va en "Otras competencias" con la etiqueta "Transversal"; su "Para fortalecerla" sugiere los cursos de identidad. La explicación del nivel está detrás de un botón ⓘ.
- **Materias aprobadas:** filtro por semestre con un desplegable ("Semestre N", sin año) y columna "Semestre".

**Ruta (`Ruta.jsx`, `Grafo.jsx`):**
- Grafo: las líneas de las ofertas que el estudiante no ha aprobado van en gris (`.arista.pendiente`); las aprobadas tienen borde izquierdo azul (`.nodo-oferta.aprobada`). Pesos y tooltips en porcentaje.
- Ranking "Lo que más te acerca": siempre las 5 más fuertes (`MAX_OFERTAS`). La frase explicativa va en un panel fijo **encima** de las tarjetas (no salta al elegir otra). La evidencia O*NET va plegada en `<details>` ("Fuente: O*NET 31.0 · ajustado en revisión").
- Debajo, grupos plegables: "Otras materias del plan", "Otras electivas que puedes hacer" y "Cursos y certificaciones (ejemplo)"; un clic muestra ese camino.
- Marcas por oferta: "✓ Ya la aprobaste", "Por aprobar" y "No cursada". "Ver en la ruta" desde una materia transversal la muestra aunque el interruptor esté apagado.

**Tablero (`Tablero.jsx`), simplificado al máximo:**
- Banda de privacidad (Ley 1581) y 3 cifras: eventos de interés (simulados + en vivo), rol más explorado y encuestas respondidas.
- Sección "Interés de los estudiantes" (simulado): Roles más explorados, Demanda vs. cobertura, Ofertas con más interés (top 5, con su fuente si no es oficial) y el mapa de calor "Qué rol explora cada semestre" (% del semestre).
- **Se quitaron las tarjetas "Hallazgos del plan"** y los campos `baja`, `tarde` y `pesoFuerte` del back. Los hallazgos quedan para decirlos de palabra.
- **Demanda vs. cobertura:** barra = Σ (participación del rol en las exploraciones × peso con que el rol pide la competencia), relativa a la mayor. Número = materias obligatorias oficiales que la desarrollan con peso ≥ 0.6. "baja" = una o ninguna; no depende de la barra. Al pasar el mouse (o enfocar la fila) se ven esas materias (`ensenan`, calculado en el back).
- **Interactividad (solo CSS más un estado `rolActivo`):** las tarjetas suben al pasar el mouse; en barras, ranking y mapa de calor se resalta lo señalado y se atenúa el resto. Señalar un rol lo resalta en las barras y en el mapa, y en Demanda vs. cobertura solo quedan nítidas las competencias que ese rol pide. Tooltips con el valor exacto. Con "reducir movimiento" se quitan las animaciones.

**Presentación como desarrollo real:** la interfaz ya no dice "simulado", "ejemplo", "demostración" ni "propuesto". Solo cita O*NET y "ajustado en revisión". El campo `fuente` sigue en los datos y en el back, y el origen real de cada dato se explica en esta documentación y en la sustentación.

**Pruebas:** un script de Playwright fuera del repo (63 comprobaciones) contra un back en memoria en el puerto 3001 y Vite en el 5174; se corre con el back limpio, porque una encuesta guardada cambia el pasaporte. No se detienen los servidores de Santiago (3000 y 5173).

---

## 9. Reglas de las otras dos vistas

### Pasaporte de competencias

Nivel de dominio por competencia para un estudiante simulado. Fórmula:

`nivel = Σ(peso × créditos × nota/5) ÷ Σ(peso × créditos de toda la oferta del plan que desarrolla la competencia)`

Dividir por el total posible hace que el nivel refleje a la vez avance y desempeño. Una versión anterior dividía solo por lo cursado y daba "Avanzado" a quien tuviera una sola materia con buena nota, así que no se usa. Solo cuentan las materias del plan y las electivas (las ofertas complementarias no tienen créditos).

**Escala de notas:** de 0 a 5, y una materia se aprueba con 3.0 o más. Solo las materias aprobadas suman al numerador. Una reprobada no suma, pero su peso sigue en el denominador (el total posible), así que el nivel baja hasta que se apruebe. Los estudiantes simulados (tarea 3) deben incluir algunas notas reprobadas para probar esta regla.

**Enfoque de solo logros (13 de diciembre, a pedido de Santiago):** la interfaz no muestra materias perdidas ni "por recuperar", porque así no funciona la universidad. El pasaporte es un perfil: tarjeta con avatar y chips (semestre, cohorte, rol objetivo), pestañas "Competencias" (6 fortalezas, electivas aprobadas y la lista completa; las que están en 0 % van en una línea "Aún sin iniciar") y "Materias aprobadas" (ordenadas por nota, con las 3 mejores marcadas), el resumen para la hoja de vida y, al lado, el promedio acumulado y las estadísticas. Cada competencia se despliega con "Para fortalecerla": materias y electivas que la desarrollan y que aún no se han cursado.

**Afinidad con el rol:** `Σ(peso competencia → rol × nivel) ÷ Σ peso`, sobre las competencias que pide el rol objetivo. Es un indicador de orientación, no una predicción.

Umbrales (decididos el 13 de diciembre): Básico 25 %, Intermedio 50 %, Competente 80 % (nota 4.0) y Avanzado 90 % (nota 4.5). Ver la tabla de decisiones. Una nota no equivale a dominio, y eso se dice en la interfaz.

Incluye: comparación con la cohorte (solo con un mínimo de estudiantes por grupo, para no identificar a nadie) y un resumen de perfil listo para hoja de vida o LinkedIn (puede ser por plantilla, sin IA).

### Tablero institucional

Indicadores calculados a partir de `eventos.json`:

1. Interés por rol.
2. Brecha entre interés y oferta: competencias que piden los roles con más interés y que casi ninguna oferta cubre.
3. Ofertas con más conexión.
4. Evolución del interés por semestre.

Hallazgos que ya se ven con el pensum: Innovación y emprendimiento descansa en una sola materia, Redes en una sola (más certificaciones de ejemplo), y la ruta de datos aparece tarde (Estadística en los niveles 6 y 7, IA en el 8 y Analítica de Datos en el 9).

**Privacidad:** agregación y anonimización desde el diseño, con referencia a la Ley 1581 de 2012 de protección de datos personales. Interés declarado no es comportamiento ni aptitud, y la interfaz debe nombrarlo así.

---

## 10. Trabajo futuro (no implementar en el MVP)

**Ya adelantado:** los pesos competencia → rol salen de O*NET 31.0 (ver la sección 4). Lo que sigue pendiente es el resto del pipeline.

**Pipeline con fuentes oficiales externas.** Cadena propuesta: **materia → habilidad ESCO (por embeddings) → rol (relaciones oficiales de ESCO)**. Solo el primer salto usa embeddings, y el segundo viene dado por ESCO, así que cada recomendación se explica paso a paso. Serviría para ampliar los roles y validar el mapeo manual, y para medir como brecha curricular los roles externos que el pensum casi no cubre.

Fuentes verificadas: ESCO (descarga en CSV, paquete en español, ocupaciones mapeadas a ISCO-08), O*NET (licencia Creative Commons, en inglés), CIUO-08 A.C. del DANE (adaptación colombiana de ISCO-08) y el Observatorio Laboral para la Educación (empleabilidad por programa, sin habilidades). Advertencias: las materias solo tienen nombre, así que conviene una línea de descripción por materia; lo oficial son las taxonomías, no el emparejamiento por similitud.

**Asistente conversacional acotado.** El modelo solo traduce la frase del estudiante a una consulta estructurada (intereses, exclusiones, rol objetivo) sobre el grafo, que sigue siendo la fuente de verdad. Necesita plan B si falla la conexión durante la sustentación.

---

## 11. Plan de trabajo hasta el lunes

Cada tarea se hace con la regla de la sección 1: plan corto, confirmación, paso pequeño y explicación.

| # | Tarea | Criterio de terminado |
|---|---|---|
| 0 | Rearmar el proyecto desde cero | Hecho: front en `front/`, git, columnas, explicación y transversales |
| 1 | Santiago valida el mapeo y comparte las electivas que conoce | Electivas agregadas, escala de notas confirmada y pesos competencia → rol con O*NET. Tablas `validacion-materias.md` y `validacion-roles.md` revisadas (13 de diciembre) |
| 2 | Filtro por tipo de oferta en el grafo | Hecho: casillas para materias, electivas, certificaciones y formación transversal |
| 3 | Script de estudiantes y eventos simulados | Hecho: `herramientas/simular.mjs`, reproducible con semilla |
| 4 | Navegación con tres pestañas (grafo, pasaporte, tablero) | Hecho |
| 5 | Pasaporte de competencias | Hecho: niveles, bloque transversal, comparación con el semestre y resumen de perfil. Faltan los umbrales confirmados por Santiago |
| 6 | Tablero institucional con datos locales | Hecho: los 4 indicadores, sin transversales de identidad y con los datos marcados como simulados. El mapa estilo Obsidian quedó fuera |
| 6b | Rediseño UX/UI (diseño en Claude Design: https://claude.ai/artifact/JgvB11vtEF4r8kouVYy35U) | Hecho. Franja y banda en azul petróleo, como la web institucional, con tarjetas que flotan sobre la banda. La Ruta tiene pantalla de entrada (buscador con `datalist` y botones de rol), muestra 5 ofertas con "Ver todas", las opciones avanzadas plegadas y el panel "Por qué este camino" con el camino elegido (clic en una línea o en otros caminos). Los nodos son botones accesibles con teclado. En el Pasaporte, cada competencia se despliega con "Cómo subirla" y "Ver en la ruta"; la selección de la ruta vive en `App`. El Tablero tiene 4 cifras y separa los hallazgos oficiales del interés simulado. En celular todo se apila y el grafo se desplaza en horizontal: la vista de tarjetas del diseño queda pendiente |
| 7 | Backend y dos repos | Hecho (13 de diciembre): API sin dependencias con eventos en SQLite, pasaporte y tablero calculados en el back, front solo interfaz. Despliegue en AWS pendiente |
| 8 | Congelar el código | Solo correcciones de errores desde aquí |
| 9 | Sustentación | Diagrama de arquitectura, decisiones, límites y ensayo |

**Línea de corte:** si solo se llega al grafo, ya hay un demo. No se debe sacrificar la sustentación ni el sueño de la noche del domingo, porque la entrega es presencial y hay que defender las decisiones. El asistente conversacional y el pipeline con ESCO solo se reconsideran si el domingo hay ventaja clara.

---

## 12. Supuestos y riesgos

- **Los datos curados son el cuello de botella**, más que el código. Todo lo marcado como propuesto está por validar.
- **Arquitectura de Sistemas** puede ser de software o de hardware. Se mapeó 0.6 a software y 0.4 a hardware.
- **Informática Jurídica** se asoció a calidad y normativa con 0.6.
- **Las prácticas profesionales** no tienen competencias asignadas, porque dependen de dónde las haga cada estudiante.
- **Los pesos son heurísticos.** Hay que decirlo en la sustentación.
- **Datos simulados:** estudiantes, notas y eventos. Hay que marcarlos así en la interfaz y decirlo al inicio de la sustentación.
- **Sin persistencia compartida, sin autenticación, todo visible en el navegador.** Es adrede para el MVP. En producción las notas irían detrás de una API.

---

## 13. Puntos para la sustentación

- Qué problema se interpretó y por qué ese alcance.
- Por qué un grafo con pesos y no una caja negra: explicabilidad y trazabilidad.
- De dónde sale cada dato: pensum y perfil ocupacional oficiales, competencias derivadas del perfil de egreso, y qué relaciones y pesos son propuestas validadas.
- Qué es real y qué es simulado o de ejemplo, dicho de entrada.
- Por qué no hay un modelo de deep learning entrenado, y cómo queda el sistema listo para aprender con datos reales.
- El diseño del pipeline con ESCO como trabajo futuro, con sus fuentes oficiales ya identificadas.
- Privacidad y anonimización.
- Hallazgos de analítica a partir del pensum.
- Cómo se validan los pesos: O*NET propone (con evidencia), el programa valida. Ejemplo: el arquitecto de software, que O*NET no tiene, se arma con dos ocupaciones.
- Límites y trabajo futuro, y los retos encontrados.

---

## 14. Referencias

Se revisaron resúmenes y fragmentos, no los textos completos. Conviene leerlas antes de citarlas.

**Recomendadores de cursos alineados con carrera**

- arXiv 2511.09819, brechas de habilidades e intereses profesionales: https://arxiv.org/abs/2511.09819
- arXiv 2404.10876, Course Recommender Systems Need to Consider the Job Market: https://arxiv.org/abs/2404.10876
- JobIQ (SciTePress, 2023): https://www.scitepress.org/Documents/2023/117540
- Personalised Course Recommender (AAAI Spring Symposium): https://ojs.aaai.org/index.php/AAAI-SS/article/view/31185
- iModuleBuddy (CEUR-WS Vol-3996, paper 4): https://ceur-ws.org/Vol-3996/paper-4.pdf
- Next Level (Shahab, SJSU): https://scholarworks.sjsu.edu/etd_projects/684
- Coursera, "From catalog to compass": https://blog.coursera.org/from-catalog-to-compass

**Fuentes oficiales de ocupaciones y habilidades**

- ESCO: https://esco.ec.europa.eu/en/use-esco
- Estructura de los archivos de ESCO: https://esco.ec.europa.eu/en/structure-esco-downloadable-datasets
- O*NET 31.0 (CC BY 4.0), usado para los pesos competencia → rol: https://www.onetcenter.org/database.html
- CIUO-08 A.C. (DANE): https://www.dane.gov.co/files/sen/nomenclatura/ciuo/CIUO_08_AC_2015_07_21.pdf
- Observatorio Laboral para la Educación: https://ole.mineducacion.gov.co/portal/

---

## 15. Registro de cambios

| Versión | Qué cambió |
|---|---|
| v1 | Documento inicial con reto, evolución de la conversación, alcance, riesgos y cronograma. |
| v2 | Pensum real, archivos de datos, roles ampliados, investigación de fuentes externas y fórmula corregida del pasaporte. |
| v3 | Reescrito para Claude Code: reglas de trabajo, estado del código, esquemas de datos, plan con criterios de terminado y trabajo futuro separado del MVP. Se quitó la cronología de la conversación. |
| v4 | Rediseño UX/UI (tarea 6b): estructura visual, flujo de entrada de la ruta, panel de camino, "Cómo subirla" y tablero en dos secciones. |
| v5 | Arquitecto de software con dos ocupaciones de O*NET y tabla `validacion-roles.md` para la revisión manual competencia → rol. |
| v6 | Revisión de Santiago aplicada: 8 correcciones con `fuente: "validado"` y rol Ingeniero de calidad retirado (9 roles). Simulación regenerada. |
| v7 | Umbrales del pasaporte decididos: nuevo nivel Competente (80 %, nota 4.0) y Avanzado desde 90 % (nota 4.5). |
| v8 | Pasaporte como perfil de logros: sin reprobadas, pestañas competencias / materias aprobadas, afinidad con el rol y "Para fortalecerla". |
| v9 | Orden flexible: "nivel sugerido" en la interfaz, simulación con desfase respecto al nivel y periodo real en las materias aprobadas. |
| v10 | Backend sin dependencias (node:http y node:sqlite), eventos en vivo, pasaporte y tablero calculados en el back, y separación en dos repos (front y back). |
| v11 | Cursos complementarios de ejemplo, `arquitectura.md` (diagramas Mermaid) y `sustentacion.md` (decisiones, retos, límites y preguntas). |
| v12 | Cuentas de demostración con permisos, encuesta, Mis caminos (gustos frente a desempeño) y salto de un rol a la Ruta. |
| v13 | Ranking personalizado en la Ruta en lugar del panel, y líneas del grafo en azul según su fuerza. |
| v14 | Ajustes de interfaz del 13 de diciembre (sección 8.1): Mis caminos como pestaña y "Tus caminos" en el aside del pasaporte, ranking estable con grupos plegables y marcas "Por aprobar" / "No cursada", tablero simplificado e interactivo, materias que enseñan cada competencia y sin tarjetas de hallazgos. |
