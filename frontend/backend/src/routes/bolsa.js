import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('bolsa_trabajo')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return res.status(400).json({ error: error.message })
    res.json({ ofertas: data || [] })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/', requireAuth, async (req, res) => {
  try {
    const { titulo, empresa, descripcion, requisitos, tipo, modalidad, ubicacion, contacto } = req.body
    const { data, error } = await supabase
      .from('bolsa_trabajo')
      .insert([{
        creador_id: req.user.id,
        titulo, empresa, descripcion, requisitos, tipo, modalidad, ubicacion, contacto,
      }])
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })
    res.json({ oferta: data })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

export default router
