import { useState } from 'react'
import {
  FileText, CheckCircle, Clock, AlertCircle, ArrowRight,
  User, Shield, Users, PenTool, Eye, ThumbsUp, BookMarked,
  Mail, Award, RotateCcw
} from 'lucide-react'
import Sidebar from '../components/Sidebar'

const steps = [
  { step: 1, label: 'Inicio de Trámite', icon: FileText, area: 'Estudiante',
    desc: 'Accede a mesa de partes virtual. Adjunta el Plan de Tesis y la boleta de pago de Fase I.',
    status: 'completed', date: '12/06/2026', doc: 'Plan de Tesis + Boleta' },
  { step: 2, label: 'Recepción y Derivación', icon: Shield, area: 'Decano de Facultad',
    desc: 'Recepciona y deriva la solicitud de trámite de la Fase I.',
    status: 'completed', date: '13/06/2026', doc: 'Solicitud derivada' },
  { step: 3, label: 'Propuesta de Asesor', icon: Users, area: 'Director de Escuela',
    desc: 'Propone la designación de asesor para el plan de tesis.',
    status: 'completed', date: '14/06/2026', doc: 'Propuesta de asesor' },
  { step: 4, label: 'Autorización de Resolución', icon: Shield, area: 'Decano de Facultad',
    desc: 'Autoriza la elaboración de la Resolución de designación de asesor.',
    status: 'completed', date: '15/06/2026', doc: 'Autorización' },
  { step: 5, label: 'Emisión de Resolución', icon: FileText, area: 'Secretaría Académica',
    desc: 'Elabora la Resolución de designación de asesor.',
    status: 'completed', date: '16/06/2026', doc: 'Resolución de designación' },
  { step: 6, label: 'Notificación', icon: Mail, area: 'Coord. Investigación',
    desc: 'Notifica al interesado y al asesor la designación oficial.',
    status: 'completed', date: '17/06/2026', doc: 'Notificación' },
  { step: 7, label: 'Asesoramiento del Plan', icon: PenTool, area: 'Estudiante + Asesor',
    desc: 'Desarrolla el Plan de Tesis con el asesor asignado.',
    status: 'in-progress', date: 'En curso (3 meses)', doc: 'Plan de Tesis',
    deadline: '3 meses calendario (+1 mes ampliación)' },
  { step: 8, label: 'Comunicación de Culminación', icon: CheckCircle, area: 'Coord. Investigación',
    desc: 'Comunica a Dirección de Escuela la conformidad de culminación de asesoramiento.',
    status: 'pending', date: 'Pendiente', doc: 'Informe de conformidad' },
  { step: 9, label: 'Propuesta de Jurado Evaluador', icon: Users, area: 'Director de Escuela',
    desc: 'Propone 1 Jurado Evaluador para evaluar el plan de tesis.',
    status: 'pending', date: 'Pendiente', doc: 'Propuesta de jurado' },
  { step: 10, label: 'Autorización de Jurado', icon: Shield, area: 'Decano de Facultad',
    desc: 'Autoriza la elaboración de la Resolución de designación de Jurado Evaluador.',
    status: 'pending', date: 'Pendiente', doc: 'Autorización' },
  { step: 11, label: 'Notificación a Jurado', icon: Mail, area: 'Coord. Investigación',
    desc: 'Notifica al interesado y al jurado evaluador la designación.',
    status: 'pending', date: 'Pendiente', doc: 'Notificación' },
  { step: 12, label: 'Evaluación del Plan', icon: Eye, area: 'Jurado Evaluador',
    desc: 'Evalúa el plan de tesis según la "Ficha de Evaluación de plan de tesis".',
    status: 'pending', date: 'Pendiente', doc: 'Ficha de Evaluación',
    deadline: '15 días hábiles' },
  { step: 13, label: '¿Conformidad del Jurado?', icon: ThumbsUp, area: 'Jurado Evaluador',
    desc: 'Si es conforme: envía informe de conformidad. Si no: envía observaciones.',
    status: 'pending', date: 'Pendiente', doc: 'Informe de conformidad / Observaciones' },
  { step: 14, label: '1er Levantamiento', icon: RotateCcw, area: 'Estudiante',
    desc: 'Realiza el primer levantamiento de observaciones.',
    status: 'pending', date: 'Pendiente', doc: 'Plan corregido' },
  { step: 15, label: 'Revisión 1er Levantamiento', icon: Eye, area: 'Jurado Evaluador',
    desc: 'Revisa el levantamiento y decide conformidad.',
    status: 'pending', date: 'Pendiente', doc: 'Conformidad / No conformidad',
    deadline: '15 días hábiles' },
  { step: 16, label: '¿2do Levantamiento?', icon: RotateCcw, area: 'Estudiante',
    desc: 'Si no hay conformidad, se realiza un segundo levantamiento.',
    status: 'pending', date: 'Pendiente', doc: 'Plan corregido 2da versión',
    deadline: '15 días hábiles' },
  { step: 17, label: 'Revisión 2do Levantamiento', icon: Eye, area: 'Jurado Evaluador',
    desc: 'Revisa el 2do levantamiento y decide conformidad final.',
    status: 'pending', date: 'Pendiente', doc: 'Conformidad final' },
  { step: 18, label: 'Informe de Conformidad', icon: CheckCircle, area: 'Jurado Evaluador',
    desc: 'Envía el Informe de conformidad del plan de tesis.',
    status: 'pending', date: 'Pendiente', doc: 'Informe de conformidad' },
  { step: 19, label: 'Resolución de Aprobación', icon: Award, area: 'Decano de Facultad',
    desc: 'Autoriza la Resolución de aprobación e inscripción del plan de tesis.',
    status: 'pending', date: 'Pendiente', doc: 'Resolución de aprobación' },
  { step: 20, label: 'Notificación Final', icon: Mail, area: 'Coord. Investigación',
    desc: 'Notifica al interesado la Resolución de aprobación del plan de tesis. ¡Fase I completada!',
    status: 'pending', date: 'Pendiente', doc: 'Resolución notificada' },
]

function Phase1() {
  const [expandedStep, setExpandedStep] = useState(null)

  const completed = steps.filter(s => s.status === 'completed').length
  const inProgress = steps.filter(s => s.status === 'in-progress').length
  const total = steps.length
  const percentage = Math.round((completed / total) * 100)

  const getStepIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
      case 'in-progress': return <Clock className="w-5 h-5 text-yellow-500 shrink-0 animate-pulse" />
      default: return <AlertCircle className="w-5 h-5 text-gray-300 shrink-0" />
    }
  }

  const getStepLine = (status) => {
    if (status === 'completed') return 'bg-green-500'
    if (status === 'in-progress') return 'bg-yellow-500'
    return 'bg-gray-200'
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <header className="bg-white border-b px-8 py-4 sticky top-0 z-10">
          <h1 className="text-2xl font-bold text-gray-800">Fase I: Plan de Tesis</h1>
          <p className="text-sm text-gray-500">
            Desde el inicio del trámite hasta la Resolución de aprobación e inscripción del plan de tesis
          </p>
        </header>

        <div className="p-8 space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500">
              <FileText className="w-6 h-6 text-blue-600 mb-2" />
              <p className="text-sm text-gray-500">Avance Total</p>
              <p className="text-2xl font-bold text-gray-800">{percentage}%</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${percentage}%` }}></div>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-green-500">
              <CheckCircle className="w-6 h-6 text-green-600 mb-2" />
              <p className="text-sm text-gray-500">Completados</p>
              <p className="text-2xl font-bold text-green-600">{completed}</p>
              <p className="text-xs text-gray-400 mt-1">de {total} pasos</p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-yellow-500">
              <Clock className="w-6 h-6 text-yellow-600 mb-2" />
              <p className="text-sm text-gray-500">En Proceso</p>
              <p className="text-2xl font-bold text-yellow-600">{inProgress}</p>
              <p className="text-xs text-gray-400 mt-1">paso activo</p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-purple-500">
              <AlertCircle className="w-6 h-6 text-purple-600 mb-2" />
              <p className="text-sm text-gray-500">Plazo Estimado</p>
              <p className="text-2xl font-bold text-purple-600">3 meses</p>
              <p className="text-xs text-gray-400 mt-1">+1 mes ampliación</p>
            </div>
          </div>

          {/* Info Banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-blue-900">Resolución N° 313-2024-UPT-CU</p>
              <p className="text-xs text-blue-700">
                Reglamento para Optar Grados Académicos y Títulos Profesionales. 
                Plazo plan de tesis: 3 meses (+1 mes de ampliación). Evaluación del jurado: 15 días hábiles.
              </p>
            </div>
          </div>

          {/* Flow Steps */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-6">Flujo del Proceso - Fase I</h2>
            <div className="relative">
              {steps.map((s, index) => (
                <div key={s.step} className="relative flex gap-4 pb-8 last:pb-0">
                  {/* Linea conectora */}
                  {index < steps.length - 1 && (
                    <div className={`absolute left-5 top-8 w-0.5 h-full ${getStepLine(s.status)} -z-0`}></div>
                  )}
                  
                  {/* Icono del paso */}
                  <div className="relative z-10 mt-1">
                    {getStepIcon(s.status)}
                  </div>

                  {/* Contenido del paso */}
                  <div className="flex-1 min-w-0">
                    <div
                      className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition cursor-pointer border border-gray-100"
                      onClick={() => setExpandedStep(expandedStep === s.step ? null : s.step)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                            s.status === 'completed' ? 'bg-green-100 text-green-700' :
                            s.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-500'
                          }`}>
                            Paso {s.step}
                          </span>
                          <span className="text-xs text-gray-400">{s.area}</span>
                        </div>
                        <ArrowRight size={14} className={`text-gray-400 transition ${expandedStep === s.step ? 'rotate-90' : ''}`} />
                      </div>
                      <h3 className="font-semibold text-gray-800 mt-2">{s.label}</h3>
                      <p className="text-sm text-gray-600 mt-1">{s.desc}</p>
                      
                      {expandedStep === s.step && (
                        <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                          <div className="flex items-center gap-2 text-xs">
                            <FileText size={12} className="text-gray-400" />
                            <span className="text-gray-500">Documento: </span>
                            <span className="text-gray-700 font-medium">{s.doc}</span>
                          </div>
                          {s.deadline && (
                            <div className="flex items-center gap-2 text-xs">
                              <Clock size={12} className="text-gray-400" />
                              <span className="text-gray-500">Plazo: </span>
                              <span className="text-yellow-700 font-medium">{s.deadline}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-xs">
                            <CalendarIcon size={12} className="text-gray-400" />
                            <span className="text-gray-500">Estado: </span>
                            <span className={`font-medium ${
                              s.status === 'completed' ? 'text-green-600' :
                              s.status === 'in-progress' ? 'text-yellow-600' : 'text-gray-500'
                            }`}>
                              {s.status === 'completed' ? `Completado (${s.date})` :
                               s.status === 'in-progress' ? `En proceso - ${s.date}` : 'Pendiente'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function CalendarIcon(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  )
}

export default Phase1
