// API de Ruta académica. Sin dependencias: servidor HTTP y SQLite vienen con Node (22.5 o superior).
//   GET  /api/catalogo         datos públicos del plan: oferta, competencias, roles y relaciones
//   GET  /api/estudiantes      lista para el selector (id, alias y semestre; sin notas)
//   GET  /api/pasaporte/:id    registro de un estudiante y sus niveles calculados aquí
//   GET  /api/tablero          solo agregados
//   POST /api/eventos          registra un evento de la Ruta: { estudiante, tipo, objeto }
//
// Variables: PORT (3000), RUTA_DB (ruta.db; ':memory:' para pruebas), ORIGEN (origen del front para CORS)
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { pasaporte, tablero } from './calculos.mjs'

const PORT = Number(process.env.PORT ?? 3000)
const ORIGEN = process.env.ORIGEN ?? 'http://localhost:5173'
const leer = (f) => JSON.parse(readFileSync(new URL(`./datos/${f}`, import.meta.url), 'utf8'))

// Catálogo público (se envía tal cual) y estudiantes simulados (solo los ve el servidor)
const catalogo = {
  oferta: leer('oferta.json'), competencias: leer('competencias.json'),
  roles: leer('roles.json'), relaciones: leer('relaciones.json'),
}
const cat = { ...catalogo, OFERTA: Object.fromEntries(catalogo.oferta.map((o) => [o.id, o])) }
const estudiantes = leer('estudiantes.json')

// Eventos en SQLite: es lo único que cambia con el uso. Si la tabla está vacía se siembra con los simulados.
const db = new DatabaseSync(process.env.RUTA_DB ?? new URL('./ruta.db', import.meta.url).pathname)
db.exec(`CREATE TABLE IF NOT EXISTS eventos (
  id INTEGER PRIMARY KEY AUTOINCREMENT, estudiante TEXT NOT NULL, tipo TEXT NOT NULL,
  objeto TEXT NOT NULL, semestre INTEGER, fecha TEXT NOT NULL, fuente TEXT NOT NULL)`)
const insertar = db.prepare('INSERT INTO eventos (estudiante, tipo, objeto, semestre, fecha, fuente) VALUES (?, ?, ?, ?, ?, ?)')
if (db.prepare('SELECT COUNT(*) AS n FROM eventos').get().n === 0) {
  for (const e of leer('eventos.json')) insertar.run(e.estudiante, e.tipo, e.objeto, e.semestre, e.fecha, e.fuente)
}

// Qué objeto es válido para cada tipo de evento que puede enviar la Ruta
const VALIDOS = {
  explora_rol: new Set(catalogo.roles.map((r) => r.id)),
  selecciona_oferta: new Set(catalogo.oferta.map((o) => o.id)),
}

const responder = (res, estado, cuerpo) => {
  res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(cuerpo))
}

createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', ORIGEN)
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.writeHead(204).end()

  const { pathname } = new URL(req.url, 'http://localhost')
  const idPasaporte = pathname.match(/^\/api\/pasaporte\/([\w-]+)$/)?.[1]

  if (req.method === 'GET' && pathname === '/api/catalogo') return responder(res, 200, catalogo)
  if (req.method === 'GET' && pathname === '/api/estudiantes') {
    return responder(res, 200, estudiantes.map(({ id, alias, semestre }) => ({ id, alias, semestre })))
  }
  if (req.method === 'GET' && idPasaporte) {
    const est = estudiantes.find((e) => e.id === idPasaporte)
    return est ? responder(res, 200, pasaporte(est, estudiantes, cat)) : responder(res, 404, { error: 'Estudiante no encontrado' })
  }
  if (req.method === 'GET' && pathname === '/api/tablero') {
    return responder(res, 200, tablero(db.prepare('SELECT * FROM eventos').all(), cat))
  }
  if (req.method === 'POST' && pathname === '/api/eventos') {
    // Límite de confianza: el cuerpo viene del navegador, se valida todo antes de guardar
    let cuerpo = ''
    req.on('data', (parte) => {
      cuerpo += parte
      if (cuerpo.length > 1024) { responder(res, 413, { error: 'Cuerpo demasiado grande' }); req.destroy() }
    })
    req.on('end', () => {
      if (res.writableEnded) return
      let ev
      try { ev = JSON.parse(cuerpo) } catch { return responder(res, 400, { error: 'JSON inválido' }) }
      const valido = typeof ev?.estudiante === 'string' && ev.estudiante.length > 0 && ev.estudiante.length <= 36 &&
        VALIDOS[ev.tipo]?.has(ev.objeto)
      if (!valido) return responder(res, 400, { error: 'Evento inválido' })
      insertar.run(ev.estudiante, ev.tipo, ev.objeto, null, new Date().toISOString().slice(0, 10), 'registrado')
      responder(res, 201, { ok: true })
    })
    return
  }
  responder(res, 404, { error: 'Ruta no encontrada' })
}).listen(PORT, () => console.log(`API en http://localhost:${PORT} · base ${process.env.RUTA_DB ?? 'ruta.db'} · origen permitido ${ORIGEN}`))
