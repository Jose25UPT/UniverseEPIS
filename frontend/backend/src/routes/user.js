import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/data', requireAuth, async (req, res) => {
  try {
    const [profileRes, fasesRes, practicasRes, notifRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', req.user.id).single(),
      supabase.from('fases_progress').select('*').eq('user_id', req.user.id).order('fase'),
      supabase.from('practicas').select('*').eq('user_id', req.user.id),
      supabase.from('notifications').select('*').eq('user_id', req.user.id).order('created_at', { ascending: false }).limit(5),
    ])

    res.json({
      profile: profileRes.data || null,
      fases: fasesRes.data || [],
      practicas: practicasRes.data || [],
      notifications: notifRes.data || [],
    })
  } catch (err) {
    console.error('Error fetching user data:', err)
    res.status(500).json({ error: 'Error al obtener datos del usuario' })
  }
})

export default router
