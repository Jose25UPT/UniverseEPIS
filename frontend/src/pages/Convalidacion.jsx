import { useState, useEffect, useMemo } from 'react'
import { Search, X, Plus, Check, BookOpen, GraduationCap, Printer, Trash2, ShieldCheck, Info, Loader } from 'lucide-react'
import Sidebar from '../components/Sidebar'

function normalize(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function escapar(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function parsearCurriculum(raw) {
  const cursos = []
  const ciclos = []

  if (Array.isArray(raw.ciclos)) {
    raw.ciclos.forEach(cycle => {
      if (!ciclos.includes(cycle.ciclo)) ciclos.push(cycle.ciclo)
      ;(cycle.cursos || []).forEach(course => {
        cursos.push({
          code: course.codigo,
          name: course.nombre,
          credits: Number(course.creditos || 0),
          ht: course.ht || 0,
          hp: course.hp || 0,
          th: course.th || 0,
          prerequisite: course.prerrequisito || 'Ninguno',
          cycle: cycle.ciclo,
          objective: course.que_aprenderas || '',
        })
      })
    })
  }

  const electivos = Array.isArray(raw.electivos) ? raw.electivos : Array.isArray(raw.electives) ? raw.electives : []
  electivos.forEach(course => {
    cursos.push({
      code: course.codigo || course.code,
      name: course.nombre || course.name,
      credits: Number(course.creditos || course.credits || 0),
      ht: course.ht || 0,
      hp: course.hp || 0,
      th: course.th || 0,
      prerequisite: course.prerrequisito || course.prerequisite || 'Ninguno',
      cycle: 'Electivo',
      objective: course.que_aprenderas || '',
    })
  })

  if (ciclos.length === 0) ciclos.push('Electivos')

  return {
    meta: {
      career: raw.metadata?.carrera || 'Ingeniería de Sistemas',
      versionPlan: raw.metadata?.version_plan || '',
      totalCredits: Number(raw.metadata?.creditos_totales || 0),
    },
    cycles: ciclos,
    courses: cursos,
  }
}

function Convalidacion() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [ciclo, setCiclo] = useState('Todos')
  const [tipo, setTipo] = useState('Todos')
  const [politica, setPolitica] = useState('institute')
  const [seleccionados, setSeleccionados] = useState([])
  const [detalle, setDetalle] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch('/convalidacion/data/curriculum.json')
        if (!res.ok) throw new Error('No se pudo cargar el plan de estudios')
        const raw = await res.json()
        setData(parsearCurriculum(raw))
        const saved = JSON.parse(localStorage.getItem('upt-selected-courses') || '[]')
        setSeleccionados(saved)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  useEffect(() => {
    localStorage.setItem('upt-selected-courses', JSON.stringify(seleccionados))
  }, [seleccionados])

  const mostrarToast = (msg) => {
    setToast(msg)
    clearTimeout(mostrarToast.timer)
    mostrarToast.timer = setTimeout(() => setToast(''), 2300)
  }

  const creditosSeleccionados = seleccionados.reduce((acc, c) => acc + Number(c.credits || 0), 0)
  const limite = politica === 'institute' ? 50 : Infinity

  const filtrados = useMemo(() => {
    if (!data) return []
    const q = normalize(busqueda)
    let lista = data.courses.filter(c => {
      const byCiclo = ciclo === 'Todos' || (ciclo === 'Electivos' && c.cycle === 'Electivo') || c.cycle === ciclo
      if (!byCiclo) return false
      const byTipo = tipo === 'Todos' || (tipo === 'Electivo' ? c.cycle === 'Electivo' : c.cycle !== 'Electivo')
      if (!byTipo) return false
      if (q && !normalize(`${c.code} ${c.name}`).includes(q)) return false
      return true
    })
    return lista
  }, [data, busqueda, ciclo, tipo])

  const seleccionable = (course) => {
    if (politica !== 'institute') return true
    return (creditosSeleccionados + Number(course.credits || 0)) <= 50
  }

  const toggleSeleccion = (course) => {
    const existe = seleccionados.some(s => s.code === course.code)
    if (existe) {
      setSeleccionados(prev => prev.filter(s => s.code !== course.code))
      mostrarToast(`Se quitó ${course.code} de tu lista.`)
    } else if (politica === 'institute' && (creditosSeleccionados + Number(course.credits || 0)) > 50) {
      mostrarToast('⚠️ Has superado el límite de 50 créditos para institutos.')
      return
    } else {
      setSeleccionados(prev => [...prev, { code: course.code, name: course.name, cycle: course.cycle, credits: course.credits }])
      mostrarToast(`Se agregó ${course.code} a tu lista.`)
    }
  }

  const imprimirPdf = () => {
    if (seleccionados.length === 0) {
      mostrarToast('Primero agrega al menos un curso para imprimir.')
      return
    }
    const fecha = new Date().toLocaleString('es-PE')
    const filas = seleccionados.map(c => `
      <tr>
        <td>${escapar(c.code)}</td>
        <td>${escapar(c.name)}</td>
        <td>${escapar(String(c.cycle))}</td>
        <td>${escapar(String(c.credits))}</td>
      </tr>
    `).join('')
    const popup = window.open('', '_blank')
    if (!popup) return
    popup.document.write(`
      <html>
        <head><title>Solicitud de Convalidación</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #1b2f40; }
          h1 { margin: 0 0 8px; } h2 { font-weight: 400; color: #445; margin: 0 0 18px; }
          table { width: 100%; border-collapse: collapse; margin-top: 14px; }
          th, td { border: 1px solid #7f9ab3; padding: 8px; text-align: left; font-size: 12px; }
          th { background: #eaf4ff; }
        </style></head>
        <body>
          <h1>Solicitud referencial de convalidación</h1>
          <h2>${escapar(data?.meta.career)} · ${escapar(data?.meta.versionPlan)}</h2>
          <p>Fecha: ${fecha}</p>
          <table>
            <thead><tr><th>Código</th><th>Curso</th><th>Ciclo</th><th>Créditos</th></tr></thead>
            <tbody>${filas}</tbody>
          </table>
        </body>
      </html>
    `)
    popup.document.close()
    popup.print()
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Cargando plan de estudios...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 text-white">
          <div className="absolute -top-16 -right-16 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-10 w-72 h-72 bg-cyan-400/20 rounded-full blur-3xl" />
          <div className="relative px-8 py-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl shadow-lg flex items-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">Nueva sección · FAING</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black">Simulador de Convalidación UPT</h1>
            <h2 className="text-xl font-bold text-cyan-200 mt-1">Ingeniería de Sistemas</h2>
            <p className="text-blue-200 mt-2 max-w-xl">Compara cursos UPT con los que llevaste en otra universidad.</p>
          </div>
        </div>

        {error && (
          <div className="px-8 pt-6">
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700 flex items-center gap-3">
              <Info size={18} /> {error}
            </div>
          </div>
        )}

        {!error && (
          <div className="p-8 pt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* PANEL CURSOS */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <h2 className="font-bold text-gray-800 text-lg">Cursos UPT</h2>
                  <span className="text-[10px] text-gray-400 font-medium ml-auto">
                    {data?.cycles.length} ciclos · {data?.courses.length} cursos · {data?.meta.totalCredits} créditos
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="relative">
                    <Search size={15} className="absolute left-3 top-3 text-gray-400" />
                    <input className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Buscar curso o código..." value={busqueda} onChange={e => setBusqueda(e.target.value)} />
                  </div>
                  <select className="px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={ciclo} onChange={e => setCiclo(e.target.value)}>
                    <option value="Todos">Todos los ciclos</option>
                    {data?.cycles.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select className="px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={tipo} onChange={e => setTipo(e.target.value)}>
                    <option value="Todos">Tipo de curso</option>
                    <option value="Obligatorio">Obligatorio</option>
                    <option value="Electivo">Electivo</option>
                  </select>
                </div>

                <div className="mt-4">
                  <span className="block text-xs font-semibold text-gray-500 mb-2">Procedencia:</span>
                  <div className="flex gap-2">
                    {[
                      { value: 'institute', label: 'Instituto (Máx 50 CR)' },
                      { value: 'university', label: 'Universidad (Ilimitado)' },
                    ].map(op => (
                      <button
                        key={op.value}
                        onClick={() => setPolitica(op.value)}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                          politica === op.value
                            ? 'bg-blue-900 text-white border-blue-900'
                            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {op.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filtrados.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm border">
                  <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No se encontraron cursos que coincidan con la búsqueda.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filtrados.map(course => {
                    const inSelection = seleccionados.some(s => s.code === course.code)
                    const isSelectable = inSelection || seleccionable(course)
                    return (
                      <div key={course.code} className={`bg-white rounded-2xl shadow-sm border p-5 transition ${isSelectable ? 'border-gray-100 hover:shadow-md' : 'border-gray-100 opacity-60'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg">{course.code}</span>
                          <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg">{course.credits} CRÉDITOS</span>
                        </div>
                        <h3 className="font-bold text-gray-800 text-sm leading-snug mb-1">{course.name}</h3>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-1">Ciclo {course.cycle} {course.prerequisite !== 'Ninguno' && ` · Pre: ${course.prerequisite}`}</p>
                        {course.objective && <p className="text-xs text-gray-500 line-clamp-2 mb-4">{course.objective}</p>}
                        {!course.objective && <div className="h-4 mb-4" />}
                        <div className="flex gap-2">
                          <button onClick={() => setDetalle(course)} className="flex-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition">
                            Detalles
                          </button>
                          <button
                            onClick={() => toggleSeleccion(course)}
                            disabled={!isSelectable}
                            className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1 ${
                              inSelection
                                ? 'bg-green-100 text-green-700'
                                : isSelectable
                                ? 'bg-blue-900 text-white hover:bg-blue-800'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            {inSelection ? <><Check size={13} /> Agregado</> : <><Plus size={13} /> Agregar</>}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* PANEL SOLICITUD */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 sticky top-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-gray-800">Tu solicitud</h2>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                    <ShieldCheck size={13} /> {seleccionados.length} curso{seleccionados.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {seleccionados.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">Selecciona un curso de la lista para ver su información principal.</p>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto mb-4">
                    {seleccionados.map(c => (
                      <div key={c.code} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                        <div className="p-2 bg-blue-100 rounded-lg shrink-0">
                          <BookOpen size={15} className="text-blue-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-800 truncate">{c.name}</p>
                          <p className="text-[10px] text-gray-400">{c.code} · {c.credits} CR</p>
                        </div>
                        <button onClick={() => toggleSeleccion(c)} className="text-gray-400 hover:text-red-500 transition shrink-0">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-500 font-medium">Créditos seleccionados</span>
                    <span className="font-bold text-gray-800">{creditosSeleccionados}{limite !== Infinity && ` / ${limite}`}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all ${creditosSeleccionados > 50 ? 'bg-red-500' : 'bg-gradient-to-r from-blue-500 to-cyan-400'}`}
                      style={{ width: `${limite !== Infinity ? Math.min(100, (creditosSeleccionados / limite) * 100) : 100}%` }}
                    />
                  </div>
                  {politica === 'institute' && creditosSeleccionados > 50 && (
                    <p className="text-[10px] text-red-600 font-semibold mt-1.5">⚠️ Has excedido el límite de 50 créditos para institutos.</p>
                  )}
                </div>

                <div className="space-y-2">
                  <button
                    onClick={imprimirPdf}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-sm font-semibold transition"
                  >
                    <Printer size={15} /> Imprimir / Guardar PDF
                  </button>
                  <button
                    onClick={() => { setSeleccionados([]); mostrarToast('Lista de cursos limpiada.') }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-sm font-semibold transition"
                  >
                    <Trash2 size={14} /> Limpiar Lista
                  </button>
                </div>

                <p className="text-[10px] text-gray-400 mt-4 leading-relaxed">
                  Esta lista es referencial. La validación final está sujeta a evaluación de la universidad y escuela profesional.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MODAL DETALLE CURSO */}
        {detalle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setDetalle(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-100 rounded-xl">
                    <BookOpen size={20} className="text-blue-700" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wide">{detalle.code} · Ciclo {detalle.cycle}</p>
                    <h3 className="font-bold text-gray-800 leading-snug">{detalle.name}</h3>
                  </div>
                </div>
                <button onClick={() => setDetalle(null)} className="p-1.5 hover:bg-gray-100 rounded-lg transition">
                  <X size={20} className="text-gray-500" />
                </button>
              </div>
              <div className="flex gap-2 mb-4">
                <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg">{detalle.credits} créditos</span>
                <span className="text-[10px] font-bold bg-gray-50 text-gray-600 px-2.5 py-1 rounded-lg">{detalle.ht} HT · {detalle.hp} HP · {detalle.th} TH</span>
                <span className="text-[10px] font-bold bg-gray-50 text-gray-600 px-2.5 py-1 rounded-lg">Pre: {detalle.prerequisite}</span>
              </div>
              {detalle.objective && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                  <p className="text-xs font-semibold text-blue-800 mb-1">¿Qué aprenderás?</p>
                  <p className="text-sm text-blue-900 leading-relaxed">{detalle.objective}</p>
                </div>
              )}
              <button onClick={() => { toggleSeleccion(detalle); setDetalle(null) }} className="mt-5 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-sm font-semibold transition">
                {seleccionados.some(s => s.code === detalle.code) ? <><Check size={15} /> Quitar de la lista</> : <><Plus size={15} /> Agregar a la solicitud</>}
              </button>
            </div>
          </div>
        )}

        {/* TOAST */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold px-5 py-3 rounded-xl shadow-xl max-w-xs">
            {toast}
          </div>
        )}
      </div>
    </div>
  )
}

export default Convalidacion