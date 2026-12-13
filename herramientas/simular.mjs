// Genera estudiantes y eventos SIMULADOS para el pasaporte y el tablero.
// Uso: node herramientas/simular.mjs
// Es reproducible: con la misma SEMILLA da exactamente los mismos datos.
import { readFileSync, writeFileSync } from 'node:fs'

const SEMILLA = 20261214
const PERIODO_ACTUAL = 2026 * 2 + 1 // 2026-2 (los periodos se cuentan como año × 2 + semestre - 1)
const datos = (f) => new URL(`../datos/${f}`, import.meta.url)
const leer = (f) => JSON.parse(readFileSync(datos(f), 'utf8'))
const oferta = leer('oferta.json'), roles = leer('roles.json'), relaciones = leer('relaciones.json')

// Aleatorio con semilla (mulberry32): cada llamada da un número entre 0 y 1, siempre la misma secuencia
let estado = SEMILLA
const azar = () => {
  estado = (estado + 0x6d2b79f5) | 0
  let t = Math.imul(estado ^ (estado >>> 15), 1 | estado)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const elegir = (lista) => lista[Math.floor(azar() * lista.length)]
const entre = (min, max) => min + Math.floor(azar() * (max - min + 1))
const periodo = (i) => `${Math.floor(i / 2)}-${(i % 2) + 1}`
const redondear = (n) => Math.round(n * 10) / 10

const materias = oferta.filter((o) => o.tipo === 'materia')
const electivas = oferta.filter((o) => o.tipo === 'electiva')
// Competencias que pide cada rol, y ofertas conectadas a un rol a través de ellas
const compsDeRol = (rol) => relaciones.competenciaRol.filter((r) => r.rol === rol).map((r) => r.competencia)
const ofertasDeRol = (rol) => [...new Set(relaciones.ofertaCompetencia.filter((r) => compsDeRol(rol).includes(r.competencia)).map((r) => r.oferta))]

const estudiantes = []
const eventos = []

for (let i = 0; i < 50; i++) {
  const semestre = Math.floor(i / 5) + 1 // 5 estudiantes por semestre, del 1 al 10 (el mínimo para comparar con el grupo)
  const cohorte = PERIODO_ACTUAL - (semestre - 1)
  const rolObjetivo = elegir(roles).id // uniforme: no se planta ningún hallazgo
  const comps = compsDeRol(rolObjetivo)
  const habilidad = 3.6 + (azar() + azar() + azar() - 1.5) * 0.8 // cercana a 3.6, entre 3.0 y 4.2

  // Nota: habilidad + 0.3 si la materia aporta al rol objetivo + ruido de ±0.8, entre 1.0 y 5.0
  const nota = (id) => {
    const aporta = relaciones.ofertaCompetencia.some((r) => r.oferta === id && comps.includes(r.competencia))
    return redondear(Math.min(5, Math.max(1, habilidad + (aporta ? 0.3 : 0) + (azar() * 1.6 - 0.8))))
  }

  // El nivel del plan es una sugerencia: cada estudiante ve cada materia en su nivel, la aplaza
  // (hasta 3 semestres), rara vez la deja para mucho después (4 a 8) o la adelanta uno.
  // Se cuenta como cursada si ese nivel ya pasó.
  // ponytail: sin prerrequisitos (oferta.json no los trae); si se consiguen, respetarlos aquí
  const cursadas = materias
    .map((m) => ({ m, nivelReal: Math.max(1, m.semestre + elegir([-1, 0, 0, 0, 1, 1, 2, 3, entre(4, 8)])) }))
    .filter(({ nivelReal }) => nivelReal < semestre)
    .map(({ m, nivelReal }) => ({ oferta: m.id, nota: nota(m.id), periodo: periodo(cohorte + nivelReal - 1) }))

  // Electivas: el plan tiene 6 cupos repartidos en la carrera; se eligen sin repetir
  const disponibles = [...electivas]
  for (let k = 0; k < Math.floor(((semestre - 1) * 6) / 10); k++) {
    const e = disponibles.splice(Math.floor(azar() * disponibles.length), 1)[0]
    cursadas.push({ oferta: e.id, nota: nota(e.id), periodo: periodo(entre(cohorte, PERIODO_ACTUAL - 1)) })
  }

  const id = `est${String(i + 1).padStart(2, '0')}`
  estudiantes.push({ id, alias: `Estudiante ${String(i + 1).padStart(2, '0')}`, semestre, cohorte: periodo(cohorte), rolObjetivo, cursadas, fuente: 'simulado' })

  // Eventos del periodo actual (agosto a noviembre de 2026): solo el id anónimo del estudiante
  for (let k = entre(5, 15); k > 0; k--) {
    const tipo = elegir(['explora_rol', 'explora_rol', 'marca_interes', 'selecciona_oferta'])
    const objeto = tipo === 'explora_rol'
      ? (azar() < 0.7 ? rolObjetivo : elegir(roles).id)
      : elegir(ofertasDeRol(rolObjetivo))
    const fecha = new Date(Date.UTC(2026, 7, 1) + entre(0, 121) * 86400000).toISOString().slice(0, 10)
    eventos.push({ estudiante: id, tipo, objeto, semestre, fecha, fuente: 'simulado' })
  }
}

// Ids de eventos en orden de fecha, para que el archivo sea estable y fácil de leer
eventos.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.estudiante.localeCompare(b.estudiante))
const eventosConId = eventos.map((e, i) => ({ id: `ev${String(i + 1).padStart(3, '0')}`, ...e }))

writeFileSync(datos('estudiantes.json'), JSON.stringify(estudiantes, null, 2) + '\n')
writeFileSync(datos('eventos.json'), JSON.stringify(eventosConId, null, 2) + '\n')

// Resumen
const notas = estudiantes.flatMap((e) => e.cursadas.map((c) => c.nota))
const contar = (lista) => lista.reduce((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {})
console.log(`Estudiantes: ${estudiantes.length} · materias cursadas: ${notas.length} · reprobadas (< 3.0): ${notas.filter((n) => n < 3).length} (${((notas.filter((n) => n < 3).length / notas.length) * 100).toFixed(1)} %)`)
console.log(`Nota promedio: ${(notas.reduce((s, n) => s + n, 0) / notas.length).toFixed(2)} · mínima ${Math.min(...notas)} · máxima ${Math.max(...notas)}`)
console.log('Eventos por tipo:', contar(eventosConId.map((e) => e.tipo)))
console.log('Roles explorados:', contar(eventosConId.filter((e) => e.tipo === 'explora_rol').map((e) => e.objeto)))
