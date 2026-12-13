# Material para la sustentación

Base para el guion: viñetas cortas para decir en voz alta. El detalle está en `contexto-reto-tecnico.md` y el diagrama en `arquitectura.md`.

## 1. Problema e idea

- **Problema:** el estudiante no ve cómo se conectan materias, electivas, cursos y certificaciones con las competencias y con los roles profesionales, ni qué ha ganado hasta ahora.
- **Idea:** un grafo de tres capas, **oferta → competencia → rol**, que se recorre en los dos sentidos ("¿a dónde me lleva esta materia?" y "¿qué necesito para este rol?"). Se completa con un pasaporte de logros para el estudiante y un tablero para la universidad.

## 2. Decisiones clave (y su porqué)

| Decisión | Por qué |
|---|---|
| Grafo de tres capas con pesos de 0.3 a 1.0 | La competencia es el puente que explica la recomendación: cada camino se puede justificar paso a paso |
| Pesos competencia → rol desde O*NET 31.0 | Una fuente externa y abierta (CC BY 4.0) en lugar de una opinión; cada peso guarda su evidencia (ocupación, elemento e importancia) |
| Campo `fuente` en cada dato | Nunca se presenta algo inventado como oficial: `oficial`, `propuesto`, `onet`, `validado`, `ejemplo`, `simulado` y `registrado` |
| Revisión manual de los pesos | Las relaciones materia → competencia salían solo del nombre de la materia; las revisé y corregí 8 (`validado`) y retiré un rol |
| Simulación con semilla, sin hallazgos plantados | Reproducible, y lo que muestre el tablero es ruido, no una conclusión fabricada |
| Pasaporte de **solo logros** | La universidad no funciona con "materias por recuperar"; el estudiante ve lo que ganó y en qué le fue mejor |
| Umbrales 25 / 50 / 80 / 90 % | Con todo cursado, nivel = nota ÷ 5: aprobar con 3.0 da Intermedio, con 4.0 Competente y con 4.5 Avanzado |
| Nivel = lo logrado ÷ lo que el plan ofrece | Mide avance y desempeño a la vez: tener una sola materia con 5.0 no da "Avanzado" |
| Orden flexible: "nivel sugerido" | Fuera de los prerrequisitos, cada estudiante arma su semestre |
| Cuentas de demostración con permisos en el servidor | El estudiante entra a su pasaporte; el administrador, al tablero. Sin contraseñas (es un prototipo), pero el servidor revisa el token: un estudiante no puede pedir el pasaporte de otro ni el tablero |
| Encuesta = interés **declarado** | El rol objetivo simulado se sorteó; con la encuesta lo elige el estudiante, y el tablero recibe interés real (solo conteos) |
| Afinidad por gustos y por desempeño, con la misma fórmula | `afinidad(rol) = Σ peso_rol(c) × valor(c) ÷ Σ peso_rol(c)`. Por desempeño, `valor` = tu nivel; por gustos, 1 si marcaste la competencia o, si no, lo que la desarrollan las materias que disfrutaste (tope 1). Una sola fórmula, fácil de explicar |
| Ranking personalizado en la Ruta | En vez de repetir el grafo en cajas, una lista de lo que más te acerca a un rol, con la frase que explica cada camino y qué ya aprobaste o te falta. Explicable y accionable |
| Backend sin dependencias, cálculos privados en el servidor | El navegador nunca recibe notas de otros estudiantes (Ley 1581 de 2012) |
| Dos repos (front y back) | Se despliegan por separado; el back es dueño de los datos |

## 3. Retos que encontré y cómo los resolví

1. **No había microcurrículos.** Los pesos materia → competencia se infirieron del nombre y el nivel. → Tablas de validación (`validacion-materias.md`, `validacion-roles.md`): las revisé fila por fila y las correcciones quedaron como `validado`.
2. **El arquitecto de software tenía Redes como su competencia más importante.** O*NET no tiene esa ocupación y la más cercana es un arquitecto de *sistemas*. → Se combinaron dos ocupaciones (15-1299.08 y 15-1252.00) y luego ajusté el peso en la revisión.
3. **Mostrar materias reprobadas no reflejaba la realidad.** → El pasaporte pasó a ser un perfil de logros, con mejores materias y fortalezas.
4. **Los semestres no son lineales.** → El nivel del plan pasó a ser "sugerido" en toda la interfaz, y la simulación aplaza o adelanta materias.
5. **Privacidad.** Al principio el navegador descargaba los 50 estudiantes con sus notas. → El backend calcula el pasaporte y el tablero, y el navegador solo recibe lo necesario.
6. **Git.** Subí un commit con un archivo que no debía quedar público. → `git commit --amend` y un push forzado con `--force-with-lease`.

## 4. Límites y trabajo futuro

- **Datos simulados:** los estudiantes y su uso son ilustrativos. El sistema queda listo para conectarse a la fuente académica real.
- **Pesos revisados por un estudiante, no por el comité curricular.** Con los microcurrículos oficiales se validarían.
- **Sin prerrequisitos** (no estaban disponibles).
- **Cursos complementarios y certificaciones de ejemplo:** el modelo los soporta y falta el catálogo oficial.
- **Sin autenticación:** en producción, el id del pasaporte vendría del inicio de sesión institucional.
- **`node:sqlite` es experimental** en Node 22.
- **Despliegue en AWS** pendiente.
- **Trabajo futuro:** un pipeline con ESCO (materia → habilidad por embeddings → rol oficial), más roles y datos reales de uso.

## 5. Preguntas probables

- **¿Por qué no usaste IA generativa?** Porque cada recomendación debe poder explicarse y verificarse. El resumen del perfil es una plantilla, y los pesos tienen evidencia. La IA tendría sentido en el futuro para el emparejamiento con ESCO, siempre con revisión humana.
- **¿Por qué el rol más explorado es Consultor en TI?** Es ruido de la simulación: el rol objetivo se reparte de forma uniforme a propósito, para no fabricar hallazgos. Con datos reales sería información.
- **¿Qué hallazgos son reales?** Los del plan, que vienen de datos oficiales (ya no tienen tarjeta propia en el tablero): Gestión de TI, Redes e Innovación dependen de una sola materia fuerte (se ve como "baja" en Demanda vs. cobertura, con la materia al pasar el mouse), y la analítica e IA se sugiere hasta los niveles 8 y 9.
- **¿Cómo se conectaría con datos reales?** Se reemplaza `datos/estudiantes.json` por una consulta al sistema académico, y el id del pasaporte sale del inicio de sesión. El front no cambia.
- **¿Qué pasa si un semestre tiene menos de 5 estudiantes?** No se muestra la comparación con el grupo, para no identificar a nadie.
- **¿Qué pasa si lo que me gusta no coincide con mi desempeño?** Mis caminos lo dice sin juzgar: "Te gusta X; por lo que has logrado, hoy estás más cerca de Y", y un clic abre la ruta de cualquiera de los dos para ver qué cursar.
- **¿Las cuentas son seguras?** Son de demostración: sin contraseña, pero los permisos sí se aplican en el servidor (401 sin sesión, 403 con la cuenta equivocada). En producción se usaría el inicio de sesión institucional.
- **¿Cómo se calcula la afinidad con el rol?** Es el promedio de tus niveles en las competencias que pide el rol, ponderado por el peso de cada una para ese rol.

## 6. Antes de entregar

Hacer públicos los repos:

```
gh repo edit S4V4CH/ruta-academica-back --visibility public --accept-visibility-change-consequences
gh repo edit S4V4CH/ruta-academica-front --visibility public --accept-visibility-change-consequences
```

Para la demostración, volver a los datos simulados: detener el back, borrar `ruta.db` y correr `npm start`. Esto también borra sesiones y encuestas: el navegador mostrará "Tu sesión terminó" y basta con entrar de nuevo.
