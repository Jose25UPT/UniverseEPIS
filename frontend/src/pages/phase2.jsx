import { useState } from 'react'
import {
  BookOpen, CheckCircle, Clock, AlertCircle, ArrowRight,
  Shield, Users, PenTool, Mail, Award, FileText
} from 'lucide-react'
import Sidebar from '../components/Sidebar'

const steps = [
  { step: 1, label: 'Inicio de Trámite Fase II', icon: FileText, area: 'Estudiante',
    desc: 'Accede a mesa de partes virtual. Adjunta la boleta de pago de Fase II.',
    status: 'pending', date: 'Pendiente', doc: 'Boleta de pago Fase II' },
  { step: 2, label: 'Recepción y Derivación', icon: Shield, area: 'Decano de Facultad',
    desc: 'Recepciona y deriva la solicitud de trámite de la Fase II.',
    status: 'pending', date: 'Pendiente', doc: 'Solicitud derivada' },
  { step: 3, label: 'Notificación de Inicio', icon: Mail, area: 'Coord. Investigación',
    desc: 'Notifica al asesor y registra el inicio oficial de la Fase II.',
    status: 'pending', date: 'Pendiente', doc: 'Notificación de inicio' },
  { step: 4, label: 'Asesoramiento y Desarrollo', icon: PenTool, area: 'Estudiante + Asesor',
    desc: 'Desarrolla la tesis con el asesor asignado.',
    status: 'pending', date: 'Pendiente', doc: 'Tesis en desarrollo',
    deadline: '1 año calendario' },
  { step: 5, label: '¿Solicita Ampliación?', icon: AlertCircle, area: 'Estudiante',
    desc: 'Si solicita ampliación, se emite resolución. Si no, continúa el flujo.',
    status: 'pending', date: 'Pendiente', doc: 'Solicitud de ampliación (opcional)' },
  { step: 6, label: 'Solicitud de Ampliación', icon: FileText, area: 'Estudiante',
    desc: 'Remite informe del asesor y solicita ampliación antes del término del plazo.',
    status: 'pending', date: 'Pendiente', doc: 'Informe del asesor' },
  { step: 7, label: 'Resolución de Ampliación', icon: Award, area: 'Decano de Facultad',
    desc: 'Emite la Resolución de Ampliación de Asesoramiento.',
    status: 'pending', date: 'Pendiente', doc: 'Resolución de ampliación' },
  { step: 8, label: 'Desarrollo Continuado', icon: PenTool, area: 'Estudiante + Asesor',
    desc: 'Continúa el desarrollo de la tesis con el plazo ampliado.',
    status: 'pending', date: 'Pendiente', doc: 'Tesis en desarrollo',
    deadline: '3 meses adicionales' },
  { step: 9, label: 'Informe de Culminación', icon: CheckCircle, area: 'Asesor',
    desc: 'Emite el informe de culminación de asesoramiento de tesis.',
    status: 'pending', date: 'Pendiente', doc: 'Formato de informe de culminación' },
]

function Phase2() {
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
          <h1 className="text-2xl font-bold text-gray-800">Fase II: Asesoramiento y Desarrollo de la Tesis</h1>
          <p className="text-sm text-gray-500">
            Desde el inicio del trámite de Fase II hasta el informe de culminación de asesoramiento
          </p>
        </header>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-green-500">
              <BookOpen className="w-6 h-6 text-green-600 mb-2" />
              <p className="text-sm text-gray-500">Avance</p>
              <p className="text-2xl font-bold text-gray-800">
                {total > 0 ? Math.round((completed / total) * 100) : 0}%
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-yellow-500">
              <Clock className="w-6 h-6 text-yellow-600 mb-2" />
              <p className="text-sm text-gray-500">Plazo Máximo</p>
              <p className="text-2xl font-bold text-yellow-600">1 año</p>
              <p className="text-xs text-gray-400">+3 meses ampliación</p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-purple-500">
              <FileText className="w-6 h-6 text-purple-600 mb-2" />
              <p className="text-sm text-gray-500">Documento Final</p>
              <p className="text-lg font-bold text-purple-600">Informe de Culminación</p>
              <p className="text-xs text-gray-400">Emitido por el asesor</p>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-yellow-900">Nota importante</p>
              <p className="text-xs text-yellow-700">
                Puedes solicitar cambio de título de tesis (adjuntando informe del asesor) o cambio de asesor
                en cualquier momento del proceso. Ambos se aprueban con resolución y se notifica a los interesados.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-6">Flujo del Proceso - Fase II</h2>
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

export default Phase2
