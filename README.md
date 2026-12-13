# Ruta académica · back

API, datos, scripts y documentación de Ruta académica, el prototipo para Ingeniería de Sistemas de la Universidad Católica Luis Amigó (reto técnico de la Unidad de Estrategia del Dato y Analítica). La interfaz está en el repo `ruta-academica-front`.

**Sin dependencias:** usa el servidor HTTP y SQLite que trae Node (22.5 o superior). Al arrancar, Node avisa que SQLite es experimental; es esperado.

## Cómo ejecutarlo

```
npm start            # http://localhost:3000
```

| Variable | Por defecto | Para qué |
|---|---|---|
| `PORT` | `3000` | Puerto de la API |
| `RUTA_DB` | `ruta.db` | Archivo SQLite de eventos (`:memory:` para pruebas) |
| `ORIGEN` | `http://localhost:5173` | Origen del front permitido por CORS |

La primera vez, la base se siembra con los 480 eventos simulados. Para volver a ese estado, borra `ruta.db`.

## API

| Método y ruta | Devuelve |
|---|---|
| `POST /api/sesion` | Público. Cuenta de demostración `{ tipo: "estudiante", id }` o `{ tipo: "admin" }`; devuelve un token. 400 si la cuenta no existe |
| `POST /api/salir` | Invalida el token |
| `GET /api/catalogo` | Público. Datos del plan: oferta, competencias, roles y relaciones |
| `GET /api/estudiantes` | Público. Lista para la pantalla de entrada: `id`, `alias` y `semestre` (sin notas) |
| `GET /api/pasaporte` | **Estudiante.** Su propio registro (el id sale del token) y, por competencia, su nivel y el promedio de su semestre (`null` si el grupo tiene menos de 5) |
| `GET /api/tablero` | **Administrador.** Solo agregados: cifras, interés por rol, demanda frente a cobertura, ofertas con más interés, mapa de calor y hallazgos del plan |
| `POST /api/eventos` | **Estudiante.** Registra `{ tipo, objeto }` desde la Ruta con el id y el semestre de la sesión. `tipo` es `explora_rol` o `selecciona_oferta` y `objeto` debe existir en el catálogo; si no, 400. Cuerpo de más de 1 KB: 413 |
| `GET /api/encuesta` | **Estudiante.** Su encuesta `{ materias, roles, competencias }` o `null` |
| `PUT /api/encuesta` | **Estudiante.** Guarda o reemplaza su encuesta. Valida: materias solo de **sus** aprobadas, de 1 a 3 roles del catálogo (el primero es el favorito), competencias del catálogo, sin repetidos; si no, 400. El favorito pasa a ser su rol objetivo en el pasaporte, y el tablero cuenta cuántos eligieron cada rol |

Las rutas protegidas piden `Authorization: Bearer <token>`: sin sesión responden 401 y con una cuenta de otro tipo, 403.

**Privacidad:** el navegador nunca recibe las notas de otros estudiantes. Los niveles y promedios de grupo se calculan aquí (`calculos.mjs`), y el tablero solo recibe totales. **Cuentas de demostración:** no hay contraseñas; las sesiones se guardan en `ruta.db` (sobreviven a reiniciar el servidor; borrar `ruta.db` las cierra todas, junto con encuestas y eventos registrados); en producción, el inicio de sesión sería el institucional.

## Datos y su origen

Cada dato lleva un campo `fuente` (`oficial`, `propuesto`, `onet`, `validado`, `ejemplo` o `simulado`), y los eventos de la Ruta se guardan como `registrado`.

| Archivo (`datos/`) | Contenido | Origen |
|---|---|---|
| `programa.json` | Programa, cupos de electivas y componentes del perfil de egreso | Oficial |
| `oferta.json` | 47 materias, 8 electivas, 4 cursos complementarios y 6 certificaciones, con nivel sugerido | Materias y electivas oficiales; cursos y certificaciones de ejemplo |
| `competencias.json` | 14 competencias agrupadas por componente del perfil de egreso | Propuesto |
| `relaciones.json` · `ofertaCompetencia` | 91 relaciones materia → competencia (peso de 0.3 a 1.0) | Propuestas a partir del nombre y nivel de cada materia, revisadas por Santiago (3 pesos `validado`, 3 relaciones quitadas); las 7 de los cursos son de ejemplo |
| `relaciones.json` · `competenciaRol` | 48 relaciones competencia → rol | 29 de O*NET 31.0 (CC BY 4.0) con evidencia, 2 ajustadas en la revisión (`validado`) y 17 propuestas |
| `roles.json` | 9 roles | 5 del perfil ocupacional oficial y 4 propuestos |
| `estudiantes.json`, `eventos.json` | 50 estudiantes y 480 eventos | Simulados (Ley 1581 de 2012: no se usan datos personales) |

## Herramientas reproducibles

- `npm run simular`: regenera los estudiantes y eventos simulados. La semilla es fija.
- `npm run onet -- <carpeta-onet31> [--escribir]`: recalcula los pesos competencia → rol desde la base O*NET 31.0 ([descarga](https://www.onetcenter.org/database.html)). Sin `--escribir` solo muestra el diff.

## Estructura

```
servidor.mjs     API (node:http) y eventos en SQLite (node:sqlite)
calculos.mjs     nivel del pasaporte, promedio del grupo y agregados del tablero
datos/           JSON del catálogo y simulados
herramientas/    scripts de O*NET y simulación
Docs and md/     contexto, decisiones, tablas de validación, extracto de O*NET y el PDF del reto
```

## Documentación

- [`Docs and md/arquitectura.md`](Docs%20and%20md/arquitectura.md): diagrama, recorrido de un clic y qué es público o privado.
- [`Docs and md/sustentacion.md`](Docs%20and%20md/sustentacion.md): decisiones, retos, límites y preguntas probables.
- [`Docs and md/contexto-reto-tecnico.md`](Docs%20and%20md/contexto-reto-tecnico.md): decisiones, fórmulas y límites.
- [`Docs and md/validacion-materias.md`](Docs%20and%20md/validacion-materias.md) y [`Docs and md/validacion-roles.md`](Docs%20and%20md/validacion-roles.md): revisión manual de los pesos.

## Límites conocidos

- Los estudiantes y su uso son simulados: los números de interés son ilustrativos, no hallazgos.
- Cursos complementarios y certificaciones son de ejemplo (falta el catálogo oficial).
- Los pesos materia → competencia son heurísticos, revisados por un estudiante y no por el comité curricular.
- No se modelan prerrequisitos (no estaban disponibles).
- Sin autenticación. Despliegue (AWS) pendiente.
