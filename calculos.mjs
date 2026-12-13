// Cálculos que necesitan datos privados (notas de estudiantes, eventos). Viven solo en el back:
// el navegador recibe el resultado, nunca los datos individuales de otros estudiantes.

export const NOTA_MINIMA = 3.0 // una materia se aprueba con 3.0 o más (escala de 0 a 5)
export const MIN_GRUPO = 5 // la comparación con el grupo solo se entrega con 5 o más estudiantes
const PESO_FUERTE = 0.6 // una oferta "cubre" una competencia si la desarrolla con 0.6 o más

// Nivel de un estudiante en una competencia, de 0 a 1 (fórmula sin cambios desde el front).
//   numerador:   Σ peso × créditos × nota/5, solo de lo aprobado
//   denominador: Σ peso × créditos de lo que el plan ofrece para esa competencia: todas las materias
//                obligatorias y las electivas que el estudiante eligió (el plan solo tiene 6 cupos de 8)
export function nivel(est, competencia, { relaciones, OFERTA }) {
  const cursada = (id) => est.cursadas.find((c) => c.oferta === id)
  const posibles = relaciones.ofertaCompetencia.filter((r) => r.competencia === competencia &&
    (OFERTA[r.oferta].tipo === 'materia' || (OFERTA[r.oferta].tipo === 'electiva' && cursada(r.oferta))))
  const total = posibles.reduce((s, r) => s + r.peso * OFERTA[r.oferta].creditos, 0)
  const logrado = posibles.reduce((s, r) => {
    const c = cursada(r.oferta)
    return c && c.nota >= NOTA_MINIMA ? s + r.peso * OFERTA[r.oferta].creditos * (c.nota / 5) : s
  }, 0)
  return total ? logrado / total : 0
}

// Pasaporte de un estudiante: su registro y, por competencia, su nivel y el promedio de su semestre.
// Si respondió la encuesta, su rol objetivo es el primero que declaró (si no, el simulado).
export function pasaporte(est, estudiantes, cat, encuesta = null) {
  const grupo = estudiantes.filter((e) => e.semestre === est.semestre)
  return {
    estudiante: encuesta ? { ...est, rolObjetivo: encuesta.roles[0], rolDeclarado: true } : est,
    tamanoGrupo: grupo.length,
    niveles: Object.fromEntries(cat.competencias.map((c) => [c.id, {
      propio: nivel(est, c.id, cat),
      grupo: grupo.length >= MIN_GRUPO ? grupo.reduce((s, e) => s + nivel(e, c.id, cat), 0) / grupo.length : null,
    }])),
  }
}

// Tablero institucional: solo agregados. La formación transversal de identidad queda fuera.
export function tablero(eventos, { oferta, competencias, roles, relaciones, OFERTA }, encuestas = []) {
  const ofertaUtil = oferta.filter((o) => o.transversal !== 'identidad')
  const compsUtiles = competencias.filter((c) => relaciones.ofertaCompetencia.some((r) => r.competencia === c.id && OFERTA[r.oferta].transversal !== 'identidad'))
  const exploraciones = eventos.filter((e) => e.tipo === 'explora_rol')

  // 1. Interés por rol: exploraciones y estudiantes distintos que exploraron cada rol
  const interes = roles.map((r) => ({
    rol: r,
    eventos: exploraciones.filter((e) => e.objeto === r.id).length,
    estudiantes: new Set(exploraciones.filter((e) => e.objeto === r.id).map((e) => e.estudiante)).size,
  })).sort((a, b) => b.eventos - a.eventos)

  // 2. Brecha: demanda de cada competencia = Σ (participación del rol en el interés × peso competencia → rol),
  //    frente a la cobertura: ofertas oficiales que la desarrollan con fuerza y el primer nivel en que aparece
  const brecha = compsUtiles.map((c) => {
    const fuertes = relaciones.ofertaCompetencia.filter((r) => r.competencia === c.id && r.peso >= PESO_FUERTE &&
      OFERTA[r.oferta].fuente === 'oficial' && OFERTA[r.oferta].transversal !== 'identidad')
    const niveles = fuertes.map((r) => OFERTA[r.oferta].semestre).filter(Boolean)
    return {
      c,
      demanda: relaciones.competenciaRol.filter((r) => r.competencia === c.id)
        .reduce((s, r) => s + (exploraciones.filter((e) => e.objeto === r.rol).length / (exploraciones.length || 1)) * r.peso, 0),
      materias: fuertes.filter((r) => OFERTA[r.oferta].tipo === 'materia').length,
      electivas: fuertes.filter((r) => OFERTA[r.oferta].tipo === 'electiva').length,
      primerNivel: niveles.length ? Math.min(...niveles) : null,
    }
  }).sort((a, b) => b.demanda - a.demanda)

  // 3. Ofertas con más interés: marcadas o seleccionadas, y a cuántos roles llevan en el grafo
  const ofertasTop = ofertaUtil.map((o) => ({
    o,
    eventos: eventos.filter((e) => e.tipo !== 'explora_rol' && e.objeto === o.id).length,
    roles: new Set(relaciones.competenciaRol.filter((cr) => relaciones.ofertaCompetencia.some((oc) => oc.oferta === o.id && oc.competencia === cr.competencia)).map((cr) => cr.rol)).size,
  })).sort((a, b) => b.eventos - a.eventos).slice(0, 10)

  // 4. Evolución por semestre: participación de cada rol en las exploraciones de cada semestre.
  //    Los eventos registrados en vivo traen el semestre del estudiante de la sesión, así que también cuentan.
  const semestres = [...new Set(exploraciones.map((e) => e.semestre).filter(Boolean))].sort((a, b) => a - b)
  const calor = Object.fromEntries(roles.map((r) => [r.id, Object.fromEntries(semestres.map((s) => {
    const delSemestre = exploraciones.filter((e) => e.semestre === s)
    return [s, delSemestre.filter((e) => e.objeto === r.id).length / (delSemestre.length || 1)]
  }))]))

  return {
    cifras: {
      estudiantes: new Set(eventos.map((e) => e.estudiante)).size,
      simulados: eventos.filter((e) => e.fuente === 'simulado').length,
      registrados: eventos.filter((e) => e.fuente === 'registrado').length,
      encuestas: encuestas.length,
    },
    // Interés declarado (real, no simulado): cuántas encuestas eligieron cada rol como favorito
    declarados: roles.map((r) => ({ rol: r, n: encuestas.filter((e) => e.roles[0] === r.id).length }))
      .filter((d) => d.n > 0).sort((a, b) => b.n - a.n),
    interes, brecha, ofertasTop, semestres, calor,
    pesoFuerte: PESO_FUERTE,
    // Hallazgos del plan (datos oficiales): competencias con una sola materia fuerte, y en qué nivel
    // sugiere el plan las materias obligatorias de analítica e IA
    baja: brecha.filter((f) => f.materias <= 1).map((f) => f.c.nombre),
    tarde: relaciones.ofertaCompetencia.filter((r) => r.competencia === 'analitica_ia' && r.peso >= PESO_FUERTE && OFERTA[r.oferta].tipo === 'materia')
      .map((r) => ({ nombre: OFERTA[r.oferta].nombre, nivel: OFERTA[r.oferta].semestre })),
  }
}
