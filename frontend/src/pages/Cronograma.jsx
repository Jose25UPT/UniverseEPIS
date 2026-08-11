import { useState, useEffect } from 'react'
import { Calendar, Clock, FileText, BookOpen, Presentation, ClipboardCheck, AlertCircle } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { directoryApi } from '../services/api'

const typeIcons = { deadline: Clock, meeting: Calendar, phase: FileText, exam: BookOpen, other: AlertCircle }
const typeColors = { deadline: 'bg-red-100 text-red-600', meeting: 'bg-blue-100 text-blue-600', phase: 'bg-purple-100 text-purple-600', exam: 'bg-yellow-100 text-yellow-600', other: 'bg-gray-100 text-gray-600' }
const typeLabels = { deadline: 'Vencimiento', meeting: 'Reunión', phase: 'Fase', exam: 'Evaluación', other: 'Otro' }

const defaultEventos = [
  { id: 1, title: 'Inicio de Matrícula 2025-I', event_date: '2025-03-01', type: 'deadline', description: 'Periodo de matrícula regular' },
  { id: 2, title: 'Fin de Matrícula 2025-I', event_date: '2025-03-15', type: 'deadline', description: 'Cierre de matrícula' },
  { id: 3, title: 'Inicio de Clases 2025-I', event_date: '2025-03-17', type: 'exam', description: 'Inicio del semestre académico' },
  { id: 4, title: 'Semana de Exámenes Parciales', event_date: '2025-05-05', type: 'exam', description: 'Evaluaciones parciales' },
  { id: 5, title: 'Presentación Plan de Tesis', event_date: '2025-06-01', type: 'phase', description: 'Fecha límite para Fase I' },
  { id: 6, title: 'Fin de Clases 2025-I', event_date: '2025-07-19', type: 'exam', description: 'Fin del semestre académico' },
]

function Cronograma() {
  const [eventos, setEventos] = useState(defaultEventos)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    directoryApi.getEventos()
      .then(d => { if (d.eventos?.length) setEventos(d.eventos); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = filter ? eventos.filter(e => e.type === filter) : eventos

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-6">
          <Calendar className="w-8 h-8 text-blue-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Cronograma</h1>
            <p className="text-sm text-gray-500">Calendario académico y fechas importantes</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          <button onClick={() => setFilter('')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${!filter ? 'bg-blue-900 text-white' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}>Todos</button>
          {['deadline', 'meeting', 'phase', 'exam'].map(t => (
            <button key={t} onClick={() => setFilter(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filter === t ? 'bg-blue-900 text-white' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}>{typeLabels[t]}</button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Cargando...</div>
        ) : (
          <div className="space-y-3">
            {filtered.map(e => {
              const Icon = typeIcons[e.type] || AlertCircle
              const color = typeColors[e.type] || 'bg-gray-100 text-gray-600'
              const date = new Date(e.event_date)
              const diff = Math.ceil((date - new Date()) / (1000 * 60 * 60 * 24))
              return (
                <div key={e.id} className="bg-white rounded-xl shadow-sm p-4 flex items-start gap-4 hover:shadow-md transition">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-800">{e.title}</h3>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${diff < 0 ? 'bg-red-100 text-red-700' : diff <= 7 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                        {diff < 0 ? `${Math.abs(diff)} días atrás` : diff === 0 ? 'Hoy' : `Faltan ${diff} días`}
                      </span>
                    </div>
                    {e.description && <p className="text-sm text-gray-500 mt-1">{e.description}</p>}
                    <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                      <Calendar size={12} /> {date.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                  </div>
                </div>
              )
            })}
            {filtered.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No hay eventos para mostrar</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Cronograma
