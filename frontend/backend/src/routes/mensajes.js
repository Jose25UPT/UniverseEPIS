import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, async (req, res) => {
  try {
    const { data } = await supabase
      .from('mensajes')
      .select('*')
      .or(`sender_id.eq.${req.user.id},receiver_id.eq.${req.user.id}`)
      .order('created_at', { ascending: false })
      .limit(50)

    const userIds = [...new Set(data?.flatMap(m => [m.sender_id, m.receiver_id]) || [])].filter(Boolean)
    const { data: profiles } = userIds.length
      ? await supabase.from('profiles').select('id, nombres, apellidos, email, tipo').in('id', userIds)
      : { data: [] }
    const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]))

    const mensajes = (data || []).map(m => ({
      ...m,
      sender: profileMap[m.sender_id] || null,
      receiver: profileMap[m.receiver_id] || null,
    }))

    res.json({ mensajes })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/', requireAuth, async (req, res) => {
  try {
    const { receiver_id, text } = req.body
    const { data, error } = await supabase
      .from('mensajes')
      .insert([{ sender_id: req.user.id, receiver_id, text }])
      .select()
      .single()
    if (error) return res.status(400).json({ error: error.message })
    res.json({ mensaje: data })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

export default router
