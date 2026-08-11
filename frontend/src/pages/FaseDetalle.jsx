import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FileText, CheckCircle, Clock, AlertCircle, ArrowRight, Eye, XCircle, User, Shield, Users, PenTool, ThumbsUp, Mail, Award, RotateCcw } from 'lucide-react'
import Sidebar from '../components/Sidebar'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const phaseInfo = {
  1: {
    title: 'Fase I: Plan de Tesis',
    desc: 'Desde el inicio del trámite hasta la Resolución de aprobación e inscripción del plan de tesis',
    icon: FileText,
    color: 'blue',
    plazos: '3 meses (+1 mes ampliación)',
    resolucion: 'Resolución N° 313-2024-UPT-CU',
  },
  2: {
    title: 'Fase II: Asesoramiento y Desarrollo de la Tesis',
    desc: 'Desde el inicio del trámite de Fase II hasta el informe de culminación de asesoramiento',
    icon: FileText,
    color: 'green',
    plazos: '1 año (+3 meses ampliación)',
    resolucion: 'Resolución N° 313-2024-UPT-CU',
  },
  3: {
    title: 'Fase III: Dictamen de la Tesis',
    desc: 'Desde el inicio del trámite de Fase III hasta la emisión del Dictamen',
    icon: FileText,
    color: 'yellow',
    plazos: '15 días hábiles por jurado',
    resolucion: 'Resolución N° 313-2024-UPT-CU',
  },
  4: {
    title: 'Fase IV: Acto de Sustentación',
    desc: 'Desde la notificación para sustentación hasta la entrega del diploma y título profesional',
    icon: FileText,
    color: 'purple',
    plazos: 'Hasta 6 meses (pregrado)',
    resolucion: 'Resolución N° 313-2024-UPT-CU',
  },
}

const defaultSteps = {
  1: [
    { step: 1, label: 'Inicio de Trámite', area: 'Estudiante', desc: 'Accede a mesa de partes virtual. Adjunta el Plan de Tesis y la boleta de pago de Fase I.', status: 'pending', doc: 'Plan de Tesis + Boleta' },
    { step: 2, label: 'Recepción y Derivación', area: 'Decano de Facultad', desc: 'Recepciona y deriva la solicitud de trámite de la Fase I.', status: 'pending', doc: 'Solicitud derivada' },
    { step: 3, label: 'Propuesta de Asesor', area: 'Director de Escuela', desc: 'Propone la designación de asesor para el plan de tesis.', status: 'pending', doc: 'Propuesta de asesor' },
    { step: 4, label: 'Autorización de Resolución', area: 'Decano de Facultad', desc: 'Autoriza la elaboración de la Resolución de designación de asesor.', status: 'pending', doc: 'Autorización' },
    { step: 5, label: 'Emisión de Resolución', area: 'Secretaría Académica', desc: 'Elabora la Resolución de designación de asesor.', status: 'pending', doc: 'Resolución de designación' },
    { step: 6, label: 'Notificación', area: 'Coord. Investigación', desc: 'Notifica al interesado y al asesor la designación oficial.', status: 'pending', doc: 'Notificación' },
    { step: 7, label: 'Asesoramiento del Plan', area: 'Estudiante + Asesor', desc: 'Desarrolla el Plan de Tesis con el asesor asignado.', status: 'pending', doc: 'Plan de Tesis' },
    { step: 8, label: 'Comunicación de Culminación', area: 'Coord. Investigación', desc: 'Comunica a Dirección de Escuela la conformidad de culminación de asesoramiento.', status: 'pending', doc: 'Informe de conformidad' },
    { step: 9, label: 'Propuesta de Jurado Evaluador', area: 'Director de Escuela', desc: 'Propone 1 Jurado Evaluador para evaluar el plan de tesis.', status: 'pending', doc: 'Propuesta de jurado' },
    { step: 10, label: 'Autorización de Jurado', area: 'Decano de Facultad', desc: 'Autoriza la elaboración de la Resolución de designación de Jurado Evaluador.', status: 'pending', doc: 'Autorización' },
    { step: 11, label: 'Notificación a Jurado', area: 'Coord. Investigación', desc: 'Notifica al interesado y al jurado evaluador la designación.', status: 'pending', doc: 'Notificación' },
    { step: 12, label: 'Evaluación del Plan', area: 'Jurado Evaluador', desc: 'Evalúa el plan de tesis según la "Ficha de Evaluación de plan de tesis".', status: 'pending', doc: 'Ficha de Evaluación' },
    { step: 13, label: '¿Conformidad del Jurado?', area: 'Jurado Evaluador', desc: 'Si es conforme: envía informe de conformidad. Si no: envía observaciones.', status: 'pending', doc: 'Informe de conformidad / Observaciones' },
    { step: 14, label: '1er Levantamiento', area: 'Estudiante', desc: 'Realiza el primer levantamiento de observaciones.', status: 'pending', doc: 'Plan corregido' },
    { step: 15, label: 'Revisión 1er Levantamiento', area: 'Jurado Evaluador', desc: 'Revisa el levantamiento y decide conformidad.', status: 'pending', doc: 'Conformidad / No conformidad' },
    { step: 16, label: '¿2do Levantamiento?', area: 'Estudiante', desc: 'Si no hay conformidad, se realiza un segundo levantamiento.', status: 'pending', doc: 'Plan corregido 2da versión' },
    { step: 17, label: 'Revisión 2do Levantamiento', area: 'Jurado Evaluador', desc: 'Revisa el 2do levantamiento y decide conformidad final.', status: 'pending', doc: 'Conformidad final' },
    { step: 18, label: 'Informe de Conformidad', area: 'Jurado Evaluador', desc: 'Envía el Informe de conformidad del plan de tesis.', status: 'pending', doc: 'Informe de conformidad' },
    { step: 19, label: 'Resolución de Aprobación', area: 'Decano de Facultad', desc: 'Autoriza la Resolución de aprobación e inscripción del plan de tesis.', status: 'pending', doc: 'Resolución de aprobación' },
    { step: 20, label: 'Notificación Final', area: 'Coord. Investigación', desc: 'Notifica al interesado la Resolución de aprobación del plan de tesis. ¡Fase I completada!', status: 'pending', doc: 'Resolución notificada' },
  ],
  2: [
    { step: 1, label: 'Inicio de Trámite Fase II', area: 'Estudiante', desc: 'Accede a mesa de partes virtual. Adjunta la boleta de pago de Fase II.', status: 'pending', doc: 'Boleta de pago Fase II' },
    { step: 2, label: 'Recepción y Derivación', area: 'Decano de Facultad', desc: 'Recepciona y deriva la solicitud de trámite de la Fase II.', status: 'pending', doc: 'Solicitud derivada' },
    { step: 3, label: 'Notificación de Inicio', area: 'Coord. Investigación', desc: 'Notifica al asesor y registra el inicio oficial de la Fase II.', status: 'pending', doc: 'Notificación de inicio' },
    { step: 4, label: 'Asesoramiento y Desarrollo', area: 'Estudiante + Asesor', desc: 'Desarrolla la tesis con el asesor asignado. Primera etapa de redacción.', status: 'pending', doc: 'Tesis en desarrollo' },
    { step: 5, label: 'Informe de Avance 25%', area: 'Estudiante + Asesor', desc: 'Presenta el informe de avance del 25% de la tesis.', status: 'pending', doc: 'Informe de avance 25%' },
    { step: 6, label: 'Informe de Avance 50%', area: 'Estudiante + Asesor', desc: 'Presenta el informe de avance del 50% de la tesis.', status: 'pending', doc: 'Informe de avance 50%' },
    { step: 7, label: '¿Solicita Ampliación?', area: 'Estudiante', desc: 'Si solicita ampliación, se emite resolución. Si no, continúa el flujo.', status: 'pending', doc: 'Solicitud de ampliación (opcional)' },
    { step: 8, label: 'Solicitud de Ampliación', area: 'Estudiante', desc: 'Remite informe del asesor y solicita ampliación antes del término del plazo.', status: 'pending', doc: 'Informe del asesor' },
    { step: 9, label: 'Resolución de Ampliación', area: 'Decano de Facultad', desc: 'Emite la Resolución de Ampliación de Asesoramiento.', status: 'pending', doc: 'Resolución de ampliación' },
    { step: 10, label: 'Desarrollo Continuado', area: 'Estudiante + Asesor', desc: 'Continúa el desarrollo de la tesis con el plazo ampliado.', status: 'pending', doc: 'Tesis en desarrollo' },
    { step: 11, label: 'Informe de Avance 75%', area: 'Estudiante + Asesor', desc: 'Presenta el informe de avance del 75% de la tesis.', status: 'pending', doc: 'Informe de avance 75%' },
    { step: 12, label: 'Informe de Avance 100%', area: 'Estudiante + Asesor', desc: 'Presenta la versión completa de la tesis para revisión final.', status: 'pending', doc: 'Tesis versión completa' },
    { step: 13, label: 'Revisión Final del Asesor', area: 'Asesor', desc: 'El asesor revisa la versión completa de la tesis.', status: 'pending', doc: 'Revisión final' },
    { step: 14, label: 'Informe de Culminación', area: 'Asesor', desc: 'Emite el informe de culminación de asesoramiento de tesis.', status: 'pending', doc: 'Formato de informe de culminación' },
    { step: 15, label: 'Conformidad de Asesoramiento', area: 'Coord. Investigación', desc: 'Verifica y da conformidad al informe de culminación presentado.', status: 'pending', doc: 'Conformidad de asesoramiento' },
  ],
  3: [
    { step: 1, label: 'Inicio de Trámite Fase III', area: 'Estudiante', desc: 'Accede a mesa de partes virtual. Adjunta la boleta de pago de Fase III.', status: 'pending', doc: 'Boleta de pago Fase III' },
    { step: 2, label: 'Recepción y Derivación', area: 'Decano de Facultad', desc: 'Recepciona y deriva la solicitud de trámite de la Fase III.', status: 'pending', doc: 'Solicitud derivada' },
    { step: 3, label: 'Propuesta de Jurados Dictaminadores', area: 'Director de Escuela', desc: 'Propone dos (2) Jurados Dictaminadores para evaluar la tesis.', status: 'pending', doc: 'Propuesta de jurados' },
    { step: 4, label: 'Autorización de Resolución', area: 'Decano de Facultad', desc: 'Autoriza la elaboración de la resolución de designación.', status: 'pending', doc: 'Autorización' },
    { step: 5, label: 'Emisión de Resolución', area: 'Secretaría Académica', desc: 'Elabora la Resolución de designación de Jurado Dictaminador.', status: 'pending', doc: 'Resolución de designación' },
    { step: 6, label: 'Notificación', area: 'Coord. Investigación', desc: 'Notifica al jurado dictaminador y al interesado la designación.', status: 'pending', doc: 'Notificación' },
    { step: 7, label: 'Evaluación de la Tesis', area: 'Jurado Dictaminador', desc: 'Evalúa la tesis según el formato oficial.', status: 'pending', doc: 'Evaluación oficial' },
    { step: 8, label: '¿Conformidad del Jurado?', area: 'Jurado Dictaminador', desc: 'Si es conforme: pasa a emisión del Dictamen. Si no: se notifican observaciones.', status: 'pending', doc: 'Conformidad / Observaciones' },
    { step: 9, label: 'Notificación de Observaciones', area: 'Coord. Investigación', desc: 'Notifica al interesado las observaciones del jurado.', status: 'pending', doc: 'Observaciones notificadas' },
    { step: 10, label: 'Emisión del Dictamen', area: 'Jurado Dictaminador', desc: 'Emite el Informe de evaluación de la tesis (Dictamen oficial).', status: 'pending', doc: 'Dictamen + Tesis (última versión)' },
  ],
  4: [
    { step: 1, label: 'Notificación para Sustentación', area: 'Facultad', desc: 'Recibidos los informes favorables de los jurados dictaminadores, se notifica al interesado para que presente su solicitud.', status: 'pending', doc: 'Notificación' },
    { step: 2, label: 'Designación de Jurados Examinadores', area: 'Facultad', desc: 'Emite la resolución designando a los tres (3) jurados examinadores.', status: 'pending', doc: 'Resolución de designación' },
    { step: 3, label: 'Asignación de Cargos', area: 'Jurado Examinador', desc: 'Se designa Presidente, Secretario y Vocal.', status: 'pending', doc: 'Asignación de cargos' },
    { step: 4, label: 'Acto de Sustentación', area: 'Jurado Examinador', desc: 'Se realiza el acto de sustentación pública.', status: 'pending', doc: 'Acta de sustentación' },
    { step: 5, label: '¿Aprobado?', area: 'Jurado Examinador', desc: 'Calificaciones: Desaprobado / Aprobado por mayoría / Aprobado por unanimidad.', status: 'pending', doc: 'Calificación nominativa' },
    { step: 6, label: '¿2da Oportunidad?', area: 'Estudiante', desc: 'Si es desaprobado, puede acceder a una segunda oportunidad.', status: 'pending', doc: 'Solicitud de 2da oportunidad' },
    { step: 7, label: 'Elevación de Expediente', area: 'Decano / Director', desc: 'Se eleva el expediente para el otorgamiento del grado o título.', status: 'pending', doc: 'Expediente de aprobación' },
    { step: 8, label: 'Entrega de Diploma', area: 'Secretaría General', desc: 'Entrega del diploma y ceremonia de colación.', status: 'pending', doc: 'Diploma + Acta de juramentación' },
  ],
}

function FaseDetalle() {
  const [searchParams] = useSearchParams()
  const faseNum = parseInt(searchParams.get('fase') || '1', 10)
  const info = phaseInfo[faseNum] || phaseInfo[1]

  const [steps, setSteps] = useState(defaultSteps[faseNum] || defaultSteps[1])
  const [observaciones, setObservaciones] = useState([])
  const [expandedStep, setExpandedStep] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [faseNum])

  const loadData = async () => {
    setLoading(true)
    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null')
      const token = user?.token
      if (!token || !user?.id) {
        setSteps(defaultSteps[faseNum] || defaultSteps[1])
        setLoading(false)
        return
      }

      const [pasosRes, obsRes] = await Promise.all([
        fetch(`${API_URL}/admin/estudiantes/${user.id}/pasos?fase=${faseNum}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/admin/observaciones?userId=${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      if (pasosRes.ok) {
        const pasosData = await pasosRes.json()
        setSteps(pasosData.pasos || defaultSteps[faseNum] || defaultSteps[1])
      } else {
        setSteps(defaultSteps[faseNum] || defaultSteps[1])
      }

      if (obsRes.ok) {
        const obsData = await obsRes.json()
        setObservaciones(obsData.observaciones || [])
      }
    } catch (err) {
      console.error('Error loading phase details:', err)
      setSteps(defaultSteps[faseNum] || defaultSteps[1])
    } finally {
      setLoading(false)
    }
  }

  const completed = steps.filter(s => s.status === 'completed').length
  const inProgress = steps.filter(s => s.status === 'in-progress').length
  const observed = steps.filter(s => s.status === 'observed').length
  const total = steps.length
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0

  const stepObservaciones = (stepNum) =>
    observaciones.filter(o => o.paso === stepNum || o.step === stepNum)

  const getStepIcon = (s) => {
    if (s.status === 'completed') return <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
    if (s.status === 'in-progress') return <Clock className="w-5 h-5 text-yellow-500 shrink-0 animate-pulse" />
    if (s.status === 'observed') return <XCircle className="w-5 h-5 text-red-500 shrink-0" />
    return <AlertCircle className="w-5 h-5 text-gray-300 shrink-0" />
  }

  const getStepLine = (s) => {
    if (s.status === 'completed') return 'bg-green-500'
    if (s.status === 'in-progress') return 'bg-yellow-500'
    if (s.status === 'observed') return 'bg-red-500'
    return 'bg-gray-200'
  }

  if (!faseNum || faseNum < 1 || faseNum > 4) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800">Fase no válida</h2>
            <p className="text-sm text-gray-500 mt-2">Selecciona una fase del 1 al 4</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <header className="bg-white border-b px-8 py-4 sticky top-0 z-10">
          <h1 className="text-2xl font-bold text-gray-800">{info.title}</h1>
          <p className="text-sm text-gray-500">{info.desc}</p>
        </header>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className={`bg-white p-5 rounded-xl shadow-sm border-l-4 border-${info.color}-500`}>
              <FileText className={`w-6 h-6 text-${info.color}-600 mb-2`} />
              <p className="text-sm text-gray-500">Avance Total</p>
              <p className="text-2xl font-bold text-gray-800">{percentage}%</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div className={`bg-${info.color}-500 h-2 rounded-full`} style={{ width: `${percentage}%` }}></div>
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
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-red-500">
              <XCircle className="w-6 h-6 text-red-600 mb-2" />
              <p className="text-sm text-gray-500">Observados</p>
              <p className="text-2xl font-bold text-red-600">{observed}</p>
              <p className="text-xs text-gray-400 mt-1">requieren atención</p>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-purple-500">
              <Clock className="w-6 h-6 text-purple-600 mb-2" />
              <p className="text-sm text-gray-500">Plazo Estimado</p>
              <p className="text-2xl font-bold text-purple-600">{info.plazos}</p>
            </div>
          </div>

          <div className={`bg-${info.color}-50 border border-${info.color}-200 rounded-xl p-4 flex items-start gap-3`}>
            <AlertCircle className={`w-5 h-5 text-${info.color}-600 mt-0.5 shrink-0`} />
            <div>
              <p className="text-sm font-semibold text-gray-900">{info.resolucion}</p>
              <p className="text-xs text-gray-600">Reglamento para Optar Grados Académicos y Títulos Profesionales. Plazo: {info.plazos}.</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-6">Flujo del Proceso</h2>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Cargando pasos...</div>
            ) : (
              <div className="relative">
                {steps.map((s, index) => {
                  const obs = stepObservaciones(s.step)
                  return (
                    <div key={s.step} className="relative flex gap-4 pb-8 last:pb-0">
                      {index < steps.length - 1 && (
                        <div className={`absolute left-5 top-8 w-0.5 h-full ${getStepLine(s)} -z-0`}></div>
                      )}
                      <div className="relative z-10 mt-1">
                        {getStepIcon(s)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div
                          className={`rounded-lg p-4 transition cursor-pointer border ${
                            s.status === 'observed'
                              ? 'bg-red-50 border-red-200 hover:bg-red-100'
                              : 'bg-gray-50 border-gray-100 hover:bg-gray-100'
                          }`}
                          onClick={() => setExpandedStep(expandedStep === s.step ? null : s.step)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                                s.status === 'completed' ? 'bg-green-100 text-green-700' :
                                s.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' :
                                s.status === 'observed' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-500'
                              }`}>
                                Paso {s.step}
                              </span>
                              <span className="text-xs text-gray-400">{s.area}</span>
                              {obs.length > 0 && (
                                <a
                                  href={`/observaciones?paso=${s.step}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  <Eye size={14} />
                                </a>
                              )}
                            </div>
                            <ArrowRight size={14} className={`text-gray-400 transition ${expandedStep === s.step ? 'rotate-90' : ''}`} />
                          </div>
                          <h3 className="font-semibold text-gray-800 mt-2">{s.label}</h3>
                          <p className="text-sm text-gray-600 mt-1">{s.desc}</p>

                          {s.status === 'observed' && (
                            <div className="mt-2 flex items-center gap-2 text-xs text-red-600 bg-red-100 px-3 py-1.5 rounded-lg">
                              <AlertCircle size={12} />
                              <span>Tienes una observación - contacta al admin</span>
                            </div>
                          )}

                          {expandedStep === s.step && (
                            <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                              <div className="flex items-center gap-2 text-xs">
                                <FileText size={12} className="text-gray-400" />
                                <span className="text-gray-500">Documento: </span>
                                <span className="text-gray-700 font-medium">{s.doc}</span>
                              </div>
                              <div className="flex items-center gap-2 text-xs">
                                <Clock size={12} className="text-gray-400" />
                                <span className="text-gray-500">Estado: </span>
                                <span className={`font-medium ${
                                  s.status === 'completed' ? 'text-green-600' :
                                  s.status === 'in-progress' ? 'text-yellow-600' :
                                  s.status === 'observed' ? 'text-red-600' : 'text-gray-500'
                                }`}>
                                  {s.status === 'completed' ? `Completado (${s.date || '—'})` :
                                   s.status === 'in-progress' ? 'En proceso' :
                                   s.status === 'observed' ? 'Observado' : 'Pendiente'}
                                </span>
                              </div>
                              {s.deadline && (
                                <div className="flex items-center gap-2 text-xs">
                                  <Clock size={12} className="text-gray-400" />
                                  <span className="text-gray-500">Plazo: </span>
                                  <span className="text-yellow-700 font-medium">{s.deadline}</span>
                                </div>
                              )}
                              {obs.length > 0 && (
                                <div className="mt-2 space-y-2">
                                  <p className="text-xs font-semibold text-red-600">Observaciones:</p>
                                  {obs.map((o, i) => (
                                    <div key={i} className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-800">
                                      <p>{o.descripcion || o.desc || o.mensaje || 'Observación registrada'}</p>
                                      {o.fecha && <p className="text-red-500 mt-1">{o.fecha}</p>}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FaseDetalle
