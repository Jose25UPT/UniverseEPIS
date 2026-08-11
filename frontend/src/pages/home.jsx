import { Link } from 'react-router-dom'
import { FileText, BookOpen, ClipboardCheck, Presentation, PartyPopper, HelpCircle, FileCheck2 } from 'lucide-react'

const nuevosSistemas = [
  {
    to: '/eventos',
    icon: PartyPopper,
    title: 'Eventos EPIS',
    description: 'Cartelera de eventos, talleres, congresos y actividades para toda la comunidad EPIS.',
    gradient: 'from-cyan-500 to-blue-600',
  },
  {
    to: '/faq',
    icon: HelpCircle,
    title: 'FAQ UPT',
    description: 'Preguntas frecuentes, documentos y normativa para resolver tus dudas al instante.',
    gradient: 'from-blue-500 to-indigo-600',
  },
  {
    to: '/convalidacion',
    icon: FileCheck2,
    title: 'Convalidación',
    description: 'Simula la convalidación de cursos y planifica tu malla curricular.',
    gradient: 'from-violet-500 to-purple-600',
  },
]

const phases = [
  {
    number: 'Fase I',
    title: 'Plan de Tesis',
    description: 'Elaboración y aprobación del plan de tesis',
    deadline: '3 meses (+1 mes ampliación)',
    icon: FileText,
    borderColor: 'border-blue-500',
  },
  {
    number: 'Fase II',
    title: 'Desarrollo de la Tesis',
    description: 'Asesoramiento y desarrollo de la tesis',
    deadline: '1 año (+3 meses ampliación)',
    icon: BookOpen,
    borderColor: 'border-green-500',
  },
  {
    number: 'Fase III',
    title: 'Dictamen de la Tesis',
    description: 'Evaluación por 2 jurados dictaminadores',
    deadline: '15 días hábiles por jurado',
    icon: ClipboardCheck,
    borderColor: 'border-yellow-500',
  },
  {
    number: 'Fase IV',
    title: 'Sustentación',
    description: 'Acto de sustentación pública',
    deadline: 'Hasta 6 meses (pregrado)',
    icon: Presentation,
    borderColor: 'border-purple-500',
  },
]

function Home() {
  return (
    <div className="container mx-auto px-6 py-16">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">
          Trámite de Grados y Títulos Profesionales
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          Gestiona las 4 fases de tu tesis de manera digital y centralizada
        </p>
        <Link
          to="/registro"
          className="inline-block bg-blue-900 text-white px-8 py-3 rounded-lg hover:bg-blue-800 transition font-semibold"
        >
          Iniciar Trámite
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {phases.map((phase, index) => {
          const Icon = phase.icon
          return (
            <div
              key={index}
              className={`bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition border-t-4 ${phase.borderColor}`}
            >
              <Icon className="w-12 h-12 text-gray-700 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">{phase.number}</h3>
              <p className="text-gray-600 mb-2">{phase.title}</p>
              <p className="text-sm text-gray-500 mb-3">{phase.description}</p>
              <p className="text-xs font-semibold text-blue-600">{phase.deadline}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Nuevos Sistemas</h2>
          <span className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
            RECIÉN INTEGRADOS
          </span>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {nuevosSistemas.map(sistema => {
            const Icon = sistema.icon
            return (
              <Link
                key={sistema.to}
                to={sistema.to}
                className={`bg-gradient-to-br ${sistema.gradient} text-white p-6 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition`}
              >
                <div className="flex items-center justify-between mb-4">
                  <Icon className="w-10 h-10" />
                  <span className="text-[10px] bg-white/25 px-2 py-1 rounded-full font-bold">NUEVO</span>
                </div>
                <h3 className="text-xl font-bold mb-2">{sistema.title}</h3>
                <p className="text-sm text-white/90">{sistema.description}</p>
                <span className="inline-block mt-4 text-sm font-semibold underline underline-offset-4">
                  Explorar →
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default Home
