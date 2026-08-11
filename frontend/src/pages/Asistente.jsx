import { useState, useEffect } from 'react'
import { Bot, Send, User, Sparkles, FileText, Clock, CheckCircle } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { userApi } from '../services/api'

function Asistente() {
  const [messages, setMessages] = useState([
    { type: 'bot', text: '¡Hola! Soy el Asistente EPIS. Puedo consultar tus datos reales y responder preguntas sobre tu trámite, plazos, documentos y normativa. ¿En qué puedo ayudarte?' },
  ])
  const [input, setInput] = useState('')
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const data = await userApi.getData()
      setUserData(data)
    } catch {
      // si no hay sesion, silencioso
    } finally {
      setLoading(false)
    }
  }

  const getPersonalizedResponse = (question) => {
    if (!userData?.profile) return null

    const q = question.toLowerCase()
    const p = userData.profile
    const fases = userData.fases || []
    const practicas = userData.practicas || []

    if (q.includes('nombre') || q.includes('llamo')) {
      return `Te llamas ${p.nombres} ${p.apellidos}. Eres ${p.tipo === 'ESTUDIANTE' ? 'estudiante' : p.tipo.toLowerCase()} con código ${p.codigo}.`
    }
    if (q.includes('código') || q.includes('codigo')) {
      return `Tu código UPT es: ${p.codigo}`
    }
    if (q.includes('dni')) {
      return `Tu DNI es: ${p.dni}`
    }
    if (q.includes('correo') || q.includes('email')) {
      return `Tu correo registrado es: ${p.email}`
    }
    if (q.includes('tipo') || q.includes('rol')) {
      return `Tu tipo de usuario es: ${p.tipo}`
    }
    if (q.includes('fase') || q.includes('tesis') || q.includes('avance') || q.includes('progreso')) {
      if (fases.length === 0) return 'Aún no tienes fases registradas.'
      const activa = fases.find(f => f.status === 'in-progress')
      const completadas = fases.filter(f => f.status === 'completed').length
      const total = fases.length
      let res = `Tienes ${completadas} de ${total} fases completadas (${Math.round((completadas / total) * 100)}%).\n\n`
      fases.forEach(f => {
        const statusText = { completed: '✅ Completada', 'in-progress': '⏳ En curso', available: '📋 Disponible', locked: '🔒 Bloqueada' }
        res += `• Fase ${f.fase}: ${statusText[f.status] || 'Desconocido'} (${f.progress}%)\n`
      })
      if (activa) res += `\nActualmente estás en la Fase ${activa.fase}.`
      return res
    }
    if (q.includes('práctica') || q.includes('practica') || q.includes('horas')) {
      if (practicas.length === 0) return 'No tienes prácticas registradas aún.'
      const totalHoras = practicas.reduce((a, p) => a + (p.horas || 0), 0)
      return `Tienes ${practicas.length} práctica(s) registrada(s) con un total de ${totalHoras} horas.`
    }
    if (q.includes('ayuda') || q.includes('qué puedes') || q.includes('funciones')) {
      return 'Puedo ayudarte con:\n• Ver tus datos personales (nombre, código, DNI, correo)\n• Consultar el avance de tus fases de tesis\n• Revisar tus prácticas registradas\n• Responder preguntas sobre la normativa UPT (plazos, documentos, jurados)\n\nSolo pregúntame lo que necesites.'
    }

    return null
  }

  const handleSend = () => {
    if (!input.trim()) return
    const userText = input
    setInput('')
    setMessages(prev => [...prev, { type: 'user', text: userText }])

    const personalized = getPersonalizedResponse(userText)
    if (personalized) {
      setTimeout(() => setMessages(prev => [...prev, { type: 'bot', text: personalized }]), 400)
      return
    }

    const q = userText.toLowerCase()
    let answer = ''

    if (q.includes('documento') && q.includes('fase')) {
      answer = 'Para la Fase I necesitas: Plan de Tesis en PDF y Boleta de pago. Para Fase II y III: boleta de pago correspondiente. Para Fase IV: solicitud de fecha de sustentación.'
    } else if (q.includes('plazo') || q.includes('tiempo')) {
      answer = 'Plazos por fase:\n• Fase I: 3 meses (+1 mes ampliación)\n• Fase II: 1 año (+3 meses ampliación)\n• Fase III: 15 días hábiles por jurado\n• Fase IV: hasta 6 meses (pregrado) desde el dictamen'
    } else if (q.includes('jurado') || q.includes('evaluador') || q.includes('dictaminador') || q.includes('examinador')) {
      answer = 'Composición de jurados:\n• Fase I: 1 Jurado Evaluador\n• Fase III: 2 Jurados Dictaminadores\n• Fase IV: 3 Jurados Examinadores (2 deben haber sido dictaminadores)'
    } else if (q.includes('ampliación') || q.includes('ampliacion') || q.includes('prórroga') || q.includes('prorroga')) {
      answer = 'Puedes solicitar ampliación presentando una solicitud antes del término del plazo, adjuntando un informe del asesor. Se emite una Resolución de Ampliación.'
    } else if (q.includes('sustentación') || q.includes('sustentacion') || q.includes('defensa') || q.includes('aprobar')) {
      answer = 'Calificaciones posibles en sustentación:\n• Desaprobado\n• Aprobado por mayoría\n• Aprobado por unanimidad\n• Aprobado por unanimidad con felicitación pública\n\nSi desapruebas, tienes 3 meses para una segunda oportunidad.'
    } else if (q.includes('título') || q.includes('titulo') || q.includes('diploma') || q.includes('bachiller') || q.includes('grado')) {
      answer = 'Después de aprobar la sustentación: 1) Se eleva el expediente al Consejo Universitario, 2) Se registra en el Libro de Grados y Títulos, 3) Se entrega el diploma en ceremonia de colación.'
    } else if (q.includes('hola') || q.includes('buen') || q.includes('hey')) {
      const nombre = userData?.profile?.nombres || ''
      answer = `¡Hola${nombre ? ' ' + nombre : ''}! ¿En qué puedo ayudarte? Puedo consultar tus datos, el avance de tu tesis, o responder preguntas sobre la normativa UPT.`
    } else {
      answer = 'No tengo información específica sobre esa consulta. Puedes preguntarme sobre:\n• Tus datos personales (nombre, código, DNI)\n• Tu avance de tesis y fases\n• Plazos y documentos\n• Jurados y evaluaciones\n• Sustentación y título profesional'
    }

    setTimeout(() => setMessages(prev => [...prev, { type: 'bot', text: answer }]), 400)
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b px-8 py-4">
          <div className="flex items-center gap-3">
            <Bot className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold text-gray-800">Asistente EPIS</h1>
              <p className="text-xs text-gray-500">
                {userData?.profile
                  ? `Conectado con tus datos - ${userData.profile.nombres} ${userData.profile.apellidos}`
                  : 'Entrenado con la normativa UPT - Resolución N° 313-2024-UPT-CU'}
              </p>
            </div>
            <Sparkles className="w-5 h-5 text-yellow-500 ml-auto" />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-4">
          {loading && (
            <div className="text-center text-sm text-gray-500 py-4">Cargando tus datos...</div>
          )}

          {userData && !loading && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <p className="text-xs font-semibold text-blue-800 mb-2">📊 Tus datos disponibles:</p>
              <div className="flex gap-3 flex-wrap">
                <span className="text-xs bg-white px-3 py-1 rounded-full border border-blue-200">
                  <FileText size={12} className="inline mr-1" />
                  {userData.fases?.filter(f => f.status === 'completed').length || 0}/{userData.fases?.length || 0} fases
                </span>
                <span className="text-xs bg-white px-3 py-1 rounded-full border border-blue-200">
                  <Clock size={12} className="inline mr-1" />
                  {userData.practicas?.length || 0} prácticas
                </span>
                <span className="text-xs bg-white px-3 py-1 rounded-full border border-blue-200">
                  <CheckCircle size={12} className="inline mr-1" />
                  {userData.notifications?.length || 0} notificaciones
                </span>
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.type === 'user' ? 'justify-end' : ''}`}>
              {msg.type === 'bot' && (
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                  <Bot size={16} className="text-blue-600" />
                </div>
              )}
              <div className={`max-w-[75%] p-4 rounded-xl whitespace-pre-line ${
                msg.type === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-white border border-gray-200 rounded-bl-none shadow-sm'
              }`}>
                <p className="text-sm leading-relaxed">{msg.text}</p>
              </div>
              {msg.type === 'user' && (
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center shrink-0">
                  <User size={16} className="text-gray-600" />
                </div>
              )}
            </div>
          ))}

          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-gray-600 mb-2">💡 Pregunta lo que quieras:</p>
            <div className="flex flex-wrap gap-2">
              {[
                '¿Cómo me llamo?',
                '¿Mi avance de tesis?',
                '¿Qué fase está activa?',
                'Plazos de cada fase',
                '¿Cuántos jurados?',
                '¿Ampliación de plazo?',
              ].map((q, i) => (
                <button key={i} onClick={() => { setMessages(prev => [...prev, { type: 'user', text: q }]); setTimeout(() => { const r = getPersonalizedResponse(q); setMessages(prev => [...prev, { type: 'bot', text: r || 'No tengo esa información.' }]) }, 400) }} className="text-xs px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded-full hover:bg-blue-50 hover:border-blue-300 transition">
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t bg-white p-4">
          <div className="flex gap-2 max-w-4xl mx-auto">
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Ej: ¿Cómo me llamo? ¿Mi avance de tesis? ¿Plazos?" className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button onClick={handleSend} className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition flex items-center gap-2">
              <Send size={16} />
              <span className="text-sm">Enviar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Asistente
