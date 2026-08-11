import 'dotenv/config'
import express from 'express'
import cors from 'cors'

import authRoutes from './routes/auth.js'
import fasesRoutes from './routes/fases.js'
import practicasRoutes from './routes/practicas.js'
import notificationsRoutes from './routes/notifications.js'
import userRoutes from './routes/user.js'
import bolsaRoutes from './routes/bolsa.js'
import adminRoutes from './routes/admin.js'
import directoryRoutes from './routes/directory.js'
import mensajesRoutes from './routes/mensajes.js'
import eventosRoutes from './routes/eventos.js'

const app = express()
const PORT = process.env.PORT || 3001
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

app.use(cors({ origin: FRONTEND_URL, credentials: true }))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/fases', fasesRoutes)
app.use('/api/practicas', practicasRoutes)
app.use('/api/notifications', notificationsRoutes)
app.use('/api/user', userRoutes)
app.use('/api/bolsa', bolsaRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api', directoryRoutes)
app.use('/api/mensajes', mensajesRoutes)
app.use('/api/eventos-cartelera', eventosRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', version: '1.0.0', name: 'UNIVERSE EPIS API' })
})

app.listen(PORT, () => {
  console.log(`UNIVERSE EPIS API corriendo en http://localhost:${PORT}`)
})
