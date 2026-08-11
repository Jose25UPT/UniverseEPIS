import { useState, useEffect, useRef } from 'react'
import { Bot, Send, X, Sparkles, MessageCircle } from 'lucide-react'
import { userApi } from '../services/api'
import { buscarConocimiento } from '../data/buscarConocimiento'

const PREGUNTAS_SUGERIDAS = [
  '¿Cómo me llamo?',
  '¿Mi avance de tesis?',
  'Plazos de cada fase',
  '¿Cuántos jurados?',
  '¿Documentos por fase?',
  '¿Ampliación de plazo?',
  '¿Qué hay en eventos?',
  '¿Cómo convalidar cursos?',
  '¿Cuántas horas de práctica?',
  '¿Quién es mi asesor?',
]

function getRespuesta(question, userData) {
  const q = question.toLowerCase()
  const p = userData?.profile
  const fases = userData?.fases || []
  const practicas = userData?.practicas || []

  // --- Datos personales (requieren sesión) ---
  if (p) {
    if (q.includes('nombre') || q.includes('llamo') || q.includes('quien soy')) {
      return `Te llamas ${p.nombres} ${p.apellidos}. Eres ${p.tipo === 'ESTUDIANTE' ? 'estudiante' : p.tipo.toLowerCase()} con código ${p.codigo}.`
    }
    if (q.includes('código') || q.includes('codigo')) return `Tu código UPT es: ${p.codigo}`
    if (q.includes('dni')) return `Tu DNI es: ${p.dni}`
    if (q.includes('correo') || q.includes('email')) return `Tu correo registrado es: ${p.email}`
    if (q.includes('tipo') || q.includes('rol')) return `Tu tipo de usuario es: ${p.tipo}`

    if (q.includes('fase') || q.includes('tesis') || q.includes('avance') || q.includes('progreso')) {
      if (fases.length === 0) return 'Aún no tienes fases registradas en la plataforma.'
      const completadas = fases.filter(f => f.status === 'completed').length
      let res = `Tienes ${completadas} de ${fases.length} fases completadas (${Math.round((completadas / fases.length) * 100)}%).\n\n`
      fases.forEach(f => {
        const statusText = { completed: '✅ Completada', 'in-progress': '⏳ En curso', available: '📋 Disponible', locked: '🔒 Bloqueada' }
        res += `• Fase ${f.fase}: ${statusText[f.status] || 'Desconocido'} (${f.progress}%)\n`
      })
      const activa = fases.find(f => f.status === 'in-progress')
      if (activa) res += `\nActualmente estás en la Fase ${activa.fase}.`
      return res
    }
    if (q.includes('práctica') || q.includes('practica') || q.includes('horas') || q.includes('360')) {
      if (practicas.length === 0) return 'No tienes prácticas registradas aún. El requisito es acumular 360 horas.'
      const totalHoras = practicas.reduce((a, p2) => a + (p2.horas || 0), 0)
      const faltan = Math.max(0, 360 - totalHoras)
      return `Tienes ${practicas.length} práctica(s) registrada(s) con un total de ${totalHoras} horas de las 360 requeridas. Te faltan ${faltan} horas.`
    }
  } else {
    if (q.includes('nombre') || q.includes('llamo') || q.includes('quien soy')) {
      return 'No tengo acceso a tus datos porque no has iniciado sesión. Inicia sesión para que pueda consultar tu perfil, fases y prácticas.'
    }
  }

  // --- Base de conocimiento de la plataforma (funciona sin sesión) ---
  const conocimiento = buscarConocimiento(question)
  if (conocimiento) return conocimiento.respuesta

  // --- Fallback con sugerencias ---
  return 'No estoy seguro de esa respuesta, pero puedo ayudarte con:\n• Las 4 fases de la tesis y sus plazos\n• Jurados y evaluaciones\n• Documentos y requisitos\n• Prácticas (360 horas)\n• Tutoría y asesor de tesis\n• Eventos, convalidación, cronograma, bolsa de trabajo\n• Tus datos personales (nombre, código, DNI) si inicias sesión\n\nPrueba reformulando tu pregunta, por ejemplo: "¿cuáles son los plazos de cada fase?"'
}

function AsistenteFlotante() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [userData, setUserData] = useState(null)
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    userApi.getData().then(setUserData).catch(() => {})
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const handleSend = (text) => {
    const pregunta = (text ?? input).trim()
    if (!pregunta) return
    setInput('')
    setMessages(prev => [...prev, { type: 'user', text: pregunta }])
    setTyping(true)
    setTimeout(() => {
      const resp = getRespuesta(pregunta, userData)
      setTyping(false)
      setMessages(prev => [...prev, { type: 'bot', text: resp }])
    }, 500)
  }

  const iniciar = () => {
    if (!open) setMessages([{ type: 'bot', text: '¡Hola! Soy tu Asistente EPIS. Pregúntame lo que necesites sobre tu trámite, plazos, documentos o normativa UPT.' }])
    setOpen(!open)
  }

  return (
    <>
      {/* Botón flotante */}
      <button
        onClick={iniciar}
        aria-label="Asistente EPIS"
        className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3.5 rounded-2xl shadow-2xl transition-all hover:scale-105 ${
          open
            ? 'bg-white text-blue-900 border border-blue-200'
            : 'bg-gradient-to-br from-cyan-400 to-blue-600 text-white'
        }`}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && <span className="text-sm font-bold hidden sm:inline">Asistente EPIS</span>}
        {!open && (
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full animate-ping" />
        )}
      </button>

      {/* Panel de chat */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] max-w-sm bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col" style={{ height: 'min(560px, 70vh)' }}>
          <div className="bg-gradient-to-r from-blue-900 to-blue-950 text-white px-4 py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center shadow">
              <Bot size={18} className="text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold flex items-center gap-1.5">
                Asistente EPIS
                <Sparkles size={13} className="text-cyan-300" />
              </h3>
              <p className="text-[10px] text-blue-300">Normativa UPT · Resolución N° 313-2024</p>
            </div>
            <button onClick={() => setOpen(false)} className="ml-auto p-1.5 hover:bg-white/10 rounded-lg transition" aria-label="Cerrar">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2 ${msg.type === 'user' ? 'justify-end' : ''}`}>
                {msg.type === 'bot' && (
                  <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center shrink-0 mt-1">
                    <Bot size={13} className="text-blue-600" />
                  </div>
                )}
                <div className={`max-w-[80%] px-3.5 py-2.5 rounded-xl text-xs leading-relaxed whitespace-pre-line ${
                  msg.type === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-white border border-gray-200 rounded-bl-none shadow-sm text-gray-800'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex gap-2">
                <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center shrink-0 mt-1">
                  <Bot size={13} className="text-blue-600" />
                </div>
                <div className="bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 shadow-sm flex gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t bg-white p-3 space-y-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {PREGUNTAS_SUGERIDAS.map((p) => (
                <button
                  key={p}
                  onClick={() => handleSend(p)}
                  className="text-[10px] px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full whitespace-nowrap hover:bg-blue-100 transition shrink-0"
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ej: ¿Cómo me llamo? ¿Plazos?"
                className="flex-1 px-3.5 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => handleSend()}
                aria-label="Enviar"
                className="px-3.5 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition flex items-center"
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default AsistenteFlotante
