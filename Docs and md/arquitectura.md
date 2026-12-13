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
    API["servidor.mjs · node:http<br/>GET /api/catalogo<br/>GET /api/estudiantes<br/>GET /api/pasaporte/:id<br/>GET /api/tablero<br/>POST /api/eventos"]
    C["calculos.mjs<br/>nivel · pasaporte · tablero"]
    J[("datos/*.json<br/>catálogo + simulados")]
    DB[("ruta.db · node:sqlite<br/>eventos simulados + registrados")]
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
  R->>A: POST /api/eventos { tipo: explora_rol, objeto }
  A->>A: valida tipo, objeto, id y tamaño
  A->>B: INSERT evento (fuente: registrado)
  E->>T: abre el tablero
  T->>A: GET /api/tablero
  A->>B: SELECT eventos
  A-->>T: solo agregados (cifras, interés, demanda, calor)
```

## Qué es público y qué es privado

| Dato | Dónde vive | Qué recibe el navegador |
|---|---|---|
| Catálogo: oferta, competencias, roles y relaciones | `datos/*.json` | Todo (es información pública del plan) |
| Estudiantes y sus notas (simulados) | `datos/estudiantes.json`, solo en el back | La lista sin notas y el registro del estudiante consultado. El promedio de su semestre llega ya calculado, y solo si el grupo tiene 5 o más estudiantes |
| Eventos de uso | SQLite (`ruta.db`) | Solo totales a través de `/api/tablero` |

Por eso `nivel()` vive en el back (`calculos.mjs`): para comparar a un estudiante con su grupo hacen falta las notas de los demás, y esas no salen del servidor.

## Por qué así

- **Sin dependencias en el back:** Node 22 ya trae servidor HTTP y SQLite. Hay menos cosas que instalar, actualizar o que puedan romperse; el costo es que `node:sqlite` aún es experimental.
- **SQLite solo para los eventos:** es lo único que cambia con el uso. El catálogo y los simulados son archivos versionados, revisables en un diff.
- **`datos.js` como único punto de acceso en el front:** cambiar de JSON local a la API solo tocó ese archivo y la carga de las vistas.
- **CORS configurable (`ORIGEN`) y `VITE_API_URL`:** front y back pueden desplegarse por separado (AWS, pendiente).

## Herramientas

React 18 · Vite 5 · Node 22 (`node:http`, `node:sqlite`) · O*NET 31.0 (CC BY 4.0) · Playwright para las pruebas de interfaz (fuera de los repos).
