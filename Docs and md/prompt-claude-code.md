# Prompt inicial para Claude Code

> **Histórico.** Este fue el prompt inicial (12 de diciembre). Hoy el contexto lo carga el `CLAUDE.md` de la raíz; algunas indicaciones de aquí ya no aplican (zip, diseño pastel, Recharts).

Pega esto como primer mensaje, con la terminal abierta en la carpeta `ruta-academica`.

Antes de empezar:

1. Descomprime `ruta-academica.zip` y entra a la carpeta.
2. Copia `contexto-reto-tecnico.md` a la raíz del proyecto con el nombre `CLAUDE.md` (así Claude Code lo carga solo).
3. Copia el PDF del reto a la raíz como `reto-tecnico.pdf`.
4. Si quieres, copia también el plegable del pensum como `pensum.pdf`.

---

```
Vas a ayudarme a construir un MVP para un reto técnico de selección de practicantes en la Unidad de Estrategia del Dato y Analítica de la Universidad Católica Luis Amigó. La entrega y la sustentación presencial son el lunes 14 de diciembre de 2026 a las 10:00 a. m., y hoy es sábado 12.

Lee en este orden:
1. reto-tecnico.pdf: el enunciado oficial del reto.
2. CLAUDE.md: todo el contexto del proyecto (decisiones, datos, estado del código, plan y reglas para trabajar conmigo).
3. El código y los datos de src/.

Resumen de lo que estamos haciendo: "Ruta académica", una app en React + Vite (JavaScript, sin backend, datos en JSON) para estudiantes de Ingeniería de Sistemas. Un grafo Oferta formativa ↔ Competencia ↔ Rol con conexiones ponderadas se recorre en dos sentidos ("Me interesa…" y "Quiero ser…"). Se completa con un pasaporte de competencias con estudiantes simulados y un tablero institucional con eventos simulados. Hay una primera iteración del grafo escrita pero que nunca se ha ejecutado.

Cómo quiero trabajar (están también en la sección 1 de CLAUDE.md):
- Antes de cada paso, propón un plan corto con qué entra y qué no, y espera mi confirmación.
- Pasos pequeños que pueda ver en el navegador.
- Explícame cada pieza de código nueva: tengo que defenderla en persona. Quiero entender el código a fondo, no solo recibirlo funcionando.
- JSX limpio, sin funciones auxiliares cuando se pueda.
- Diseño pastel y suave.
- Todo dato nuevo lleva el campo "fuente" (oficial, propuesto o ejemplo). No presentes nada inventado como oficial.
- No agregues dependencias sin preguntarme.
- No implementes nada que esté fuera del alcance del MVP (sección 6 de CLAUDE.md).

Tu primera tarea es la tarea 0 del plan: ejecutar el proyecto. Haz npm install y npm run dev, corrige cualquier error que aparezca y cuéntame qué cambiaste y por qué. No avances a la tarea 2 sin mi confirmación. Después, resume en pocas líneas lo que entendiste del reto y del estado del proyecto, y dime si algo del contexto te parece contradictorio o falta, para corregirlo antes de seguir.
```

---

Notas para ti:

- Cuando cambie algo importante (una decisión, un dato validado, una tarea terminada), pídele a Claude Code que actualice `CLAUDE.md`. Ese archivo es la memoria compartida del proyecto y también sirve de trazabilidad.
- Si cierras la sesión y la retomas, Claude Code vuelve a leer `CLAUDE.md`, y la tabla del plan (sección 11) te dice por dónde ibas.
- Lo único que quedó pendiente de tu lado antes de la tarea 2 es validar el mapeo y pasarle las electivas que conoces, y confirmar la escala de notas (0 a 5).
