import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('practicas')
      .select('*')
      .eq('user_id', req.user.id)

    if (error) return res.status(400).json({ error: error.message })
    res.json({ practicas: data || [] })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/', requireAuth, async (req, res) => {
  try {
    const { empresa, horas, tipo, periodo } = req.body
    const { data, error } = await supabase
      .from('practicas')
      .insert([{ user_id: req.user.id, empresa, horas, tipo, periodo }])
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })
    res.json({ practica: data })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

export default router
