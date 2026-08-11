import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/login', async (req, res) => {
  try {
    let { identifier, password } = req.body

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Identifier y password son requeridos' })
    }

    let email = identifier

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)
    if (!isEmail) {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('email')
        .eq('codigo', identifier)
        .maybeSingle()

      if (profileError || !profile) {
        return res.status(400).json({ error: 'Código no encontrado' })
      }
      email = profile.email
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      if (error.message.includes('Email not confirmed')) {
        return res.status(400).json({ error: 'Correo no verificado. Revisa tu bandeja de entrada.' })
      }
      if (error.message.includes('Invalid login credentials')) {
        return res.status(400).json({ error: 'Correo o contraseña incorrectos.' })
      }
      return res.status(400).json({ error: error.message })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle()

    const meta = data.user.user_metadata || {}

    res.json({
      token: data.session.access_token,
      user: {
        id: data.user.id,
        email: data.user.email,
        nombres: profile?.nombres || meta.nombres || '',
        apellidos: profile?.apellidos || meta.apellidos || '',
        tipo: profile?.tipo || meta.tipo || 'ESTUDIANTE',
        codigo: profile?.codigo || meta.codigo || '',
        dni: profile?.dni || meta.dni || '',
        rol: profile?.tipo || meta.tipo || 'ESTUDIANTE',
      },
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/register', async (req, res) => {
  try {
    const { email, password, dni, codigo, nombres, apellidos, tipo } = req.body

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { dni, codigo, nombres, apellidos, tipo },
    })

    if (authError) {
      if (authError.message.includes('already registered')) {
        return res.status(400).json({ error: 'Este correo ya está registrado' })
      }
      return res.status(400).json({ error: authError.message })
    }

    const { error: profileError } = await supabase.from('profiles').insert([{
      id: authData.user.id,
      dni,
      codigo,
      nombres,
      apellidos,
      email,
      tipo,
    }])

    if (profileError) {
      console.error('Error creating profile:', profileError)
    }

    res.json({
      message: 'Registro exitoso. Ahora puedes iniciar sesión.',
      user: {
        id: authData.user.id,
        email,
        nombres: nombres || '',
        apellidos: apellidos || '',
        tipo: tipo || 'ESTUDIANTE',
        codigo: codigo || '',
        dni: dni || '',
        rol: tipo || 'ESTUDIANTE',
      },
    })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/logout', async (_req, res) => {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) return res.status(400).json({ error: error.message })
    res.json({ message: 'Sesión cerrada' })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.get('/me', requireAuth, async (req, res) => {
  try {
    const meta = req.user.user_metadata || {}

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .maybeSingle()

    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        nombres: profile?.nombres || meta.nombres || '',
        apellidos: profile?.apellidos || meta.apellidos || '',
        tipo: profile?.tipo || meta.tipo || 'ESTUDIANTE',
        codigo: profile?.codigo || meta.codigo || '',
        dni: profile?.dni || meta.dni || '',
        rol: profile?.tipo || meta.tipo || 'ESTUDIANTE',
      },
    })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/resend-confirmation', async (req, res) => {
  try {
    const { email } = req.body
    const { data, error } = await supabase.auth.admin.generateLink({
      type: 'signup',
      email,
    })
    if (error) return res.status(400).json({ error: error.message })
    res.json({
      message: 'Enlace de verificación generado.',
      link: data?.properties?.action_link || null,
    })
  } catch (err) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/seed', async (_req, res) => {
  try {
    const demoEmail = 'demo@upt.pe'
    const demoPassword = 'demo123456'

    const { data: existing } = await supabase.auth.admin.listUsers()
    const alreadyExists = existing?.users?.find(u => u.email === demoEmail)

    if (alreadyExists) {
      const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email: demoEmail,
        password: demoPassword,
      })
      if (loginError) return res.status(400).json({ error: 'El usuario demo ya existe pero no se pudo autenticar. Intenta con otro.' })

      const meta = loginData.user.user_metadata || {}
      return res.json({
        message: 'Usuario demo ya existente. Inicia sesión con demo@upt.pe / demo123456',
        token: loginData.session.access_token,
        user: {
          id: loginData.user.id,
          email: demoEmail,
          nombres: meta.nombres || 'Usuario',
          apellidos: meta.apellidos || 'Demo',
          tipo: meta.tipo || 'ESTUDIANTE',
          codigo: meta.codigo || '2020-10001',
          dni: meta.dni || '12345678',
          rol: meta.tipo || 'ESTUDIANTE',
        },
      })
    }

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: demoEmail,
      password: demoPassword,
      email_confirm: true,
      user_metadata: { dni: '12345678', codigo: '2020-10001', nombres: 'Juan Carlos', apellidos: 'Pérez López', tipo: 'ESTUDIANTE' },
    })

    if (authError) return res.status(400).json({ error: authError.message })

    const { error: profileError } = await supabase.from('profiles').insert([{
      id: authData.user.id,
      dni: '12345678',
      codigo: '2020-10001',
      nombres: 'Juan Carlos',
      apellidos: 'Pérez López',
      email: demoEmail,
      tipo: 'ESTUDIANTE',
    }])
    if (profileError) console.error('Error creating demo profile:', profileError)

    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword,
    })

    if (loginError) return res.status(400).json({ error: loginError.message })

    res.json({
      message: 'Usuario demo creado: demo@upt.pe / demo123456',
      token: loginData.session.access_token,
      user: {
        id: loginData.user.id,
        email: demoEmail,
        nombres: 'Juan Carlos',
        apellidos: 'Pérez López',
        tipo: 'ESTUDIANTE',
        codigo: '2020-10001',
        dni: '12345678',
        rol: 'ESTUDIANTE',
      },
    })
  } catch (err) {
    console.error('Seed error:', err)
    res.status(500).json({ error: 'Error al crear usuario demo' })
  }
})

export default router
