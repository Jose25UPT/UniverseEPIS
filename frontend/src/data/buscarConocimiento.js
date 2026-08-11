import { CONOCIMIENTO } from './conocimiento'

function normalizar(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function palabras(texto = '') {
  return normalizar(texto).split(' ').filter(Boolean)
}

export function buscarConocimiento(pregunta) {
  const qNorm = normalizar(pregunta)
  if (!qNorm) return null

  const qTokens = palabras(qNorm)
  let mejor = null
  let mejorPuntaje = 0

  CONOCIMIENTO.forEach(entrada => {
    let puntaje = 0
    const palabrasClave = entrada.keywords.map(normalizar).filter(Boolean)

    // 1 punto por cada palabra clave presente en la pregunta
    palabrasClave.forEach(kw => {
      if (qNorm.includes(kw)) puntaje += 1
    })

    // Bonus si la keyword es una frase exacta dentro de la pregunta
    palabrasClave.forEach(kw => {
      if (kw.includes(' ') && qNorm.includes(kw)) puntaje += 2
    })

    // Bonus por tema mencionado al inicio o palabras relevantes
    qTokens.forEach(t => {
      if (t.length >= 3 && palabrasClave.some(kw => kw.includes(t))) puntaje += 0.5
    })

    if (puntaje > mejorPuntaje) {
      mejorPuntaje = puntaje
      mejor = entrada
    }
  })

  // Umbral mínimo para evitar respuestas erróneas
  if (mejorPuntaje < 1.5) return null
  return mejor
}

export { normalizar }
