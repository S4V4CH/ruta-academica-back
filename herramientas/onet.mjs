// Recalcula los pesos competencia → rol a partir de O*NET (importancia de 1 a 5).
//
// Uso:
//   node herramientas/onet.mjs <carpeta-onet>             muestra el diff, no escribe nada
//   node herramientas/onet.mjs <carpeta-onet> --escribir  actualiza relaciones.json y el extracto
//
// <carpeta-onet> debe tener essential_skills.csv, transferable_skills.csv y knowledge.csv
// de la base O*NET 31.0 (https://www.onetcenter.org/database.html, licencia CC BY 4.0).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const VERSION = 'O*NET 31.0'
const [carpeta, opcion] = process.argv.slice(2)
const RELACIONES = new URL('../datos/relaciones.json', import.meta.url)
const EXTRACTO = new URL('../datos/fuentes/onet-extracto.csv', import.meta.url)

// Rol del proyecto → ocupaciones O*NET. Si un rol no tiene una ocupación exacta, se combinan varias
// y se promedian sus importancias.
const OCUPACION = {
  desarrollador_software: ['15-1252.00'], // Software Developers
  analista_datos: ['15-2051.01'], // Business Intelligence Analysts
  // O*NET no tiene "arquitecto de software": 15-1299.08 es arquitecto de sistemas (incluye redes,
  // Telecommunications 3.95) y se combina con Software Developers para equilibrar el núcleo de software
  arquitecto_software: ['15-1299.08', '15-1252.00'], // Computer Systems Engineers/Architects + Software Developers
  lider_proyectos_ti: ['15-1299.09'], // Information Technology Project Managers
  consultor_ti: ['15-1211.00'], // Computer Systems Analysts
  cientifico_datos: ['15-2051.00'], // Data Scientists
  administrador_bd: ['15-1242.00'], // Database Administrators
  ingeniero_infraestructura: ['15-1244.00'], // Network and Computer Systems Administrators
  auditor_si: ['15-1212.00'], // Information Security Analysts (aproximación: O*NET no tiene auditor de TI)
}

// Competencia del proyecto → elementos O*NET cuya importancia se promedia.
// Sin O*NET (se quedan como propuestas): bases_datos e innovacion y analitica_ia no tienen un elemento
// específico; ingles es la lengua materna en O*NET; etica no tiene equivalente.
// Se descartaron por no distinguir entre ocupaciones de TI (altos en las 10):
// Computers and Electronics (4.2-4.9), Critical Thinking (3.8-4.3) y Complex Problem Solving (3.4-3.9).
// Law and Government se quitó de calidad porque es bajo en todas (1.6-2.7) y borraba la conexión con QA.
const ELEMENTOS = {
  programacion: ['Programming'],
  ing_software: ['Systems Analysis', 'Technology Design'],
  estadistica: ['Mathematics'], // aparece como skill y como knowledge: se promedian ambos
  ciencias_basicas: ['Mathematics', 'Physics'],
  redes: ['Telecommunications'],
  so_hardware: ['Troubleshooting', 'Installation', 'Equipment Selection'],
  gestion_ti: ['Administration and Management', 'Management of Personnel Resources'],
  calidad_auditoria: ['Quality Control Analysis'],
  investigacion: ['Science'],
}
const UMBRAL = 3.0 // O*NET considera "importante" una importancia de 3 o más

// Correcciones de la revisión manual (validacion-roles.md en la carpeta de entrega, 13 dic 2026): reemplazan el peso de O*NET
const VALIDADOS = {
  'ing_software → arquitecto_software': 0.9,
  'redes → ingeniero_infraestructura': 0.8,
}

// Separa una línea CSV respetando las comillas (los títulos pueden tener comas)
const campos = (linea) => [...linea.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')).slice(0, -1)

// Filas de importancia (IM) de nuestras ocupaciones, de las tres tablas
const codigos = new Set(Object.values(OCUPACION).flat())
const filas = ['essential_skills', 'transferable_skills', 'knowledge'].flatMap((tabla) =>
  readFileSync(`${carpeta}/${tabla}.csv`, 'utf8').trim().split('\n').slice(1).map(campos)
    .filter((c) => codigos.has(c[0]) && c[4] === 'IM')
    .map((c) => ({ tabla, codigo: c[0], ocupacion: c[1], elemento: c[3], importancia: Number(c[6]) }))
)

const clave = (r) => r.competencia + ' → ' + r.rol

// Para cada rol y competencia: importancia promedio de sus elementos (en todas sus ocupaciones) → peso = importancia / 5
const nuevas = Object.entries(OCUPACION).flatMap(([rol, codigosRol]) =>
  Object.entries(ELEMENTOS).map(([competencia, elementos]) => {
    const usadas = filas.filter((f) => codigosRol.includes(f.codigo) && elementos.includes(f.elemento))
    const importancia = usadas.reduce((s, f) => s + f.importancia, 0) / usadas.length
    return {
      competencia, rol, importancia,
      peso: Math.round((importancia / 5) * 10) / 10,
      fuente: 'onet',
      // por cada ocupación: su código y los elementos usados con su importancia
      evidencia: [VERSION, ...codigosRol.map((cod) => [cod, ...usadas.filter((f) => f.codigo === cod).map((f) => `${f.elemento} ${f.importancia.toFixed(2)}`)].join(' · '))].join(' · '),
    }
  })
).filter((r) => r.importancia >= UMBRAL)
  .map((r) => VALIDADOS[clave(r)] === undefined ? r : { ...r, peso: VALIDADOS[clave(r)], fuente: 'validado', evidencia: `${r.evidencia} · ajustado en revisión (antes ${r.peso.toFixed(1)})` })

// Las competencias sin O*NET conservan sus conexiones actuales, marcadas como propuestas
const relaciones = JSON.parse(readFileSync(RELACIONES, 'utf8'))
const actuales = relaciones.competenciaRol
const conservadas = actuales.filter((r) => !ELEMENTOS[r.competencia]).map(({ competencia, rol, peso }) => ({ competencia, rol, peso, fuente: 'propuesto' }))

// Diff contra las conexiones actuales
const antes = Object.fromEntries(actuales.map((r) => [clave(r), r.peso]))
const despues = Object.fromEntries(nuevas.map((r) => [clave(r), r]))
console.log(`\n${VERSION}: ${filas.length} filas de importancia leídas\n`)
console.log('Agregadas:'); nuevas.filter((r) => !(clave(r) in antes)).forEach((r) => console.log(`  + ${clave(r)}  ${r.peso}  (importancia ${r.importancia.toFixed(2)})`))
console.log('Quitadas (importancia < 3):'); actuales.filter((r) => ELEMENTOS[r.competencia] && !(clave(r) in despues)).forEach((r) => console.log(`  - ${clave(r)}  ${r.peso}`))
console.log('Cambian de peso:'); nuevas.filter((r) => clave(r) in antes && antes[clave(r)] !== r.peso).forEach((r) => console.log(`  ~ ${clave(r)}  ${antes[clave(r)]} → ${r.peso}`))
console.log('Competencias por rol:'); Object.keys(OCUPACION).forEach((rol) => console.log(`  ${rol}: ${[...nuevas, ...conservadas].filter((r) => r.rol === rol).length}`))
console.log(`\nTotal: ${actuales.length} conexiones antes → ${nuevas.length + conservadas.length} después (${nuevas.length} O*NET, ${conservadas.length} propuestas)`)

if (opcion === '--escribir') {
  // Se quita importancia (solo sirve para el diff) y se ordena para que el resultado sea estable
  relaciones.competenciaRol = [...nuevas.map(({ importancia, ...r }) => r), ...conservadas]
    .sort((a, b) => clave(a).localeCompare(clave(b)))
  writeFileSync(RELACIONES, JSON.stringify(relaciones, null, 2).replace(/"peso": 1(?=\D)/g, '"peso": 1.0') + '\n')
  mkdirSync(new URL('.', EXTRACTO), { recursive: true })
  writeFileSync(EXTRACTO,
    `# Extracto de ${VERSION} (https://www.onetcenter.org/database.html), licencia CC BY 4.0. Solo las filas de importancia (IM) usadas en el proyecto.\n` +
    'tabla,codigo,ocupacion,elemento,importancia\n' +
    filas.filter((f) => Object.values(ELEMENTOS).flat().includes(f.elemento))
      .map((f) => [f.tabla, f.codigo, `"${f.ocupacion}"`, f.elemento, f.importancia].join(',')).join('\n') + '\n')
  console.log('\nEscritos: datos/relaciones.json y datos/fuentes/onet-extracto.csv')
}
