import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { FileText, BookOpen, ClipboardCheck, Presentation, CheckCircle, Clock, AlertCircle, ArrowRight, Bell, Activity, TrendingUp, Calendar, Bot, Briefcase, Award, GraduationCap, User, Eye } from 'lucide-react'
import Sidebar from '../components/Sidebar'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const phaseIcons = { 1: FileText, 2: BookOpen, 3: ClipboardCheck, 4: Presentation }
const phaseColors = { 1: 'blue', 2: 'green', 3: 'yellow', 4: 'purple' }
const phaseTitles = { 1: 'Plan de Tesis', 2: 'Desarrollo de Tesis', 3: 'Dictamen', 4: 'Sustentación' }
const phaseDescs = { 1: 'Elaboración y aprobación del plan', 2: 'Asesoramiento y desarrollo', 3: 'Evaluación por 2 jurados', 4: 'Acto de sustentación pública' }
const phaseDeadlines = { 1: '3 meses', 2: '1 año', 3: '15 días', 4: '6 meses' }

const timeline = [
  { label: 'Ingreso', icon: User, date: '2024-I' },
  { label: 'Cursos', icon: BookOpen, date: '2024-I → 2026-I' },
  { label: 'Prácticas Preprof.', icon: Briefcase, date: 'En proceso' },
  { label: 'Prácticas Prof.', icon: Award, date: 'Pendiente' },
  { label: 'Tesis Fase I', icon: FileText, date: '—' },
  { label: 'Tesis Fase II', icon: BookOpen, date: '—' },
  { label: 'Tesis Fase III', icon: ClipboardCheck, date: '—' },
  { label: 'Sustentación', icon: Presentation, date: '—' },
  { label: 'Bachiller', icon: GraduationCap, date: '—' },
  { label: 'Título Prof.', icon: Award, date: '—' },
]

const statusConfig = {
  completed: { border: 'border-green-500' },
  'in-progress': { border: 'border-yellow-500' },
  available: { border: 'border-blue-500' },
  locked: { border: 'border-gray-300' },
}

function Dashboard() {
  const [user, setUser] = useState(null)
  const [fases, setFases] = useState([])
  const [observations, setObservations] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || 'null')
    setUser(u)
    loadFases()
  }, [])

  const loadFases = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('user') || 'null')?.token
      const res = await fetch(`${API_URL}/fases`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      const data = await res.json()
      setFases(data.fases || [])

      const obsRes = await fetch(`${API_URL}/admin/observaciones?userId=${user?.id || ''}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      const obsData = await obsRes.json()
      setObservations(obsData?.observaciones?.length || 0)
    } catch (err) {
      console.error('Error loading data:', err)
    } finally {
      setLoading(false)
    }
  }

  const completedCount = fases.filter(f => f.status === 'completed').length
  const activeFase = fases.find(f => f.status === 'in-progress')
  const totalProgress = fases.length > 0
    ? Math.round(fases.reduce((a, f) => a + f.progress, 0) / fases.length)
    : 0

  const allFases = [1, 2, 3, 4].map(num => {
    const dbFase = fases.find(f => f.fase === num)
    return {
      number: num, title: phaseTitles[num], icon: phaseIcons[num], color: phaseColors[num],
      desc: phaseDescs[num], deadline: phaseDeadlines[num],
      status: dbFase?.status || 'locked', progress: dbFase?.progress || 0, link: `/fase-${num}`,
    }
  })

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <header className="bg-white border-b px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-sm text-gray-500">Bienvenido, {user?.nombres || 'Usuario'} {user?.apellidos || ''}</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-gray-100 rounded-lg">
              <Bell size={20} className="text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="w-9 h-9 bg-blue-900 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {user?.nombres?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Fase Activa</p>
                  <p className="text-3xl font-bold text-gray-800">
                    {activeFase ? `Fase ${activeFase.fase}` : 'Ninguna'}
                  </p>
                </div>
                <Clock className="w-10 h-10 text-yellow-500" />
              </div>
              <p className="text-xs text-gray-400 mt-2">{activeFase ? phaseTitles[activeFase.fase] : 'Sin fase activa'}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Fases Completadas</p>
                  <p className="text-3xl font-bold text-gray-800">{completedCount}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-blue-500" />
              </div>
              <p className="text-xs text-gray-400 mt-2">de 4 fases totales</p>
            </div>
            <div className={`bg-white p-6 rounded-xl shadow-sm border-l-4 ${observations > 0 ? 'border-red-500' : 'border-gray-300'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Observaciones</p>
                  <p className={`text-3xl font-bold ${observations > 0 ? 'text-red-500' : 'text-gray-800'}`}>
                    {observations}
                  </p>
                </div>
                <Eye className={`w-10 h-10 ${observations > 0 ? 'text-red-500' : 'text-gray-400'}`} />
              </div>
              <p className="text-xs text-gray-400 mt-2">{observations > 0 ? 'Requieren atención' : 'Sin observaciones'}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Progreso General</p>
                  <p className="text-3xl font-bold text-green-600">{totalProgress}%</p>
                </div>
                <TrendingUp className="w-10 h-10 text-green-500" />
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${totalProgress}%` }}></div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-800">Trayectoria Académica</h2>
              <span className="text-xs text-gray-400">Un estudiante, una plataforma, toda su vida académica</span>
            </div>
            <div className="flex items-start gap-1 overflow-x-auto pb-4">
              {timeline.map((step, index) => {
                const Icon = step.icon
                return (
                  <div key={index} className="flex items-start min-w-[130px]">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-300 text-white shadow-sm">
                        <Icon size={18} />
                      </div>
                      {index < timeline.length - 1 && <div className="w-full h-0.5 mt-5 border-t-2 border-dashed border-gray-300"></div>}
                    </div>
                    <div className="ml-3 mt-1">
                      <p className="text-sm font-semibold text-gray-800 whitespace-nowrap">{step.label}</p>
                      <p className="text-xs text-gray-500">{step.date}</p>
                    </div>
                    {index < timeline.length - 1 && <ArrowRight size={16} className="text-gray-300 mt-3 mx-1" />}
                  </div>
                )
              })}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-4">Mis Fases de Tesis</h2>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Cargando fases...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {allFases.map((phase) => {
                  const Icon = phase.icon
                  const isLocked = phase.status === 'locked'
                  return (
                    <Link key={phase.number} to={phase.link} className={`bg-white p-6 rounded-xl shadow-sm border-t-4 ${statusConfig[phase.status]?.border || 'border-gray-300'} ${isLocked ? 'opacity-60 cursor-not-allowed' : 'hover:shadow-md transition-all'}`} onClick={(e) => isLocked && e.preventDefault()}>
                      <div className="flex items-center justify-between mb-4">
                        <Icon className={`w-8 h-8 text-${phase.color}-600`} />
                        {isLocked && <Clock className="w-4 h-4 text-gray-400" />}
                        {phase.status === 'in-progress' && <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">En curso</span>}
                        {phase.status === 'completed' && <CheckCircle className="w-4 h-4 text-green-500" />}
                      </div>
                      <h3 className="font-bold text-gray-800 mb-1">Fase {phase.number}</h3>
                      <p className="text-sm font-semibold text-gray-700 mb-1">{phase.title}</p>
                      <p className="text-xs text-gray-500 mb-3">{phase.desc}</p>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div className={`bg-${phase.color}-500 h-1.5 rounded-full`} style={{ width: `${phase.progress}%` }}></div>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xs text-gray-500">{phase.progress}%</span>
                        <span className="text-xs text-gray-400">{phase.deadline}</span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Notificaciones</h2>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-600"><Bell size={16} /></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">Bienvenido a UNIVERSE EPIS</p>
                    <p className="text-xs text-gray-400 mt-0.5">Hoy</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-900 to-blue-950 p-6 rounded-xl shadow-sm text-white">
              <Bot className="w-10 h-10 mb-3 text-blue-300" />
              <h3 className="text-lg font-bold mb-2">Asistente EPIS</h3>
              <p className="text-sm text-blue-200 mb-4">Pregunta sobre tu trámite, normativa o documentos</p>
              <Link to="/asistente" className="block text-center text-sm bg-white text-blue-900 rounded-lg py-2.5 font-semibold hover:bg-blue-50 transition">Abrir Asistente IA</Link>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Actividad Reciente</h2>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Activity size={14} className="text-blue-500" />
              <span>Iniciaste sesión en UNIVERSE EPIS</span>
              <span className="text-xs text-gray-400 ml-auto">Hoy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
