# Arquitectura de Ruta académica

Dos repos: **front** (`ruta-academica-front`, solo interfaz) y **back** (`ruta-academica-back`, API, datos, scripts y documentación).

## Diagrama

```mermaid
flowchart LR
  subgraph Navegador["Navegador · ruta-academica-front (React 18 + Vite 5)"]
    UI["Ruta · Pasaporte · Tablero"]
    D["datos.js<br/>único acceso a la API"]
    UI --> D
  end

  subgraph Back["ruta-academica-back (Node 22, sin dependencias)"]
    API["servidor.mjs · node:http<br/>POST /api/sesion · token en SQLite<br/>GET /api/catalogo · /api/estudiantes (público)<br/>GET /api/pasaporte (estudiante)<br/>GET /api/tablero (admin)<br/>POST /api/eventos (estudiante)"]
    C["calculos.mjs<br/>nivel · pasaporte · tablero"]
    J[("datos/*.json<br/>catálogo + simulados")]
    DB[("ruta.db · node:sqlite<br/>eventos simulados + registrados<br/>encuestas · sesiones")]
    API --> C
    C --> J
    API <--> DB
  end

  subgraph Herramientas["herramientas/ (se corren a mano)"]
    O["onet.mjs<br/>O*NET 31.0 → pesos competencia → rol"]
    S["simular.mjs<br/>semilla fija → estudiantes y eventos"]
  end

  D -- "fetch JSON" --> API
  O --> J
  S --> J
```

## Recorrido de un clic (lo que se ve en la demostración)

```mermaid
sequenceDiagram
  participant E as Estudiante
  participant R as Ruta (front)
  participant A as API
  participant B as SQLite
  participant T as Tablero (front)
  E->>R: elige "Científico de datos"
  R->>A: POST /api/eventos { tipo: explora_rol, objeto } + token
  A->>A: valida token (estudiante), tipo, objeto y tamaño
  A->>B: INSERT evento (fuente: registrado)
  Note over T: el administrador abre el tablero
  T->>A: GET /api/tablero + token de admin
  A->>B: SELECT eventos
  A-->>T: solo agregados (cifras, interés, demanda, calor)
```

## Qué es público y qué es privado

| Dato | Dónde vive | Qué recibe el navegador |
|---|---|---|
| Catálogo: oferta, competencias, roles y relaciones | `datos/*.json` | Todo (es información pública del plan) |
| Estudiantes y sus notas (simulados) | `datos/estudiantes.json`, solo en el back | La lista sin notas y el registro del estudiante consultado. El promedio de su semestre llega ya calculado, y solo si el grupo tiene 5 o más estudiantes |
| Eventos de uso | SQLite (`ruta.db`, tabla `eventos`) | Solo totales a través de `/api/tablero` |
| Encuestas (materias que disfrutó, roles y competencias) | SQLite (`ruta.db`, tabla `encuestas`, una por estudiante) | El estudiante, la suya; el tablero, solo cuántos eligieron cada rol como favorito |

Por eso `nivel()` vive en el back (`calculos.mjs`): para comparar a un estudiante con su grupo hacen falta las notas de los demás, y esas no salen del servidor.

## Cuentas y permisos

Inicio de sesión de demostración: se elige "estudiante" (uno de los 50 simulados) o "administrador", sin contraseña. El servidor entrega un token y **es él quien hace cumplir los permisos**; esconder pestañas en el front es solo comodidad.

| Ruta | Estudiante | Administrador | Sin sesión |
|---|---|---|---|
| `/api/catalogo`, `/api/estudiantes` | Sí | Sí | Sí |
| `/api/pasaporte` | Solo el suyo | 403 | 401 |
| `/api/tablero` | 403 | Sí | 401 |
| `POST /api/eventos` | Sí, con su id y semestre | 403 | 401 |
| `/api/encuesta` (`GET` y `PUT`) | Solo la suya | 403 | 401 |

## Por qué así

- **Sin dependencias en el back:** Node 22 ya trae servidor HTTP y SQLite. Hay menos cosas que instalar, actualizar o que puedan romperse; el costo es que `node:sqlite` aún es experimental.
- **SQLite solo para los eventos:** es lo único que cambia con el uso. El catálogo y los simulados son archivos versionados, revisables en un diff.
- **`datos.js` como único punto de acceso en el front:** cambiar de JSON local a la API solo tocó ese archivo y la carga de las vistas.
- **CORS configurable (`ORIGEN`) y `VITE_API_URL`:** front y back pueden desplegarse por separado (AWS, pendiente).

## Herramientas

React 18 · Vite 5 · Node 22 (`node:http`, `node:sqlite`) · O*NET 31.0 (CC BY 4.0) · Playwright para las pruebas de interfaz (fuera de los repos).
