import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    if (error) return res.status(400).json({ error: error.message })
    res.json({ notifications: data || [] })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

export default router
