import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('fases_progress')
      .select('*')
      .eq('user_id', req.user.id)
      .order('fase', { ascending: true })

    if (error) return res.status(400).json({ error: error.message })
    res.json({ fases: data || [] })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.put('/:fase', requireAuth, async (req, res) => {
  try {
    const fase = parseInt(req.params.fase)
    const { status, progress } = req.body

    const { data, error } = await supabase
      .from('fases_progress')
      .upsert({
        user_id: req.user.id,
        fase,
        status: status || 'in-progress',
        progress: progress || 0,
      })
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })

    if (status === 'completed') {
      const nextFase = fase + 1
      if (nextFase <= 4) {
        await supabase
          .from('fases_progress')
          .upsert({ user_id: req.user.id, fase: nextFase, status: 'available', progress: 0 })
      }
    }

    res.json({ fase: data })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

export default router
