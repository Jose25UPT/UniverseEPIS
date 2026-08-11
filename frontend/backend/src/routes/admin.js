import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

const PASOS_TEMPLATE = {
  1: [
    { paso: 1, titulo: 'Inicio de Trámite', area_responsable: 'Estudiante' },
    { paso: 2, titulo: 'Recepción y Derivación', area_responsable: 'Decano de Facultad' },
    { paso: 3, titulo: 'Propuesta de Asesor', area_responsable: 'Director de Escuela' },
    { paso: 4, titulo: 'Autorización de Resolución', area_responsable: 'Decano de Facultad' },
    { paso: 5, titulo: 'Emisión de Resolución', area_responsable: 'Secretaría Académica' },
    { paso: 6, titulo: 'Notificación', area_responsable: 'Coord. Investigación' },
    { paso: 7, titulo: 'Asesoramiento del Plan', area_responsable: 'Estudiante + Asesor' },
    { paso: 8, titulo: 'Comunicación de Culminación', area_responsable: 'Coord. Investigación' },
    { paso: 9, titulo: 'Propuesta de Jurado Evaluador', area_responsable: 'Director de Escuela' },
    { paso: 10, titulo: 'Autorización de Jurado', area_responsable: 'Decano de Facultad' },
    { paso: 11, titulo: 'Notificación a Jurado', area_responsable: 'Coord. Investigación' },
    { paso: 12, titulo: 'Evaluación del Plan', area_responsable: 'Jurado Evaluador' },
    { paso: 13, titulo: 'Conformidad del Jurado', area_responsable: 'Jurado Evaluador' },
    { paso: 14, titulo: '1er Levantamiento de Observaciones', area_responsable: 'Estudiante' },
    { paso: 15, titulo: 'Revisión 1er Levantamiento', area_responsable: 'Jurado Evaluador' },
    { paso: 16, titulo: '2do Levantamiento de Observaciones', area_responsable: 'Estudiante' },
    { paso: 17, titulo: 'Revisión 2do Levantamiento', area_responsable: 'Jurado Evaluador' },
    { paso: 18, titulo: 'Informe de Conformidad', area_responsable: 'Jurado Evaluador' },
    { paso: 19, titulo: 'Resolución de Aprobación', area_responsable: 'Decano de Facultad' },
    { paso: 20, titulo: 'Notificación Final', area_responsable: 'Coord. Investigación' },
  ],
  2: [
    { paso: 1, titulo: 'Inicio de Trámite Fase II', area_responsable: 'Estudiante' },
    { paso: 2, titulo: 'Recepción y Derivación', area_responsable: 'Decano de Facultad' },
    { paso: 3, titulo: 'Notificación de Inicio', area_responsable: 'Coord. Investigación' },
    { paso: 4, titulo: 'Asesoramiento y Desarrollo', area_responsable: 'Estudiante + Asesor' },
    { paso: 5, titulo: 'Informe de Avance 25%', area_responsable: 'Estudiante + Asesor' },
    { paso: 6, titulo: 'Informe de Avance 50%', area_responsable: 'Estudiante + Asesor' },
    { paso: 7, titulo: 'Solicitud de Ampliación', area_responsable: 'Estudiante' },
    { paso: 8, titulo: 'Resolución de Ampliación', area_responsable: 'Decano de Facultad' },
    { paso: 9, titulo: 'Desarrollo Continuado', area_responsable: 'Estudiante + Asesor' },
    { paso: 10, titulo: 'Informe de Avance 75%', area_responsable: 'Estudiante + Asesor' },
    { paso: 11, titulo: 'Informe de Avance 100%', area_responsable: 'Estudiante + Asesor' },
    { paso: 12, titulo: 'Revisión Final del Asesor', area_responsable: 'Asesor' },
    { paso: 13, titulo: 'Informe de Culminación', area_responsable: 'Asesor' },
    { paso: 14, titulo: 'Conformidad de Asesoramiento', area_responsable: 'Coord. Investigación' },
  ],
  3: [
    { paso: 1, titulo: 'Inicio de Trámite Fase III', area_responsable: 'Estudiante' },
    { paso: 2, titulo: 'Recepción y Derivación', area_responsable: 'Decano de Facultad' },
    { paso: 3, titulo: 'Propuesta de Jurados Dictaminadores', area_responsable: 'Director de Escuela' },
    { paso: 4, titulo: 'Autorización de Resolución', area_responsable: 'Decano de Facultad' },
    { paso: 5, titulo: 'Emisión de Resolución', area_responsable: 'Secretaría Académica' },
    { paso: 6, titulo: 'Notificación', area_responsable: 'Coord. Investigación' },
    { paso: 7, titulo: 'Evaluación de la Tesis', area_responsable: 'Jurado Dictaminador' },
    { paso: 8, titulo: 'Conformidad del Jurado', area_responsable: 'Jurado Dictaminador' },
    { paso: 9, titulo: 'Notificación de Observaciones', area_responsable: 'Coord. Investigación' },
    { paso: 10, titulo: 'Emisión del Dictamen', area_responsable: 'Jurado Dictaminador' },
  ],
  4: [
    { paso: 1, titulo: 'Notificación para Sustentación', area_responsable: 'Facultad' },
    { paso: 2, titulo: 'Designación de Jurados Examinadores', area_responsable: 'Facultad' },
    { paso: 3, titulo: 'Asignación de Cargos', area_responsable: 'Jurado Examinador' },
    { paso: 4, titulo: 'Acto de Sustentación', area_responsable: 'Jurado Examinador' },
    { paso: 5, titulo: 'Aprobación de Sustentación', area_responsable: 'Jurado Examinador' },
    { paso: 6, titulo: 'Segunda Oportunidad', area_responsable: 'Estudiante' },
    { paso: 7, titulo: 'Elevación de Expediente', area_responsable: 'Decano / Director' },
    { paso: 8, titulo: 'Entrega de Diploma', area_responsable: 'Secretaría General' },
  ],
}

function parseCSV(csvText) {
  return csvText.trim().split('\n').map(line => {
    const cols = line.split(',').map(c => c.trim().replace(/^"(.*)"$/, '$1'))
    return { dni: cols[0], codigo: cols[1], nombres: cols[2], apellidos: cols[3], email: cols[4] }
  }).filter(s => s.dni && s.email)
}

router.get('/estudiantes', requireAuth, async (req, res) => {
  try {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, dni, codigo, nombres, apellidos, email, tipo, telefono, direccion')
      .order('nombres')

    const userIds = profiles?.map(p => p.id) || []
    if (userIds.length === 0) return res.json({ estudiantes: [] })

    const [fasesRes, pasosRes, obsRes] = await Promise.all([
      supabase.from('fases_progress').select('*').in('user_id', userIds).order('fase'),
      supabase.from('pasos_progress').select('user_id, fase, status').in('user_id', userIds),
      supabase.from('observaciones').select('*, profiles!observaciones_user_id_fkey(nombres, apellidos, codigo)').in('user_id', userIds).order('created_at', { ascending: false }),
    ])

    const fases = fasesRes.data || []
    const pasos = pasosRes.data || []
    const observaciones = obsRes.data || []

    const estudiantes = (profiles || []).map(p => {
      const fasesUser = fases.filter(f => f.user_id === p.id)
      const pasosUser = pasos.filter(s => s.user_id === p.id)
      const obsUser = observaciones.filter(o => o.user_id === p.id)

      const fasesMap = { 1: 'locked', 2: 'locked', 3: 'locked', 4: 'locked' }
      const progresoMap = { 1: 0, 2: 0, 3: 0, 4: 0 }
      fasesUser.forEach(f => { fasesMap[f.fase] = f.status; progresoMap[f.fase] = f.progress })

      const pasosMap = {}
      ;[1, 2, 3, 4].forEach(f => pasosMap[f] = { total: 0, completed: 0, observed: 0 })
      pasosUser.forEach(s => {
        if (!pasosMap[s.fase]) pasosMap[s.fase] = { total: 0, completed: 0, observed: 0 }
        pasosMap[s.fase].total++
        if (s.status === 'completed') pasosMap[s.fase].completed++
        if (s.status === 'observed') pasosMap[s.fase].observed++
      })

      const obsNoResueltas = obsUser.filter(o => !o.resuelta).length
      const ultimaObs = obsUser.length > 0 ? obsUser[0].texto : null

      return {
        ...p,
        fases: fasesMap,
        progreso: progresoMap,
        pasos: pasosMap,
        observaciones: obsNoResueltas,
        ultima_obs: ultimaObs,
        tieneObs: obsNoResueltas > 0,
      }
    })

    res.json({ estudiantes })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.put('/estudiantes/:userId/fase/:fase', requireAuth, async (req, res) => {
  try {
    const userId = req.params.userId
    const fase = parseInt(req.params.fase)
    const { status } = req.body

    if (!status || !['locked', 'available', 'in-progress', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Status inválido' })
    }

    const { data, error } = await supabase
      .from('fases_progress')
      .upsert({ user_id: userId, fase, status, progress: status === 'completed' ? 100 : 0 })
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })

    if (status === 'completed') {
      const template = PASOS_TEMPLATE[fase]
      if (template) {
        const existingPasos = await supabase
          .from('pasos_progress')
          .select('paso')
          .eq('user_id', userId)
          .eq('fase', fase)

        const existingPasosSet = new Set((existingPasos.data || []).map(p => p.paso))
        const newPasos = template
          .filter(p => !existingPasosSet.has(p.paso))
          .map(p => ({ user_id: userId, fase, paso: p.paso, titulo: p.titulo, area_responsable: p.area_responsable, status: 'completed', fecha_completado: new Date().toISOString() }))

        if (newPasos.length > 0) {
          await supabase.from('pasos_progress').insert(newPasos)
        }
      }

      if (fase < 4) {
        await supabase
          .from('fases_progress')
          .upsert({ user_id: userId, fase: fase + 1, status: 'available', progress: 0 })
      }
    }

    if (status === 'in-progress') {
      const template = PASOS_TEMPLATE[fase]
      if (template) {
        const existingPasos = await supabase
          .from('pasos_progress')
          .select('paso')
          .eq('user_id', userId)
          .eq('fase', fase)

        const existingPasosSet = new Set((existingPasos.data || []).map(p => p.paso))
        const newPasos = template
          .filter(p => !existingPasosSet.has(p.paso))
          .map(p => ({
            user_id: userId,
            fase,
            paso: p.paso,
            titulo: p.titulo,
            area_responsable: p.area_responsable,
            status: p.paso === 1 ? 'in-progress' : 'pending',
          }))

        if (newPasos.length > 0) {
          await supabase.from('pasos_progress').insert(newPasos)
        }
      }
    }

    res.json({ fase: data })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.get('/estudiantes/:userId/pasos', requireAuth, async (req, res) => {
  try {
    const userId = req.params.userId
    const fase = parseInt(req.query.fase)

    if (!fase || fase < 1 || fase > 4) {
      return res.status(400).json({ error: 'Fase inválida. Especifica ?fase=1-4' })
    }

    const { data, error } = await supabase
      .from('pasos_progress')
      .select('*')
      .eq('user_id', userId)
      .eq('fase', fase)
      .order('paso', { ascending: true })

    if (error) return res.status(400).json({ error: error.message })

    res.json({ pasos: data || [] })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.put('/estudiantes/:userId/paso', requireAuth, async (req, res) => {
  try {
    const userId = req.params.userId
    const { fase, paso, status } = req.body

    if (!fase || !paso || !status) {
      return res.status(400).json({ error: 'Fase, paso y status son requeridos' })
    }

    if (!['pending', 'in-progress', 'completed', 'observed'].includes(status)) {
      return res.status(400).json({ error: 'Status inválido' })
    }

    const updateData = { status }
    if (status === 'completed') {
      updateData.fecha_completado = new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('pasos_progress')
      .update(updateData)
      .eq('user_id', userId)
      .eq('fase', fase)
      .eq('paso', paso)
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })

    if (status === 'completed') {
      const nextPaso = paso + 1
      const existingNext = await supabase
        .from('pasos_progress')
        .select('id')
        .eq('user_id', userId)
        .eq('fase', fase)
        .eq('paso', nextPaso)
        .maybeSingle()

      if (existingNext.data) {
        await supabase
          .from('pasos_progress')
          .update({ status: 'in-progress' })
          .eq('user_id', userId)
          .eq('fase', fase)
          .eq('paso', nextPaso)
      }
    }

    res.json({ paso: data })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.get('/observaciones', requireAuth, async (req, res) => {
  try {
    const userId = req.query.userId

    let query = supabase
      .from('observaciones')
      .select('*, admin:profiles!observaciones_admin_id_fkey(nombres, apellidos), estudiante:profiles!observaciones_user_id_fkey(nombres, apellidos, codigo)')
      .order('created_at', { ascending: false })

    if (userId) {
      query = query.eq('user_id', userId)
    }

    const { data, error } = await query

    if (error) return res.status(400).json({ error: error.message })

    const observaciones = (data || []).map(o => ({
      id: o.id,
      user_id: o.user_id,
      admin_id: o.admin_id,
      fase: o.fase,
      paso: o.paso,
      texto: o.texto,
      resuelta: o.resuelta,
      fecha: o.created_at,
      resuelta_at: o.resuelta_at,
      estudiante: o.estudiante || null,
      remitente: o.admin ? `${o.admin.nombres} ${o.admin.apellidos}` : null,
    }))

    res.json({ observaciones })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/observaciones', requireAuth, async (req, res) => {
  try {
    const { userId, fase, paso, texto } = req.body

    if (!userId || !texto) {
      return res.status(400).json({ error: 'userId y texto son requeridos' })
    }

    const { data, error } = await supabase
      .from('observaciones')
      .insert({
        user_id: userId,
        admin_id: req.user.id,
        fase: fase || null,
        paso: paso || null,
        texto,
        resuelta: false,
      })
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })

    res.json({ observacion: data })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.put('/observaciones/:id/resolver', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('observaciones')
      .update({ resuelta: true, resuelta_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })
    if (!data) return res.status(404).json({ error: 'Observación no encontrada' })

    res.json({ observacion: data })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.get('/config', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('config_app')
      .select('clave, valor')

    if (error) return res.status(400).json({ error: error.message })

    const config = {}
    ;(data || []).forEach(c => { config[c.clave] = c.valor })

    res.json({ config })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.put('/config', requireAuth, async (req, res) => {
  try {
    const { clave, valor } = req.body

    if (!clave || valor === undefined) {
      return res.status(400).json({ error: 'clave y valor son requeridos' })
    }

    const { data, error } = await supabase
      .from('config_app')
      .upsert({ clave, valor }, { onConflict: 'clave' })
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })

    res.json({ config: data })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/importar', requireAuth, async (req, res) => {
  try {
    let estudiantes = []

    if (req.body.estudiantes) {
      estudiantes = req.body.estudiantes
    } else if (req.body.csv) {
      estudiantes = parseCSV(req.body.csv)
    } else {
      return res.status(400).json({ error: 'Envia estudiantes[] o csv en el body' })
    }

    let importados = 0
    const errores = []

    for (const est of estudiantes) {
      try {
        if (!est.dni || !est.codigo || !est.nombres || !est.apellidos || !est.email) {
          errores.push({ ...est, error: 'Campos incompletos' })
          continue
        }

        const { data: existing } = await supabase
          .from('profiles')
          .select('id')
          .or(`codigo.eq.${est.codigo},email.eq.${est.email}`)
          .maybeSingle()

        if (existing) {
          errores.push({ ...est, error: 'Ya existe (código o email duplicado)' })
          continue
        }

        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: est.email,
          password: est.dni,
          email_confirm: true,
          user_metadata: { dni: est.dni, codigo: est.codigo, nombres: est.nombres, apellidos: est.apellidos, tipo: 'ESTUDIANTE' },
        })

        if (authError) {
          errores.push({ ...est, error: authError.message })
          continue
        }

        const { error: profileError } = await supabase.from('profiles').insert({
          id: authData.user.id,
          dni: est.dni,
          codigo: est.codigo,
          nombres: est.nombres,
          apellidos: est.apellidos,
          email: est.email,
          tipo: 'ESTUDIANTE',
        })

        if (profileError) {
          errores.push({ ...est, error: 'Error al crear perfil: ' + profileError.message })
          continue
        }

        importados++
      } catch (innerErr) {
        errores.push({ ...est, error: innerErr.message })
      }
    }

    res.json({ importados, errores: errores.length > 0 ? errores : undefined })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.get('/estadisticas', requireAuth, async (req, res) => {
  try {
    const [profilesRes, fasesRes, obsRes] = await Promise.all([
      supabase.from('profiles').select('tipo', { count: 'exact', head: false }),
      supabase.from('fases_progress').select('fase, status, user_id'),
      supabase.from('observaciones').select('id, resuelta', { count: 'exact', head: false }),
    ])

    const profiles = profilesRes.data || []
    const fases = fasesRes.data || []
    const obs = obsRes.data || []

    const totalEstudiantes = profiles.filter(p => p.tipo === 'ESTUDIANTE').length

    const userIdsConTesis = new Set()
    fases.forEach(f => {
      if (f.status === 'in-progress' || f.status === 'completed') {
        userIdsConTesis.add(f.user_id)
      }
    })

    const obsPendientes = obs.filter(o => !o.resuelta).length

    const fasesCompletadas = {}
    fases.forEach(f => {
      if (f.status === 'completed') {
        fasesCompletadas[f.fase] = (fasesCompletadas[f.fase] || 0) + 1
      }
    })

    res.json({
      totalEstudiantes,
      conTesis: userIdsConTesis.size,
      conObservaciones: obsPendientes,
      fasesCompletadas: {
        1: fasesCompletadas[1] || 0,
        2: fasesCompletadas[2] || 0,
        3: fasesCompletadas[3] || 0,
        4: fasesCompletadas[4] || 0,
      },
    })
  } catch (err) {
    console.error('Error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

export default router
