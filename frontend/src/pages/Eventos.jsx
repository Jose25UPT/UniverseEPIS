import { useState, useEffect, useMemo } from 'react'
import { Calendar, Search, ExternalLink, X, Plus, Trash2, Cpu, Mic, Store, MessageSquare, Image, Lightbulb, Video, Filter, Eraser, ChevronRight, Info } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { eventosApi } from '../services/api'
import { DEFAULT_EVENTOS } from '../data/eventos'

const CATEGORIAS = ['Hackathon', 'Congreso', 'Feria', 'Foro', 'Seminario', 'Exposición', 'Webinar']
const MODALIDADES = ['Presencial', 'Virtual', 'Híbrido']
const ESTADOS = ['Confirmado', 'Próximo', 'Pendiente', 'Realizado', 'Finalizado']

const CATEGORIA_ICONOS = { Hackathon: Cpu, Congreso: Mic, Feria: Store, Foro: MessageSquare, Seminario: Lightbulb, Exposición: Image, Webinar: Video }

const IMAGEN_CATEGORIA = {
  Hackathon: '/eventos/evento-hackathon.svg',
  Congreso: '/eventos/evento-congreso.svg',
  Feria: '/eventos/evento-feria.svg',
  Foro: '/eventos/evento-foro.svg',
  Seminario: '/eventos/evento-seminario.svg',
  Exposición: '/eventos/evento-exposicion.svg',
  Webinar: '/eventos/evento-seminario.svg',
}

const ESTADO_BADGES = {
  Confirmado: { cls: 'bg-green-100 text-green-700 ring-green-200', label: 'Confirmado' },
  Próximo: { cls: 'bg-amber-100 text-amber-700 ring-amber-200', label: 'Próximo' },
  Pendiente: { cls: 'bg-slate-100 text-slate-600 ring-slate-200', label: 'Pendiente' },
  Realizado: { cls: 'bg-purple-100 text-purple-700 ring-purple-200', label: 'Realizado' },
  Finalizado: { cls: 'bg-rose-100 text-rose-700 ring-rose-200', label: 'Finalizado' },
}

const MODALIDAD_COLORS = { Presencial: 'text-sky-600 bg-sky-50', Virtual: 'text-pink-600 bg-pink-50', Híbrido: 'text-teal-600 bg-teal-50' }

function parseFecha(str) {
  if (!str) return new Date(NaN)
  const d = new Date(`${str}T00:00:00`)
  return d
}

function normalizar(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function esRepetible(e) {
  return e?.repetirProximoAnio === true || normalizar(e?.repetible) === 'si'
}

function fechaEfectiva(e) {
  const base = parseFecha(e.fechaEvento)
  if (Number.isNaN(base.getTime())) return base
  if (!esRepetible(e)) {
    base.setHours(0, 0, 0, 0)
    return base
  }
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
  const fecha = new Date(base); fecha.setHours(0, 0, 0, 0)
  while (fecha < hoy) fecha.setFullYear(fecha.getFullYear() + 1)
  return fecha
}

function esFinalizado(e) {
  const f = fechaEfectiva(e)
  if (Number.isNaN(f.getTime())) return false
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
  return f < hoy
}

function esEstaSemana(e) {
  const f = fechaEfectiva(e)
  if (Number.isNaN(f.getTime())) return false
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
  const dia = hoy.getDay()
  const lunes = new Date(hoy); lunes.setDate(hoy.getDate() + (dia === 0 ? -6 : 1 - dia))
  const domingo = new Date(lunes); domingo.setDate(lunes.getDate() + 6)
  return f >= lunes && f <= domingo
}

function esProximo(e) {
  const f = fechaEfectiva(e)
  if (Number.isNaN(f.getTime())) return false
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
  if (f < hoy) return false
  if (esEstaSemana(e)) return false
  const en14 = new Date(hoy); en14.setDate(hoy.getDate() + 14)
  return f > hoy && f <= en14
}

function estadoEfectivo(e) {
  if (esFinalizado(e)) return 'Finalizado'
  if (esRepetible(e) && normalizar(e.estado) === 'realizado') return 'Próximo'
  return e.estado || 'Pendiente'
}

function semestreAcademico(e) {
  const f = parseFecha(e.fechaEvento)
  if (Number.isNaN(f.getTime())) return ''
  return `${f.getFullYear()}-${f.getMonth() + 1 <= 6 ? 'I' : 'II'}`
}

function anioEvento(e) {
  const f = parseFecha(e.fechaEvento)
  return Number.isNaN(f.getTime()) ? '' : String(f.getFullYear())
}

function formatearFecha(f) {
  if (Number.isNaN(f.getTime())) return 'Por definir'
  return f.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
}

function resolverImagen(e) {
  if (e.imagen) {
    if (e.imagen.startsWith('img/')) return `/eventos/${e.imagen.slice(4)}`
    return e.imagen
  }
  return IMAGEN_CATEGORIA[e.categoria] || '/eventos/evento-default.svg'
}

function ordenarEventos(eventos, orden) {
  const copia = [...eventos]
  if (orden === 'nombreAsc') return copia.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }))
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
  return copia.sort((a, b) => {
    const fa = fechaEfectiva(a), fb = fechaEfectiva(b)
    const va = Number.isNaN(fa.getTime()), vb = Number.isNaN(fb.getTime())
    if (va && vb) return 0
    if (va) return 1
    if (vb) return -1
    const da = fa.getTime() - hoy.getTime(), db = fb.getTime() - hoy.getTime()
    const af = da >= 0, bf = db >= 0
    if (af && !bf) return -1
    if (!af && bf) return 1
    if (af && bf) return da - db
    return db - da
  })
}

const DEFAULT_FORM = {
  nombre: '', categoria: 'Hackathon', institucion: '', lugar: '', fechaEvento: '',
  duracion: '1 día', cierreInscripcion: '', modalidad: 'Presencial', estado: 'Próximo',
  link: '', responsable: '', repetirProximoAnio: false, repetible: '', notas: '', imagen: '',
}

function Eventos() {
  const [user] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [eventos, setEventos] = useState([])
  const [loading, setLoading] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [filtros, setFiltros] = useState({ categoria: 'all', modalidad: 'all', estado: 'all', semestre: 'all', anio: 'all' })
  const [orden, setOrden] = useState('fechaAsc')
  const [detalle, setDetalle] = useState(null)
  const [showCrear, setShowCrear] = useState(false)
  const [form, setForm] = useState(DEFAULT_FORM)
  const [guardando, setGuardando] = useState(false)

  const [usandoRespaldo, setUsandoRespaldo] = useState(false)

  const loadEventos = async () => {
    try {
      const data = await eventosApi.getAll()
      const lista = data.eventos || []
      if (lista.length === 0) {
        setEventos(DEFAULT_EVENTOS)
        setUsandoRespaldo(true)
      } else {
        setEventos(lista)
        setUsandoRespaldo(false)
      }
    } catch {
      setEventos(DEFAULT_EVENTOS)
      setUsandoRespaldo(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const init = () => { loadEventos() }
    init()
  }, [])

  const handleCrear = async (e) => {
    e.preventDefault()
    setGuardando(true)
    try {
      await eventosApi.create(form)
      setShowCrear(false)
      setForm(DEFAULT_FORM)
      await loadEventos()
    } catch {
      const nuevo = { ...form, id: String(Date.now()) }
      setEventos(prev => [...prev, nuevo])
      setShowCrear(false)
      setForm(DEFAULT_FORM)
    } finally {
      setGuardando(false)
    }
  }

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este evento definitivamente?')) return
    try {
      await eventosApi.remove(id)
      setEventos(prev => prev.filter(ev => ev.id !== id))
    } catch {
      setEventos(prev => prev.filter(ev => ev.id !== id))
    }
  }

  const esAdmin = (user?.rol || user?.tipo || '').toUpperCase() === 'ADMIN'

  const semestres = useMemo(() => {
    return [...new Set(eventos.map(semestreAcademico).filter(Boolean))].sort((a, b) => b.localeCompare(a))
  }, [eventos])

  const anios = useMemo(() => {
    return [...new Set(eventos.map(anioEvento).filter(Boolean))].sort((a, b) => Number(b) - Number(a))
  }, [eventos])

  const filtrados = useMemo(() => {
    const lista = eventos.filter(e => {
      if (busqueda) {
        const texto = `${e.nombre} ${e.categoria} ${e.institucion} ${e.lugar}`
        if (!normalizar(texto).includes(normalizar(busqueda))) return false
      }
      if (filtros.categoria !== 'all' && normalizar(e.categoria) !== normalizar(filtros.categoria)) return false
      if (filtros.modalidad !== 'all' && normalizar(e.modalidad) !== normalizar(filtros.modalidad)) return false
      if (filtros.estado !== 'all' && normalizar(estadoEfectivo(e)) !== normalizar(filtros.estado)) return false
      if (filtros.semestre !== 'all' && semestreAcademico(e) !== filtros.semestre) return false
      if (filtros.anio !== 'all' && anioEvento(e) !== filtros.anio) return false
      return true
    })
    return ordenarEventos(lista, orden)
  }, [eventos, busqueda, filtros, orden])

  const destacados = filtrados.filter(e => esEstaSemana(e) || esProximo(e))
  const normales = filtrados.filter(e => !esEstaSemana(e) && !esProximo(e))

  const limpiarFiltros = () => {
    setFiltros({ categoria: 'all', modalidad: 'all', estado: 'all', semestre: 'all', anio: 'all' })
    setBusqueda('')
    setOrden('fechaAsc')
  }

  const totalProximos = eventos.filter(e => !Number.isNaN(fechaEfectiva(e).getTime()) && fechaEfectiva(e) >= new Date(new Date().setHours(0,0,0,0))).length
  const totalHackathons = eventos.filter(e => normalizar(e.categoria) === 'hackathon').length

  const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

  const renderCard = (e, featured) => {
    const estado = estadoEfectivo(e)
    const badge = ESTADO_BADGES[estado] || ESTADO_BADGES.Pendiente
    const finalizado = esFinalizado(e)
    const enSemana = esEstaSemana(e)
    const proximo = esProximo(e) && !enSemana
    const IconoCat = CATEGORIA_ICONOS[e.categoria] || Calendar
    return (
      <div
        key={e.id}
        className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer ${featured ? 'ring-2 ring-blue-100' : ''} ${finalizado ? 'opacity-90' : ''}`}
        onClick={() => setDetalle(e)}
      >
        <div className="relative h-44 overflow-hidden bg-blue-50">
          <img
            src={resolverImagen(e)}
            alt={e.nombre}
            loading="lazy"
            onError={(ev) => { ev.target.onerror = null; ev.target.src = IMAGEN_CATEGORIA[e.categoria] || '/eventos/evento-default.svg' }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          {finalizado && (
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="bg-black/50 text-white text-lg font-black tracking-widest px-6 py-2 rounded-xl border-2 border-white/40 rotate-[-8deg]">CERRADO</span>
            </span>
          )}
          {enSemana && <span className="absolute top-3 left-3 px-2.5 py-1 bg-orange-500 text-white text-[10px] font-bold rounded-full shadow">🔥 Esta semana</span>}
          {proximo && <span className="absolute top-3 left-3 px-2.5 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-full shadow">⭐ Próximamente</span>}
          <span className={`absolute top-3 right-3 px-2 py-1 rounded-full ring-1 text-[10px] font-bold flex items-center gap-1 ${badge.cls}`}>
            {badge.label}
          </span>
          <span className="absolute bottom-3 right-3 w-9 h-9 rounded-xl bg-white/90 backdrop-blur flex items-center justify-center shadow">
            <IconoCat size={18} className="text-blue-700" />
          </span>
        </div>
        <div className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 mb-1">{e.categoria}</p>
          <h3 className="font-bold text-gray-800 leading-snug mb-2 line-clamp-2">{e.nombre}</h3>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
            <Calendar size={12} className="shrink-0" />
            <span>{formatearFecha(fechaEfectiva(e))}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${MODALIDAD_COLORS[e.modalidad] || 'bg-gray-100 text-gray-600'}`}>
              {e.modalidad || 'Por definir'}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-blue-700">
              Detalles <ChevronRight size={14} />
            </span>
          </div>
          {esAdmin && (
            <button
              onClick={(ev) => { ev.stopPropagation(); handleEliminar(e.id) }}
              className="mt-3 w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition"
            >
              <Trash2 size={13} /> Eliminar
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 min-w-0">
        {/* HERO */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-cyan-900 text-white">
          <div className="absolute -top-16 -right-16 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-10 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl" />
          <div className="relative px-8 py-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2.5 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl shadow-lg flex items-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">Nueva sección · EPIS UPT</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-black">Cartelera de Actividades</h1>
                <p className="text-blue-200 mt-2 max-w-xl">Eventos académicos, concursos, ferias y congresos para tu formación profesional.</p>
              </div>

              <div className="flex items-center gap-3 bg-white/10 border border-white/20 rounded-2xl px-4 py-3 backdrop-blur">
                {[
                  { label: 'En cartelera', value: eventos.length },
                  { label: 'Próximos', value: totalProximos },
                  { label: 'Hackathons', value: totalHackathons },
                ].map(s => (
                  <div key={s.label} className="px-4 text-center">
                    <p className="text-2xl font-black text-white">{s.value}</p>
                    <p className="text-[10px] text-blue-200 uppercase tracking-wider">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {esAdmin && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setShowCrear(!showCrear)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 text-blue-950 font-bold rounded-xl shadow-lg hover:from-amber-300 hover:to-orange-400 transition-all hover:scale-[1.02]"
                >
                  {showCrear ? <X size={18} /> : <Plus size={18} />}
                  {showCrear ? 'Cancelar' : '＋ Nuevo Evento (Admin)'}
                </button>
              </div>
            )}

            {usandoRespaldo && (
              <div className="mt-4 flex items-center gap-2 bg-amber-400/15 border border-amber-300/30 text-amber-200 text-xs font-medium px-4 py-2.5 rounded-xl max-w-xl">
                <Info size={14} className="shrink-0" />
                Mostrando cartelera local (20 eventos). El backend no está disponible; los cambios se guardan solo en esta sesión.
              </div>
            )}
          </div>
        </div>

        <div className="p-8 pt-6 space-y-6">
          {/* FORM CREAR */}
          {showCrear && esAdmin && (
            <div className="bg-white rounded-2xl shadow-sm border border-amber-200 p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="p-1.5 bg-amber-100 rounded-lg"><Plus size={16} className="text-amber-600" /></div>
                <h2 className="font-bold text-gray-800">Agregar nuevo evento</h2>
              </div>
              <form onSubmit={handleCrear} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nombre del evento *</label>
                  <input required className={inputCls} value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: DevFest Tacna 2026" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Categoría</label>
                  <select className={inputCls} value={form.categoria} onChange={e => setForm({ ...form, categoria: e.target.value })}>
                    {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Institución</label>
                  <input className={inputCls} value={form.institucion} onChange={e => setForm({ ...form, institucion: e.target.value })} placeholder="Organizador" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Lugar</label>
                  <input className={inputCls} value={form.lugar} onChange={e => setForm({ ...form, lugar: e.target.value })} placeholder="Ej: Tacna" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Fecha del evento *</label>
                  <input required type="date" className={inputCls} value={form.fechaEvento} onChange={e => setForm({ ...form, fechaEvento: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Duración</label>
                  <input className={inputCls} value={form.duracion} onChange={e => setForm({ ...form, duracion: e.target.value })} placeholder="ej: 1 día" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Cierre de inscripción</label>
                  <input type="date" className={inputCls} value={form.cierreInscripcion} onChange={e => setForm({ ...form, cierreInscripcion: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Modalidad</label>
                  <select className={inputCls} value={form.modalidad} onChange={e => setForm({ ...form, modalidad: e.target.value })}>
                    {MODALIDADES.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Estado</label>
                  <select className={inputCls} value={form.estado} onChange={e => setForm({ ...form, estado: e.target.value })}>
                    {ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Enlace</label>
                  <input className={inputCls} value={form.link} onChange={e => setForm({ ...form, link: e.target.value })} placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Responsable</label>
                  <input className={inputCls} value={form.responsable} onChange={e => setForm({ ...form, responsable: e.target.value })} placeholder="Opcional" />
                </div>
                <div className="flex items-end pb-1 gap-4">
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input type="checkbox" checked={form.repetirProximoAnio} onChange={e => setForm({ ...form, repetirProximoAnio: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    Se repite cada año
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Imagen (URL o dejarlo vacío)</label>
                  <input className={inputCls} value={form.imagen} onChange={e => setForm({ ...form, imagen: e.target.value })} placeholder="https://... o img/mi-afiche.png" />
                </div>
                <div className="md:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Notas</label>
                  <textarea className={`${inputCls} resize-y`} rows={2} value={form.notas} onChange={e => setForm({ ...form, notas: e.target.value })} placeholder="Observaciones adicionales" />
                </div>
                <div className="md:col-span-2 lg:col-span-3 flex items-center gap-3">
                  <button type="submit" disabled={guardando} className="flex items-center gap-2 px-6 py-2.5 bg-blue-900 hover:bg-blue-800 disabled:bg-gray-400 text-white rounded-xl text-sm font-semibold shadow-md transition">
                    <Plus size={16} /> {guardando ? 'Guardando...' : 'Publicar evento'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* FILTROS */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="flex items-center gap-2 font-bold text-gray-800"><Filter size={16} className="text-blue-600" /> Filtros</h3>
              <button onClick={limpiarFiltros} className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition">
                <Eraser size={13} /> Limpiar filtros
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">Categoría</label>
                <select className="w-full px-2.5 py-2 border border-gray-300 rounded-lg text-xs" value={filtros.categoria} onChange={e => setFiltros({ ...filtros, categoria: e.target.value })}>
                  <option value="all">Todas</option>
                  {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">Modalidad</label>
                <select className="w-full px-2.5 py-2 border border-gray-300 rounded-lg text-xs" value={filtros.modalidad} onChange={e => setFiltros({ ...filtros, modalidad: e.target.value })}>
                  <option value="all">Todas</option>
                  {MODALIDADES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">Estado</label>
                <select className="w-full px-2.5 py-2 border border-gray-300 rounded-lg text-xs" value={filtros.estado} onChange={e => setFiltros({ ...filtros, estado: e.target.value })}>
                  <option value="all">Todos</option>
                  {ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">Semestre</label>
                <select className="w-full px-2.5 py-2 border border-gray-300 rounded-lg text-xs" value={filtros.semestre} onChange={e => setFiltros({ ...filtros, semestre: e.target.value })}>
                  <option value="all">Todos</option>
                  {semestres.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">Año</label>
                <select className="w-full px-2.5 py-2 border border-gray-300 rounded-lg text-xs" value={filtros.anio} onChange={e => setFiltros({ ...filtros, anio: e.target.value })}>
                  <option value="all">Todos</option>
                  {anios.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">Ordenar</label>
                <select className="w-full px-2.5 py-2 border border-gray-300 rounded-lg text-xs" value={orden} onChange={e => setOrden(e.target.value)}>
                  <option value="fechaAsc">Fecha: más cercano</option>
                  <option value="fechaDesc">Fecha: más lejano</option>
                  <option value="nombreAsc">Nombre: A-Z</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">Buscar</label>
                <div className="relative">
                  <Search size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
                  <input className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg text-xs" placeholder="Buscar evento..." value={busqueda} onChange={e => setBusqueda(e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          {/* RESULTADOS */}
          {loading ? (
            <div className="text-center py-16">
              <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Cargando cartelera...</p>
            </div>
          ) : (
            <>
              {filtrados.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm border">
                  <Search className="w-14 h-14 text-gray-300 mx-auto mb-3" />
                  <h3 className="font-bold text-gray-700 mb-1">No encontramos eventos</h3>
                  <p className="text-sm text-gray-500 mb-4">Intenta ajustar tus filtros o términos de búsqueda.</p>
                  <button onClick={limpiarFiltros} className="px-5 py-2 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 transition">Ver todos los eventos</button>
                </div>
              ) : (
                <div className="space-y-8">
                  {destacados.length > 0 && (
                    <section>
                      <div className="flex items-center gap-3 mb-4">
                        <h2 className="text-lg font-bold text-gray-800">⭐ Eventos que no puedes perder</h2>
                        <span className="text-[10px] text-gray-400 font-medium">Lo más cercano en el calendario</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {destacados.map(e => renderCard(e, true))}
                      </div>
                    </section>
                  )}

                  {normales.length > 0 && (
                    <section>
                      <div className="flex items-center gap-3 mb-4">
                        <h2 className="text-lg font-bold text-gray-800">📅 Todos los eventos</h2>
                        <span className="text-[10px] text-gray-400 font-medium">{normales.length} mostrados</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {normales.map(e => renderCard(e, false))}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* MODAL DETALLE */}
        {detalle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setDetalle(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="relative h-64 md:h-72">
                <img src={resolverImagen(detalle)} alt={detalle.nombre} className="w-full h-full object-cover" onError={(ev) => { ev.target.onerror = null; ev.target.src = IMAGEN_CATEGORIA[detalle.categoria] || '/eventos/evento-default.svg' }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <button onClick={() => setDetalle(null)} className="absolute top-4 right-4 p-2 bg-white/90 rounded-full hover:bg-white transition">
                  <X size={18} className="text-gray-800" />
                </button>
                <div className="absolute bottom-4 left-5 right-5">
                  <span className={`px-3 py-1 rounded-full ring-1 text-xs font-bold inline-flex items-center gap-1 ${(ESTADO_BADGES[estadoEfectivo(detalle)] || ESTADO_BADGES.Pendiente).cls}`}>
                    {(ESTADO_BADGES[estadoEfectivo(detalle)] || ESTADO_BADGES.Pendiente).label}
                  </span>
                  <h3 className="text-2xl font-black text-white mt-2 drop-shadow">{detalle.nombre}</h3>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                  {[
                    { label: 'Fecha', value: formatearFecha(fechaEfectiva(detalle)) },
                    { label: 'Modalidad', value: detalle.modalidad || 'Por definir' },
                    { label: 'Categoría', value: detalle.categoria || 'General' },
                    { label: 'Semestre', value: semestreAcademico(detalle) || '—' },
                    { label: 'Institución', value: detalle.institucion || 'Por definir' },
                    { label: 'Lugar', value: detalle.lugar || 'Por definir' },
                    { label: 'Cierre inscripción', value: formatearFecha(parseFecha(detalle.cierreInscripcion)) },
                    { label: 'Duración', value: detalle.duracion || 'Por definir' },
                  ].map(item => (
                    <div key={item.label} className="bg-gray-50 rounded-xl p-3">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">{item.label}</p>
                      <p className="text-sm font-semibold text-gray-800 mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>

                {detalle.notas && (
                  <div className="mb-6 bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <p className="text-sm text-blue-900 leading-relaxed">{detalle.notas}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  {detalle.link ? (
                    <a href={detalle.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-5 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 shadow transition">
                      <ExternalLink size={16} /> Ir al evento
                    </a>
                  ) : (
                    <span className="px-5 py-2.5 bg-gray-100 text-gray-400 rounded-xl text-sm font-semibold cursor-not-allowed">Link por confirmar</span>
                  )}
                  {esAdmin && (
                    <button onClick={() => { handleEliminar(detalle.id); setDetalle(null) }} className="flex items-center gap-2 px-5 py-2.5 bg-rose-50 text-rose-600 border border-rose-200 rounded-xl text-sm font-semibold hover:bg-rose-100 transition">
                      <Trash2 size={16} /> Eliminar evento
                    </button>
                  )}
                </div>
                {detalle.responsable && (
                  <p className="mt-4 text-xs text-gray-400">Responsable: <span className="font-semibold text-gray-600">{detalle.responsable}</span></p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Eventos