import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

async function esAdmin(userId) {
  const { data } = await supabase
    .from('profiles')
    .select('tipo')
    .eq('id', userId)
    .maybeSingle()
  return data?.tipo === 'ADMIN'
}

async function soloAdmin(req, res, next) {
  if (!(await esAdmin(req.user.id))) {
    return res.status(403).json({ error: 'No tienes permisos de administrador' })
  }
  next()
}

router.get('/', requireAuth, async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('epis_eventos')
      .select('*')
      .order('fechaEvento', { ascending: true })

    if (error) return res.status(400).json({ error: error.message })

    if (!data || data.length === 0) {
      const { data: inserted, error: insertError } = await supabase
        .from('epis_eventos')
        .insert(DEFAULT_EVENTOS)
        .select()

      if (insertError) return res.status(400).json({ error: insertError.message })
      return res.json({ eventos: inserted || [] })
    }

    res.json({ eventos: data })
  } catch (err) {
    console.error('Error al obtener eventos:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/', requireAuth, soloAdmin, async (req, res) => {
  try {
    const {
      nombre, categoria, institucion, lugar, fechaEvento, duracion,
      cierreInscripcion, modalidad, estado, link, responsable,
      repetirProximoAnio, repetible, notas, imagen,
    } = req.body

    if (!nombre || !fechaEvento) {
      return res.status(400).json({ error: 'nombre y fechaEvento son requeridos' })
    }

    const { data, error } = await supabase
      .from('epis_eventos')
      .insert({
        nombre,
        categoria: categoria || '',
        institucion: institucion || '',
        lugar: lugar || '',
        fechaEvento,
        duracion: duracion || '1 día',
        cierreInscripcion: cierreInscripcion || '',
        modalidad: modalidad || 'Presencial',
        estado: estado || 'Pendiente',
        link: link || '',
        responsable: responsable || '',
        repetirProximoAnio: Boolean(repetirProximoAnio),
        repetible: repetible || '',
        notas: notas || '',
        imagen: imagen || '',
      })
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })

    res.json({ evento: data })
  } catch (err) {
    console.error('Error al crear evento:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.post('/seed', requireAuth, soloAdmin, async (_req, res) => {
  try {
    const { data: existing } = await supabase.from('epis_eventos').select('id')
    if (existing && existing.length > 0) {
      return res.json({ message: 'La cartelera ya tiene eventos', count: existing.length })
    }

    const { data, error } = await supabase.from('epis_eventos').insert(DEFAULT_EVENTOS)
    if (error) return res.status(400).json({ error: error.message })
    res.json({ message: 'Cartelera inicial creada', count: data?.length || 0 })
  } catch (err) {
    console.error('Error al sembrar eventos:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

router.delete('/:id', requireAuth, soloAdmin, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('epis_eventos')
      .delete()
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) return res.status(400).json({ error: error.message })
    if (!data) return res.status(404).json({ error: 'Evento no encontrado' })
    res.json({ evento: data })
  } catch (err) {
    console.error('Error al eliminar evento:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

const DEFAULT_EVENTOS = [
  { nombre: 'Peru HUB Digital', categoria: 'Exposición', institucion: 'Escuela Naval', lugar: 'Lima', fechaEvento: '2024-11-14', duracion: '1 día', cierreInscripcion: '2024-11-05', modalidad: 'Presencial', estado: 'Pendiente', link: 'http://peruhubdigital-universitario.unity.pe/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: 'Evento anual de tecnología', imagen: '' },
  { nombre: 'Concytec – Feria', categoria: 'Foro', institucion: 'PCM', lugar: 'Lima', fechaEvento: '2024-12-05', duracion: '1 día', cierreInscripcion: '2024-11-25', modalidad: 'Híbrido', estado: 'Confirmado', link: 'https://eureka-etapafinal.concytec.gob.pe/eureka/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: '', imagen: '' },
  { nombre: 'Concurso de Programación UNJBG - XXVI CIIS', categoria: 'Hackathon', institucion: 'UNJBG', lugar: 'Tacna / Laboratorio A (3er piso, ESIS - UNJBG)', fechaEvento: '2025-01-20', duracion: '1 día', cierreInscripcion: '2025-01-10', modalidad: 'Presencial', estado: 'Próximo', link: 'https://ciistacna.com/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: 'Participación universitaria', imagen: '' },
  { nombre: 'Concurso de programado UPT V Programming Contest', categoria: 'Hackathon', institucion: 'UPT', lugar: 'Tacna / Campus Capanique UPT', fechaEvento: '2026-11-13', duracion: '1 día', cierreInscripcion: '2026-11-13', modalidad: 'Presencial', estado: 'Próximo', link: 'https://www.facebook.com/catec.pe/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: 'Participación universitaria', imagen: '' },
  { nombre: 'La Hackathon Innova Sur 2025 - tercera edición', categoria: 'Hackathon', institucion: 'Universidad Católica San Pablo', lugar: 'Tacna / Edificio Bustamante 301-302. UCSP', fechaEvento: '2025-10-10', duracion: '1 día', cierreInscripcion: '', modalidad: 'Presencial', estado: 'Confirmado', link: 'https://ucsp.edu.pe/agenda/iii-hackathon-innovasur/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: 'Edición anterior exitosa', imagen: '' },
  { nombre: 'Training Camp UCSP', categoria: 'Hackathon', institucion: 'Universidad Católica San Pablo', lugar: 'Tacna / Edificio Bustamante 301-302. UCSP', fechaEvento: '2025-11-04', duracion: '1 día', cierreInscripcion: '2025-11-09', modalidad: 'Presencial', estado: 'Próximo', link: 'https://dc.ucsp.edu.pe/cursos/training-camp/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: 'Campamento de Programación Competitiva', imagen: '' },
  { nombre: 'XVI Conferencia INFONOR-CHILE 2025', categoria: 'Congreso', institucion: 'Universidad de Tarapacá', lugar: 'Chile', fechaEvento: '2025-09-03', duracion: '1 día', cierreInscripcion: '2025-09-05', modalidad: 'Presencial', estado: 'Realizado', link: 'https://infonor2025.uta.cl/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: 'Muy buena convocatoria', imagen: '' },
  { nombre: 'I FERIA DE INVESTIGACIÓN CIENTÍFICA', categoria: 'Feria', institucion: 'Campus Capanique UPT', lugar: 'Tacna', fechaEvento: '2025-11-13', duracion: '1 día', cierreInscripcion: '2025-11-14', modalidad: 'Presencial', estado: 'Realizado', link: 'https://www.upt.edu.pe/upt/web/home/not_detalle/100000000/54423217', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: '', imagen: '' },
  { nombre: 'Huawei ICT Competition', categoria: 'Hackathon', institucion: 'Huawei', lugar: 'China', fechaEvento: '2025-01-01', duracion: '1 día', cierreInscripcion: '2025-02-28', modalidad: 'Virtual', estado: 'Próximo', link: 'https://www.huawei.com/minisite/ict-competition-2024-2025-global/en/index.html', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: '', imagen: '' },
  { nombre: 'XXVII CONCURSO DE PROYECTOS', categoria: 'Seminario', institucion: 'Campus Capanique UPT', lugar: 'Tacna', fechaEvento: '2025-12-01', duracion: '1 día', cierreInscripcion: '', modalidad: 'Presencial', estado: 'Confirmado', link: 'https://www.facebook.com/uptsistemas/posts/resultados-del-xxvii-concurso-de-proyectos-epis-2025-ii/1448267327305967/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: 'Rotativo por regiones', imagen: '' },
  { nombre: 'Hackaton Challenge 2026 – Paqarina Wasi', categoria: 'Hackathon', institucion: 'UNSAAC', lugar: 'Cuzco', fechaEvento: '2026-02-23', duracion: '1 día', cierreInscripcion: '2026-02-27', modalidad: 'Presencial', estado: 'Próximo', link: 'https://www.facebook.com/paqarinawasicusco/posts/-hackaton-challenge-2026-paqarina-wasitu-idea-puede-convertirse-en-un-prototipo-/122212460906359675/', responsable: '', repetible: '', notas: '', imagen: '' },
  { nombre: 'Dev-Fest Tacna', categoria: 'Seminario', institucion: 'Google', lugar: 'Tacna', fechaEvento: '2025-11-22', duracion: '1 día', cierreInscripcion: '', modalidad: 'Presencial', estado: 'Confirmado', link: 'https://devfest.gdgtacna.com/', responsable: '', repetible: '', notas: '', imagen: 'img/12.webp' },
  { nombre: '1er Congreso Internacional de IA y Transformación Digital', categoria: 'Seminario', institucion: '', lugar: 'Tacna', fechaEvento: '2025-09-19', duracion: '1 día', cierreInscripcion: '2025-09-20', modalidad: 'Presencial', estado: 'Confirmado', link: 'https://www.sistemasdelsur.edu.pe/congreso/', responsable: '', repetible: '', notas: '', imagen: 'img/13.jpg' },
  { nombre: 'HACKATON PLATEADA +50', categoria: 'Hackathon', institucion: 'UP - Hackaton Plateada +50', lugar: 'Tacna', fechaEvento: '2025-09-19', duracion: '1 día', cierreInscripcion: '2025-09-20', modalidad: 'Presencial', estado: 'Confirmado', link: 'https://ecosistemaplateado.pe/evento/hackaton-plateada/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: '', imagen: 'img/14.jfif' },
  { nombre: 'Road to Build with AI', categoria: 'Hackathon', institucion: 'Google For Developers / GDG Tacna', lugar: 'Tacna', fechaEvento: '2026-03-28', duracion: '1 día', cierreInscripcion: '', modalidad: 'Presencial', estado: 'Próximo', link: 'https://gdg.community.dev/events/details/google-gdg-tacna-presents-road-to-build-with-ai-tacna-2026/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: '', imagen: 'img/15.webp' },
  { nombre: 'Build with AI Tacna 2026', categoria: 'Exposición', institucion: 'Google For Developers / GDG Tacna', lugar: 'Tacna', fechaEvento: '2026-04-11', duracion: '1 día', cierreInscripcion: '', modalidad: 'Presencial', estado: 'Próximo', link: 'https://gdg.community.dev/events/details/google-gdg-tacna-presents-build-with-ai-tacna-2026/', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: '', imagen: 'img/16.webp' },
  { nombre: 'Programa de Extensión Universitaria Ciencia del Dato PEU CD', categoria: 'Webinar', institucion: 'INEI', lugar: 'Tacna', fechaEvento: '2026-04-07', duracion: '1 día', cierreInscripcion: '', modalidad: 'Virtual', estado: 'Confirmado', link: 'https://site2.q10.com/Clase/90d76704-1c02-47ba-b14c-5a5777138e21/Enlace?aplentId=aeba24e5-3082-4309-849a-342e7782f27e', responsable: 'Dr. Gaspar Morán Flores', repetirProximoAnio: true, repetible: 'Sí', notas: '16:00 pm a 17:00 pm', imagen: 'img/17.jpg' },
  { nombre: 'IOT, EN LA ILUMINACIÓN PÚBLICA', categoria: 'Seminario', institucion: 'Colegio de Ingenieros del Perú - Consejo Nacional', lugar: 'SALA A CIP CN (Av. Arequipa 4947, Miraflores) / Virtual vía Zoom', fechaEvento: '2026-05-12', duracion: '1 día', cierreInscripcion: '', modalidad: 'Híbrido', estado: 'Próximo', link: 'https://docs.google.com/forms/d/e/1FAIpQLSfg2Bi7zpW3lYiH8HB64sOCdjOufS9J1BQHiZR8fOupK6u3zA/viewform', responsable: '', repetirProximoAnio: false, repetible: '', notas: 'Evento Internacional. 6:00 p.m. Expositores: Gary Zhang (Vicedirector de Diseño de Iluminación y Market Center, Hangzhou Hpwinner Opto Corporation) - Presencial; Manuel Gao (Director de ventas, Hangzhou Hpwinner Opto Corporation) - Virtual vía Zoom. Certificado opcional. Con el apoyo de HPWINNER - Experts In Customized Roadway Lighting.', imagen: 'img/uni.jpg' },
  { nombre: 'Perú Hub Digital 2026', categoria: 'Congreso', institucion: 'Perú Hub Digital', lugar: 'Lima', fechaEvento: '2026-05-13', duracion: '3 días', cierreInscripcion: '', modalidad: 'Presencial', estado: 'Próximo', link: 'https://lnkd.in/eKAWs4mF', responsable: '', repetirProximoAnio: true, repetible: 'Sí', notas: '13 y 14 de mayo – Profesionales | 15 de mayo – Universitarios. Centro de Convenciones del Parque de la Amistad. Registro profesionales: https://lnkd.in/evpUKpJQ', imagen: 'https://github.com/user-attachments/assets/f374e313-79b2-442f-8357-cabbb5d798f9' },
  { nombre: 'Build with AI Tacna 2026', categoria: 'Seminario', institucion: 'Google For Developers / GDG Tacna', lugar: 'Tacna / Aula Magistral y Laboratorios de Cómputo EPIS - UPT', fechaEvento: '2026-05-16', duracion: '6 horas', cierreInscripcion: '', modalidad: 'Presencial', estado: 'Confirmado', link: 'https://gdg.community.dev/events/details/google-gdg-tacna-presents-build-with-ai-tacna-2026/', responsable: 'Angelo Luciano Leva Vizcarra – GDG Organizer', repetirProximoAnio: true, repetible: 'Sí', notas: 'Horario: 9:00 a.m. a 3:00 p.m. Talleres prácticos, charlas técnicas y networking. Evento respaldado oficialmente por Google a través del programa Google Developer Groups.', imagen: 'img/16.webp' },
]

export default router