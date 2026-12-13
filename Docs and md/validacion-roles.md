# Validación de competencia → rol

Revisa qué tanto pide cada rol cada competencia. En **¿OK?** escribe *sí* o *no*; si es *no*, pon el peso corregido o un comentario. Agrega filas si falta una competencia que el rol sí pide, o marca *quitar* si sobra.

**Escala del peso:** 1.0 = el rol se centra en esa competencia · 0.6 = la usa con frecuencia · 0.3 = la usa de forma ocasional. Solo se muestran conexiones con peso de 0.3 o más.

**Fuente:** *O*NET* = importancia de O*NET 31.0 (1 a 5) ÷ 5, solo cuando es de 3 o más · *propuesto* = sin equivalente en O*NET (bases de datos, analítica e IA, innovación, inglés y ética), por validar. Tus correcciones quedarán como *validado*.

**Para revisar con cuidado:**
- **Arquitecto de software:** O*NET no tiene esta ocupación. Se combinan *Computer Systems Engineers/Architects* (15-1299.08, arquitecto de sistemas, fuerte en redes) y *Software Developers* (15-1252.00). Con la mezcla, Calidad, Gestión de TI e Investigación quedan por debajo de 3 y salen; ¿alguna debería volver?
- **Auditor de sistemas de información:** aproximado con *Information Security Analysts* (15-1212.00); O*NET no tiene auditor de TI.
- **Estadística** usa el elemento *Mathematics* de O*NET, que es matemática general, no solo estadística.

Generada desde `front/src/data/relaciones.json` (51 conexiones).

## Desarrollador de software

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Programación y algoritmia | 0.8 | O*NET | 15-1252.00 · Programming 4.00 | ok | |
| Ingeniería y arquitectura de software | 0.7 | O*NET | 15-1252.00 · Technology Design 3.38 · Systems Analysis 3.50 | ok | |
| Estadística | 0.6 | O*NET | 15-1252.00 · Mathematics 2.75 · Mathematics 3.57 | ok | |
| Bases de datos | 0.5 | propuesto | — | ok | |
| Inglés | 0.4 | propuesto | — | ok | |

## Analista de datos

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Analítica de datos e inteligencia artificial | 0.8 | propuesto | — | ok | |
| Bases de datos | 0.8 | propuesto | — | ok | |
| Estadística | 0.7 | O*NET | 15-2051.01 · Mathematics 3.50 · Mathematics 3.82 | ok | |
| Inglés | 0.3 | propuesto | — | ok | |

## Arquitecto de software

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Programación y algoritmia | 0.8 | O*NET | 15-1299.08 · Programming 3.50 · 15-1252.00 · Programming 4.00 | ok | |
| Ingeniería y arquitectura de software | 0.7 | O*NET | 15-1299.08 · Technology Design 2.50 · Systems Analysis 3.88 · 15-1252.00 · Technology Design 3.38 · Systems Analysis 3.50 | no | considero que debe ser 0.9 |
| Redes y comunicaciones | 0.7 | O*NET | 15-1299.08 · Telecommunications 3.95 · 15-1252.00 · Telecommunications 2.62 | ok | |
| Estadística | 0.6 | O*NET | 15-1299.08 · Mathematics 3.00 · Mathematics 2.91 · 15-1252.00 · Mathematics 2.75 · Mathematics 3.57 | ok | |
| Bases de datos | 0.5 | propuesto | — | ok | |

## Líder de proyectos TI

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Gestión estratégica de TI | 0.8 | O*NET | 15-1299.09 · Management of Personnel Resources 3.88 · Administration and Management 4.00 | ok | |
| Estadística | 0.6 | O*NET | 15-1299.09 · Mathematics 2.88 · Mathematics 3.14 | ok | |
| Redes y comunicaciones | 0.6 | O*NET | 15-1299.09 · Telecommunications 3.19 | ok | |
| Innovación y emprendimiento | 0.5 | propuesto | — | ok | |
| Inglés | 0.4 | propuesto | — | ok | |
| Ética y formación humana | 0.3 | propuesto | — | ok | |

## Consultor en TI

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Ingeniería y arquitectura de software | 0.7 | O*NET | 15-1211.00 · Technology Design 2.88 · Systems Analysis 3.75 | ok | |
| Programación y algoritmia | 0.7 | O*NET | 15-1211.00 · Programming 3.25 | ok | |
| Calidad, auditoría y normativa | 0.6 | O*NET | 15-1211.00 · Quality Control Analysis 3.00 | ok | |
| Estadística | 0.6 | O*NET | 15-1211.00 · Mathematics 3.00 · Mathematics 3.25 | ok | |
| Gestión estratégica de TI | 0.6 | O*NET | 15-1211.00 · Management of Personnel Resources 2.88 · Administration and Management 3.20 | ok | |
| Inglés | 0.5 | propuesto | — | ok | |
| Innovación y emprendimiento | 0.5 | propuesto | — | ok | |
| Analítica de datos e inteligencia artificial | 0.3 | propuesto | — | ok | |

## Científico de datos (rol propuesto)

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Analítica de datos e inteligencia artificial | 1.0 | propuesto | — | ok | |
| Estadística | 0.9 | O*NET | 15-2051.00 · Mathematics 4.38 · Mathematics 4.52 | ok | |
| Programación y algoritmia | 0.8 | O*NET | 15-2051.00 · Programming 3.75 | ok | |
| Matemáticas y ciencias básicas | 0.7 | O*NET | 15-2051.00 · Mathematics 4.38 · Mathematics 4.52 · Physics 1.84 | ok | |
| Bases de datos | 0.4 | propuesto | — | ok | |
| Inglés | 0.4 | propuesto | — | ok | |

## Administrador de bases de datos (rol propuesto)

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Bases de datos | 1.0 | propuesto | — | ok | |
| Estadística | 0.7 | O*NET | 15-1242.00 · Mathematics 3.00 · Mathematics 3.55 | ok | |
| Programación y algoritmia | 0.7 | O*NET | 15-1242.00 · Programming 3.38 | ok | |
| Redes y comunicaciones | 0.7 | O*NET | 15-1242.00 · Telecommunications 3.54 | ok | |

## Ingeniero de infraestructura y redes (rol propuesto)

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Calidad, auditoría y normativa | 0.7 | O*NET | 15-1244.00 · Quality Control Analysis 3.38 | ok | |
| Ingeniería y arquitectura de software | 0.7 | O*NET | 15-1244.00 · Technology Design 2.75 · Systems Analysis 4.00 | ok | |
| Programación y algoritmia | 0.7 | O*NET | 15-1244.00 · Programming 3.50 | ok |  |
| Redes y comunicaciones | 0.7 | O*NET | 15-1244.00 · Telecommunications 3.57 | no | considero que debe ser un poco mas alto por ahí 0.8 |
| Gestión estratégica de TI | 0.6 | O*NET | 15-1244.00 · Management of Personnel Resources 2.88 · Administration and Management 3.17 | ok | |
| Sistemas operativos y hardware | 0.6 | O*NET | 15-1244.00 · Equipment Selection 2.88 · Installation 2.62 · Troubleshooting 4.00 |ok | |

## Ingeniero de calidad de software (rol propuesto) este rol no

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Calidad, auditoría y normativa | 0.7 | O*NET | 15-1253.00 · Quality Control Analysis 3.38 | | |
| Programación y algoritmia | 0.7 | O*NET | 15-1253.00 · Programming 3.62 | | |
| Estadística | 0.6 | O*NET | 15-1253.00 · Mathematics 2.75 · Mathematics 3.29 | | |

## Auditor de sistemas de información (rol propuesto) 

| Competencia | Peso | Fuente | Evidencia | ¿OK? | Corrección o comentario |
|---|---|---|---|---|---|
| Gestión estratégica de TI | 0.7 | O*NET | 15-1212.00 · Management of Personnel Resources 2.88 · Administration and Management 3.68 | ok | |
| Redes y comunicaciones | 0.7 | O*NET | 15-1212.00 · Telecommunications 3.64 | ok | |
| Calidad, auditoría y normativa | 0.6 | O*NET | 15-1212.00 · Quality Control Analysis 3.00 | ok | |
| Ética y formación humana | 0.4 | propuesto | — | ok | |

