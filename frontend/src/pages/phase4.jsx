import { useState } from 'react'
import {
  Presentation, CheckCircle, Clock, AlertCircle, ArrowRight,
  Shield, Users, Eye, RotateCcw, Mail, Award, FileText, ThumbsUp,
  BookOpen, UserCheck, Camera
} from 'lucide-react'
import Sidebar from '../components/Sidebar'

const steps = [
  { step: 1, label: 'Notificación para Sustentación', icon: Mail, area: 'Facultad',
    desc: 'Recibidos los informes favorables de los jurados dictaminadores, se notifica al interesado para que presente su solicitud indicando fecha y hora propuestas.',
    status: 'pending', date: 'Pendiente', doc: 'Notificación',
    deadline: 'Hasta 6 meses (pregrado) / 1 año (posgrado)' },
  { step: 2, label: 'Designación de Jurados Examinadores', icon: Users, area: 'Facultad',
    desc: 'Emite la resolución designando a los tres (3) jurados examinadores. Mínimo 3 docentes UPT; 2 de ellos deben haber sido dictaminadores de la tesis.',
    status: 'pending', date: 'Pendiente', doc: 'Resolución de designación' },
  { step: 3, label: 'Asignación de Cargos', icon: Shield, area: 'Jurado Examinador',
    desc: 'Se designa Presidente, Secretario y Vocal según categoría, grado académico y antigüedad.',
    status: 'pending', date: 'Pendiente', doc: 'Asignación de cargos' },
  { step: 4, label: 'Acto de Sustentación', icon: Presentation, area: 'Jurado Examinador',
    desc: 'Se realiza el acto de sustentación pública. Previa deliberación, se otorga la calificación.',
    status: 'pending', date: 'Pendiente', doc: 'Acta de sustentación' },
  { step: 5, label: '¿Aprobado?', icon: ThumbsUp, area: 'Jurado Examinador',
    desc: 'Calificaciones: Desaprobado / Aprobado por mayoría / Aprobado por unanimidad / Aprobado por unanimidad con felicitación pública.',
    status: 'pending', date: 'Pendiente', doc: 'Calificación nominativa' },
  { step: 6, label: '¿2da Oportunidad?', icon: RotateCcw, area: 'Estudiante',
    desc: 'Si es desaprobado, puede acceder a una segunda oportunidad con el mismo trabajo. Plazo: 3 meses consecutivos. Si pasa ese tiempo, debe presentar un nuevo trabajo.',
    status: 'pending', date: 'Pendiente', doc: 'Solicitud de 2da oportunidad' },
  { step: 7, label: 'Elevación de Expediente', icon: Award, area: 'Decano / Director',
    desc: 'Con la aprobación, se eleva el expediente para el otorgamiento del grado o título al Consejo Universitario.',
    status: 'pending', date: 'Pendiente', doc: 'Expediente de aprobación' },
  { step: 8, label: 'Registro Único', icon: BookOpen, area: 'Secretaría General',
    desc: 'Se consigna en el Libro de Grados y Títulos con numeración correlativa.',
    status: 'pending', date: 'Pendiente', doc: 'Libro de Grados y Títulos' },
  { step: 9, label: 'Entrega de Diploma', icon: Award, area: 'Secretaría General',
    desc: 'Entrega del diploma y ceremonia de colación. Requiere 2 fotos tamaño pasaporte, fondo blanco, traje formal, a color.',
    status: 'pending', date: 'Pendiente', doc: 'Diploma + Acta de juramentación',
    extra: 'Incluye el acto de juramentación del titulado (Art. 34°)' },
]

function Phase4() {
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
          <h1 className="text-2xl font-bold text-gray-800">Fase IV: Acto de Sustentación</h1>
          <p className="text-sm text-gray-500">
            Desde la notificación para sustentación hasta la entrega del diploma y título profesional
          </p>
        </header>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-purple-500">
              <Presentation className="w-6 h-6 text-purple-600 mb-2" />
              <p className="text-sm text-gray-500">Avance</p>
              <p className="text-2xl font-bold text-gray-800">
                {total > 0 ? Math.round((completed / total) * 100) : 0}%
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500">
              <Users className="w-6 h-6 text-blue-600 mb-2" />
              <p className="text-sm text-gray-500">Jurados</p>
              <p className="text-2xl font-bold text-blue-600">3</p>
              <p className="text-xs text-gray-400">Jurados Examinadores</p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-yellow-500">
              <Clock className="w-6 h-6 text-yellow-600 mb-2" />
              <p className="text-sm text-gray-500">Plazo Máximo</p>
              <p className="text-2xl font-bold text-yellow-600">6 meses</p>
              <p className="text-xs text-gray-400">Pregrado</p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-green-500">
              <Award className="w-6 h-6 text-green-600 mb-2" />
              <p className="text-sm text-gray-500">Resultado Final</p>
              <p className="text-lg font-bold text-green-600">Título Profesional</p>
              <p className="text-xs text-gray-400">+ Grado Académico</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-4 flex items-start gap-3">
            <Award className="w-5 h-5 text-purple-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-purple-900">Calificaciones posibles (Art. 28°)</p>
              <div className="flex gap-2 mt-1 flex-wrap">
                <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded">Desaprobado</span>
                <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">Aprobado por mayoría</span>
                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">Aprobado por unanimidad</span>
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">Unanimidad con felicitación pública</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-6">Flujo del Proceso - Fase IV</h2>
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
                          {s.extra && (
                            <div className="flex items-center gap-2 text-xs">
                              <AlertCircle size={12} className="text-gray-400" />
                              <span className="text-gray-500">{s.extra}</span>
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

export default Phase4
