// API de Ruta académica. Sin dependencias: servidor HTTP y SQLite vienen con Node (22.5 o superior).
//   POST /api/sesion           entrar con una cuenta de demostración: { tipo: 'estudiante', id } o { tipo: 'admin' }
//   POST /api/salir            cerrar la sesión
//   GET  /api/catalogo         público: oferta, competencias, roles y relaciones
//   GET  /api/estudiantes      público: lista para la pantalla de entrada (id, alias y semestre; sin notas)
//   GET  /api/pasaporte        estudiante: SU registro y sus niveles calculados aquí
//   GET  /api/tablero          administrador: solo agregados
//   POST /api/eventos          estudiante: registra un evento de la Ruta { tipo, objeto }
//
// Variables: PORT (3000), RUTA_DB (ruta.db; ':memory:' para pruebas), ORIGEN (origen del front para CORS)
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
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

// Sesiones de demostración: token → { tipo, id }. Viven en memoria: reiniciar el servidor cierra todas.
// ponytail: sin contraseñas (cuentas de demostración); en producción, inicio de sesión institucional
const sesiones = new Map()

// Qué objeto es válido para cada tipo de evento que puede enviar la Ruta
const VALIDOS = {
  explora_rol: new Set(catalogo.roles.map((r) => r.id)),
  selecciona_oferta: new Set(catalogo.oferta.map((o) => o.id)),
}

const responder = (res, estado, cuerpo) => {
  res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(cuerpo))
}

// Lee el cuerpo JSON de un POST o PUT. Es una función porque la usan varias rutas.
// Rechaza con el código HTTP: 413 si pasa de `maximo` bytes, 400 si no es JSON.
const leerJSON = (req, maximo) => new Promise((resolver, rechazar) => {
  let cuerpo = ''
  req.on('data', (parte) => {
    cuerpo += parte
    if (cuerpo.length > maximo) { req.removeAllListeners('data'); req.resume(); rechazar(413) }
  })
  req.on('end', () => { try { resolver(JSON.parse(cuerpo)) } catch { rechazar(400) } })
})

createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', ORIGEN)
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS')
  if (req.method === 'OPTIONS') return res.writeHead(204).end()

  const { pathname } = new URL(req.url, 'http://localhost')
  const ruta = `${req.method} ${pathname}`
  // Quién hace la petición, según el token de "Authorization: Bearer <token>"
  const token = req.headers.authorization?.replace(/^Bearer /, '')
  const quien = sesiones.get(token)
  const est = quien?.tipo === 'estudiante' ? estudiantes.find((e) => e.id === quien.id) : null
  // Permisos: 401 si no hay sesión, 403 si la cuenta no es del tipo que pide la ruta
  const exigir = (tipo) => {
    if (!quien) responder(res, 401, { error: 'Inicia sesión' })
    else if (quien.tipo !== tipo) responder(res, 403, { error: 'Esta cuenta no tiene acceso' })
    return quien?.tipo === tipo
  }

  try {
    if (ruta === 'GET /api/catalogo') return responder(res, 200, catalogo)
    if (ruta === 'GET /api/estudiantes') {
      return responder(res, 200, estudiantes.map(({ id, alias, semestre }) => ({ id, alias, semestre })))
    }
    if (ruta === 'POST /api/sesion') {
      const { tipo, id } = await leerJSON(req, 256)
      const valida = tipo === 'admin' || (tipo === 'estudiante' && estudiantes.some((e) => e.id === id))
      if (!valida) return responder(res, 400, { error: 'Cuenta inválida' })
      const nuevo = randomUUID()
      sesiones.set(nuevo, tipo === 'admin' ? { tipo } : { tipo, id })
      return responder(res, 201, { token: nuevo, tipo, id: tipo === 'admin' ? null : id })
    }
    if (ruta === 'POST /api/salir') { sesiones.delete(token); return responder(res, 200, { ok: true }) }

    if (ruta === 'GET /api/pasaporte') {
      if (!exigir('estudiante')) return
      return responder(res, 200, pasaporte(est, estudiantes, cat))
    }
    if (ruta === 'GET /api/tablero') {
      if (!exigir('admin')) return
      return responder(res, 200, tablero(db.prepare('SELECT * FROM eventos').all(), cat))
    }
    if (ruta === 'POST /api/eventos') {
      if (!exigir('estudiante')) return
      // Límite de confianza: el cuerpo viene del navegador, se valida antes de guardar
      const ev = await leerJSON(req, 1024)
      if (!VALIDOS[ev?.tipo]?.has(ev.objeto)) return responder(res, 400, { error: 'Evento inválido' })
      insertar.run(est.id, ev.tipo, ev.objeto, est.semestre, new Date().toISOString().slice(0, 10), 'registrado')
      return responder(res, 201, { ok: true })
    }
    responder(res, 404, { error: 'Ruta no encontrada' })
  } catch (codigo) {
    // leerJSON rechaza con 400 o 413; cualquier otro error es del servidor
    if (typeof codigo === 'number') return responder(res, codigo, { error: codigo === 413 ? 'Cuerpo demasiado grande' : 'JSON inválido' })
    console.error(codigo)
    responder(res, 500, { error: 'Error interno' })
  }
}).listen(PORT, () => console.log(`API en http://localhost:${PORT} · base ${process.env.RUTA_DB ?? 'ruta.db'} · origen permitido ${ORIGEN}`))
