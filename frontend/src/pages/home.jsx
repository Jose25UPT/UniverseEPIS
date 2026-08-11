import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import {
  ArrowRight, Sparkles, Calendar, MapPin, ExternalLink,
  FileText, BookOpen, ClipboardCheck, Presentation,
  CalendarDays, MessageSquare, Bot, Users, Building2, Library,
  GraduationCap, Trophy,
} from 'lucide-react'
import { DEFAULT_EVENTOS } from '../data/eventos'

const CATEGORIA_ICONOS = { Hackathon: Trophy, Congreso: GraduationCap, Feria: Sparkles, Foro: Users, Seminario: BookOpen, Exposición: CalendarDays, Webinar: Bot }
const IMAGEN_CATEGORIA = {
  Hackathon: '/eventos/evento-hackathon.svg',
  Congreso: '/eventos/evento-congreso.svg',
  Feria: '/eventos/evento-feria.svg',
  Foro: '/eventos/evento-foro.svg',
  Seminario: '/eventos/evento-seminario.svg',
  Exposición: '/eventos/evento-exposicion.svg',
  Webinar: '/eventos/evento-seminario.svg',
}

const phases = [
  {
    number: '01',
    title: 'Plan de Tesis',
    description: 'Elaboración y aprobación del plan.',
    deadline: '3 meses',
    icon: FileText,
    gradient: 'from-blue-500 to-indigo-500',
  },
  {
    number: '02',
    title: 'Desarrollo',
    description: 'Asesoramiento y redacción de la tesis.',
    deadline: '1 año',
    icon: BookOpen,
    gradient: 'from-cyan-500 to-teal-500',
  },
  {
    number: '03',
    title: 'Dictamen',
    description: 'Evaluación por 2 jurados dictaminadores.',
    deadline: '15 días hábiles',
    icon: ClipboardCheck,
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    number: '04',
    title: 'Sustentación',
    description: 'Defensa pública y diploma.',
    deadline: '6 meses',
    icon: Presentation,
    gradient: 'from-fuchsia-500 to-purple-500',
  },
]

const modulos = [
  { to: '/cronograma', icon: CalendarDays, title: 'Cronograma', color: 'text-blue-500 bg-blue-50' },
  { to: '/practicas', icon: Trophy, title: 'Prácticas', color: 'text-green-500 bg-green-50' },
  { to: '/tutoria', icon: Users, title: 'Tutoría', color: 'text-indigo-500 bg-indigo-50' },
  { to: '/biblioteca', icon: Library, title: 'Biblioteca', color: 'text-amber-500 bg-amber-50' },
  { to: '/bolsa-trabajo', icon: Building2, title: 'Bolsa de Trabajo', color: 'text-cyan-500 bg-cyan-50' },
  { to: '/mensajeria', icon: MessageSquare, title: 'Mensajería', color: 'text-rose-500 bg-rose-50' },
  { to: '/asistente', icon: Bot, title: 'Asistente IA', color: 'text-purple-500 bg-purple-50' },
]

function parseFecha(str) {
  if (!str) return null
  const d = new Date(`${str}T00:00:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

function resolverImagen(e) {
  if (e.imagen) {
    if (e.imagen.startsWith('img/')) return `/eventos/${e.imagen.slice(4)}`
    return e.imagen
  }
  return IMAGEN_CATEGORIA[e.categoria] || '/eventos/evento-default.svg'
}

function Home() {
  const proximos = useMemo(() => {
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
    return DEFAULT_EVENTOS
      .map(e => {
        const f = parseFecha(e.fechaEvento)
        let fecha = f
        if (f && (e.repetirProximoAnio === true || /^s/i.test(e.repetible || ''))) {
          while (fecha < hoy) {
            const nf = new Date(fecha); nf.setFullYear(nf.getFullYear() + 1)
            fecha = nf
          }
        }
        return { ...e, fechaEfectiva: fecha }
      })
      .filter(e => e.fechaEfectiva && e.fechaEfectiva >= hoy)
      .sort((a, b) => a.fechaEfectiva - b.fechaEfectiva)
      .slice(0, 3)
  }, [])

  return (
    <div className="bg-white">
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-[#1e1b4b] to-[#312e81] text-white">
        <div className="absolute -top-32 -left-32 w-[28rem] h-[28rem] bg-cyan-500/30 rounded-full blur-[120px]" />
        <div className="absolute top-40 right-0 w-[24rem] h-[24rem] bg-fuchsia-500/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 w-[20rem] h-[20rem] bg-blue-500/25 rounded-full blur-[120px]" />

        <div className="relative mx-auto max-w-6xl px-6 pt-24 pb-28 md:pt-32 md:pb-36">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-1.5 text-xs font-medium text-cyan-200 backdrop-blur mb-8">
              <Sparkles size={13} className="text-cyan-300" />
              UNIVERSE · Escuela Profesional de Ingeniería de Sistemas · UPT
            </span>

            <h1 className="text-4xl md:text-7xl font-black tracking-tight leading-[1.05] mb-6">
              Tu futuro profesional,
              <br />
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 bg-clip-text text-transparent">
                gestionado con precisión.
              </span>
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
              <Link
                to="/registro"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-8 py-4 text-base font-bold text-blue-950 shadow-xl shadow-cyan-500/25 hover:shadow-cyan-400/40 transition hover:scale-[1.03]"
              >
                Comenzar mi trámite
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-8 py-4 text-base font-semibold text-white hover:bg-white/20 transition backdrop-blur"
              >
                Iniciar sesión
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* ============ PROCESO EN 4 FASES ============ */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="text-center mb-14">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-blue-600 mb-3">
            El proceso
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            De cero a título, en <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">4 fases</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {phases.map((phase) => {
            const Icon = phase.icon
            return (
              <div
                key={phase.number}
                className="group relative rounded-3xl bg-slate-50 border border-slate-100 p-7 transition-all hover:-translate-y-2 hover:shadow-2xl hover:shadow-slate-200 hover:bg-white"
              >
                <span className="absolute top-6 right-6 text-4xl font-black text-slate-100 group-hover:text-slate-200 transition">
                  {phase.number}
                </span>
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${phase.gradient} flex items-center justify-center shadow-lg mb-5 transition-transform group-hover:scale-110`}>
                  <Icon size={24} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">{phase.title}</h3>
                <p className="text-sm text-slate-500 mb-4">{phase.description}</p>
                <span className="inline-block text-xs font-semibold rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600 shadow-sm">
                  ⏱ {phase.deadline}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* ============ EVENTOS DESTACADOS ============ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-blue-50/40 to-white py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-blue-600 mb-3">
                La cartelera
              </span>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
                Próximos eventos <span className="align-middle">🎉</span>
              </h2>
            </div>
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 transition"
            >
              Ver cartelera completa
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {proximos.map(evento => {
              const Icon = CATEGORIA_ICONOS[evento.categoria] || Calendar
              const dia = evento.fechaEfectiva.getDate()
              const mes = evento.fechaEfectiva.toLocaleDateString('es-PE', { month: 'short' })
              return (
                <div
                  key={evento.id}
                  className="group relative overflow-hidden rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-blue-100 transition-all hover:-translate-y-1.5"
                >
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700">
                    <img
                      src={resolverImagen(evento)}
                      alt={evento.nombre}
                      loading="lazy"
                      onError={(ev) => { ev.target.onerror = null; ev.target.src = IMAGEN_CATEGORIA[evento.categoria] || '/eventos/evento-default.svg' }}
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-950/60 to-transparent" />
                    <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-white/90 backdrop-blur px-3 py-1.5 text-xs font-bold text-slate-800 shadow">
                      <Icon size={13} className="text-blue-600" />
                      {evento.categoria}
                    </div>
                    <div className="absolute bottom-4 left-4 flex items-baseline gap-1 text-white">
                      <span className="text-4xl font-black leading-none">{dia}</span>
                      <span className="text-sm font-bold uppercase">{mes}</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-slate-900 leading-snug mb-2 line-clamp-2">{evento.nombre}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
                      <MapPin size={12} className="text-slate-400 shrink-0" />
                      <span className="truncate">{evento.lugar}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-block text-[11px] font-semibold rounded-full bg-blue-50 text-blue-700 px-3 py-1">
                        {evento.modalidad}
                      </span>
                      {evento.link && (
                        <a href={evento.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition">
                          Más info <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ============ MÓDULOS ============ */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="text-center mb-14">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-blue-600 mb-3">
            Explora
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            Todo tu entorno académico
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto mt-4">
            Más allá de la tesis: herramientas diseñadas para acompañarte en cada etapa de tu formación.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {modulos.map(modulo => {
            const Icon = modulo.icon
            return (
              <Link
                key={modulo.to}
                to={modulo.to}
                className="group flex flex-col items-start gap-3 rounded-3xl border border-slate-100 bg-slate-50/60 p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:bg-white"
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${modulo.color} transition-transform group-hover:scale-110`}>
                  <Icon size={20} />
                </div>
                <span className="font-semibold text-slate-900 text-sm">{modulo.title}</span>
                <ArrowRight size={15} className="text-slate-300 transition-all group-hover:text-blue-600 group-hover:translate-x-1" />
              </Link>
            )
          })}
        </div>
      </section>

    </div>
  )
}

export default Home
