import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/estudiantes', requireAuth, async (_req, res) => {
  try {
    const { data } = await supabase
      .from('profiles')
      .select('id, dni, codigo, nombres, apellidos, email, tipo, created_at')
      .eq('tipo', 'ESTUDIANTE')
      .order('nombres')
    res.json({ estudiantes: data || [] })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.get('/docentes', requireAuth, async (_req, res) => {
  try {
    const { data } = await supabase
      .from('profiles')
      .select('id, dni, codigo, nombres, apellidos, email, tipo, created_at')
      .eq('tipo', 'DOCENTE')
      .order('nombres')
    res.json({ docentes: data || [] })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.get('/egresados', requireAuth, async (_req, res) => {
  try {
    const { data } = await supabase
      .from('profiles')
      .select('id, dni, codigo, nombres, apellidos, email, tipo, created_at')
      .in('tipo', ['EGRESADO', 'BACHILLER'])
      .order('nombres')
    res.json({ egresados: data || [] })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.get('/cursos', requireAuth, async (_req, res) => {
  res.json({
    cursos: [
      { id: 1, nombre: 'Programación I', codigo: 'SI-101', creditos: 4, semestre: 'I', ciclo: '2024-I' },
      { id: 2, nombre: 'Estructura de Datos', codigo: 'SI-201', creditos: 4, semestre: 'III', ciclo: '2024-I' },
      { id: 3, nombre: 'Base de Datos', codigo: 'SI-301', creditos: 3, semestre: 'IV', ciclo: '2024-I' },
      { id: 4, nombre: 'Ingeniería de Software', codigo: 'SI-401', creditos: 4, semestre: 'V', ciclo: '2024-II' },
      { id: 5, nombre: 'Redes y Comunicaciones', codigo: 'SI-402', creditos: 3, semestre: 'V', ciclo: '2024-II' },
      { id: 6, nombre: 'Sistemas Operativos', codigo: 'SI-403', creditos: 3, semestre: 'VI', ciclo: '2024-II' },
    ]
  })
})

router.get('/tutoria', requireAuth, async (req, res) => {
  try {
    const { data: tutor } = await supabase
      .from('ofertas_asesoria')
      .select('*, docente_id, tesis_titulo, estado')
      .eq('estudiante_id', req.user.id)
      .maybeSingle()

    const { data: docente } = tutor?.docente_id
      ? await supabase.from('profiles').select('nombres, apellidos, email, codigo').eq('id', tutor.docente_id).single()
      : { data: null }

    res.json({
      tutor: tutor ? {
        id: tutor.id,
        titulo: tutor.tesis_titulo,
        estado: tutor.estado,
        docente: docente || null,
      } : null,
    })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.get('/eventos', requireAuth, async (req, res) => {
  try {
    const { data } = await supabase
      .from('eventos')
      .select('*')
      .or(`user_id.eq.${req.user.id},user_id.is.null`)
      .order('event_date', { ascending: true })
    res.json({ eventos: data || [] })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

export default router
