import { useState } from 'react'
import {
  ClipboardCheck, CheckCircle, Clock, AlertCircle, ArrowRight,
  Shield, Users, Eye, RotateCcw, Mail, Award, FileText, ThumbsUp
} from 'lucide-react'
import Sidebar from '../components/Sidebar'

const steps = [
  { step: 1, label: 'Inicio de Trámite Fase III', icon: FileText, area: 'Estudiante',
    desc: 'Accede a mesa de partes virtual. Adjunta la boleta de pago de Fase III.',
    status: 'pending', date: 'Pendiente', doc: 'Boleta de pago Fase III' },
  { step: 2, label: 'Recepción y Derivación', icon: Shield, area: 'Decano de Facultad',
    desc: 'Recepciona y deriva la solicitud de trámite de la Fase III.',
    status: 'pending', date: 'Pendiente', doc: 'Solicitud derivada' },
  { step: 3, label: 'Propuesta de Jurados Dictaminadores', icon: Users, area: 'Director de Escuela',
    desc: 'Propone dos (2) Jurados Dictaminadores para evaluar la tesis.',
    status: 'pending', date: 'Pendiente', doc: 'Propuesta de jurados' },
  { step: 4, label: 'Autorización de Resolución', icon: Shield, area: 'Decano de Facultad',
    desc: 'Autoriza la elaboración de la resolución de designación.',
    status: 'pending', date: 'Pendiente', doc: 'Autorización' },
  { step: 5, label: 'Emisión de Resolución', icon: FileText, area: 'Secretaría Académica',
    desc: 'Elabora la Resolución de designación de Jurado Dictaminador.',
    status: 'pending', date: 'Pendiente', doc: 'Resolución de designación' },
  { step: 6, label: 'Notificación', icon: Mail, area: 'Coord. Investigación',
    desc: 'Notifica al jurado dictaminador y al interesado la designación.',
    status: 'pending', date: 'Pendiente', doc: 'Notificación' },
  { step: 7, label: 'Evaluación de la Tesis', icon: Eye, area: 'Jurado Dictaminador',
    desc: 'Evalúa la tesis según el formato oficial.',
    status: 'pending', date: 'Pendiente', doc: 'Evaluación oficial',
    deadline: '15 días hábiles' },
  { step: 8, label: '¿Conformidad del Jurado?', icon: ThumbsUp, area: 'Jurado Dictaminador',
    desc: 'Si es conforme: pasa a emisión del Dictamen. Si no: se notifican observaciones.',
    status: 'pending', date: 'Pendiente', doc: 'Conformidad / Observaciones' },
  { step: 9, label: 'Notificación de Observaciones', icon: Mail, area: 'Coord. Investigación',
    desc: 'Notifica al interesado las observaciones del jurado.',
    status: 'pending', date: 'Pendiente', doc: 'Observaciones notificadas' },
  { step: 10, label: 'Levantamiento de Observaciones', icon: RotateCcw, area: 'Estudiante',
    desc: 'Realiza el levantamiento de observaciones señaladas por el jurado.',
    status: 'pending', date: 'Pendiente', doc: 'Tesis corregida' },
  { step: 11, label: 'Revisión de Levantamiento', icon: Eye, area: 'Jurado Dictaminador',
    desc: 'Revisa el levantamiento de observaciones.',
    status: 'pending', date: 'Pendiente', doc: 'Revisión',
    deadline: '15 días hábiles' },
  { step: 12, label: '¿Conformidad Final?', icon: ThumbsUp, area: 'Jurado Dictaminador',
    desc: 'Si es conforme: pasa al Dictamen. Si no: el trámite se detiene.',
    status: 'pending', date: 'Pendiente', doc: 'Conformidad / Detención' },
  { step: 13, label: 'Emisión del Dictamen', icon: Award, area: 'Jurado Dictaminador',
    desc: 'Emite el Informe de evaluación de la tesis (Dictamen oficial), adjuntando la tesis en su última versión aprobada.',
    status: 'pending', date: 'Pendiente', doc: 'Dictamen + Tesis (última versión)' },
]

function Phase3() {
  const [expandedStep, setExpandedStep] = useState(null)

  const completed = steps.filter(s => s.status === 'completed').length
  const total = steps.length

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
          <h1 className="text-2xl font-bold text-gray-800">Fase III: Dictamen de la Tesis</h1>
          <p className="text-sm text-gray-500">
            Desde el inicio del trámite de Fase III hasta la emisión del Dictamen
          </p>
        </header>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-yellow-500">
              <ClipboardCheck className="w-6 h-6 text-yellow-600 mb-2" />
              <p className="text-sm text-gray-500">Avance</p>
              <p className="text-2xl font-bold text-gray-800">
                {total > 0 ? Math.round((completed / total) * 100) : 0}%
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500">
              <Users className="w-6 h-6 text-blue-600 mb-2" />
              <p className="text-sm text-gray-500">Jurados</p>
              <p className="text-2xl font-bold text-blue-600">2</p>
              <p className="text-xs text-gray-400">Jurados Dictaminadores</p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-green-500">
              <Award className="w-6 h-6 text-green-600 mb-2" />
              <p className="text-sm text-gray-500">Documento Final</p>
              <p className="text-lg font-bold text-green-600">Dictamen</p>
              <p className="text-xs text-gray-400">Informe de evaluación oficial</p>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-yellow-900">Plazo de evaluación</p>
              <p className="text-xs text-yellow-700">
                Cada jurado dictaminador tiene 15 días hábiles para la evaluación. 
                Puedes solicitar cambio de jurado si no cumple el plazo de revisión.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-6">Flujo del Proceso - Fase III</h2>
            <div className="relative">
              {steps.map((s, index) => (
                <div key={s.step} className="relative flex gap-4 pb-8 last:pb-0">
                  {index < steps.length - 1 && (
                    <div className={`absolute left-5 top-8 w-0.5 h-full ${getStepLine(s.status)}`}></div>
                  )}
                  <div className="relative z-10 mt-1">{getStepIcon(s.status)}</div>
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
                          }`}>Paso {s.step}</span>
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

export default Phase3
