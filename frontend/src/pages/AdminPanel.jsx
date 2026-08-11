import { useState, useEffect } from 'react'
import { Shield, Users, FileText, CheckCircle, AlertCircle, Search, ChevronDown, ChevronUp, X, Save, Upload, Settings, MessageSquare, Download, Eye } from 'lucide-react'
import Sidebar from '../components/Sidebar'

const API = () => import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

function authHeaders() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  return {
    'Content-Type': 'application/json',
    ...(user?.token ? { Authorization: `Bearer ${user.token}` } : {}),
  }
}

const faseNames = {
  1: 'Plan de Tesis',
  2: 'Desarrollo',
  3: 'Dictamen',
  4: 'Sustentación',
}

const faseBadgeColors = {
  completed: 'bg-green-500 text-white',
  'in-progress': 'bg-yellow-400 text-white',
  available: 'bg-blue-500 text-white',
  locked: 'bg-gray-300 text-gray-600',
}

const faseCardColors = {
  completed: 'border-green-500',
  'in-progress': 'border-yellow-400',
  available: 'border-blue-500',
  locked: 'border-gray-200',
}

function AdminPanel() {
  const [tab, setTab] = useState('dashboard')
  const [estudiantes, setEstudiantes] = useState([])
  const [observaciones, setObservaciones] = useState([])
  const [stats, setStats] = useState(null)
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [backupEmail, setBackupEmail] = useState('')
  const [csvText, setCsvText] = useState('')
  const [importing, setImporting] = useState(false)

  useEffect(() => {
    loadDashboard()
    loadEstudiantes()
    loadObservaciones()
  }, [])

  const loadDashboard = async () => {
    try {
      const res = await fetch(`${API()}/admin/estadisticas`, { headers: authHeaders() })
      const data = await res.json()
      setStats(data)
    } catch {}
  }

  const loadEstudiantes = async () => {
    try {
      const res = await fetch(`${API()}/admin/estudiantes`, { headers: authHeaders() })
      const data = await res.json()
      setEstudiantes(data.estudiantes || [])
    } catch {}
    setLoading(false)
  }

  const loadObservaciones = async () => {
    try {
      const res = await fetch(`${API()}/admin/observaciones`, { headers: authHeaders() })
      const data = await res.json()
      setObservaciones(data.observaciones || [])
    } catch {}
  }

  const updateFase = async (userId, fase, status) => {
    try {
      await fetch(`${API()}/admin/estudiantes/${userId}/fase/${fase}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      })
      loadEstudiantes()
    } catch {
      alert('Error al actualizar la fase')
    }
  }

  const updateStep = async (userId, fase, stepId, completed) => {
    try {
      await fetch(`${API()}/admin/estudiantes/${userId}/fase/${fase}/paso/${stepId}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ completed }),
      })
      loadEstudiantes()
    } catch {
      alert('Error al actualizar el paso')
    }
  }

  const resolverObservacion = async (obsId) => {
    try {
      await fetch(`${API()}/admin/observaciones/${obsId}/resolver`, {
        method: 'PUT',
        headers: authHeaders(),
      })
      loadObservaciones()
      loadEstudiantes()
    } catch {
      alert('Error al resolver la observación')
    }
  }

  const handleBackup = async () => {
    try {
      const res = await fetch(`${API()}/admin/backup`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ email: backupEmail }),
      })
      const data = await res.json()
      alert(data.message || 'Backup iniciado correctamente')
    } catch {
      alert('Error al iniciar backup')
    }
  }

  const handleImport = async () => {
    if (!csvText.trim()) return alert('Pega los datos CSV primero')
    setImporting(true)
    try {
      const res = await fetch(`${API()}/admin/importar`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ csv: csvText }),
      })
      const data = await res.json()
      alert(`Importación completada: ${data.importados || 0} estudiantes importados`)
      setCsvText('')
      loadEstudiantes()
      loadDashboard()
    } catch (e) {
      alert('Error al importar: ' + e.message)
    }
    setImporting(false)
  }

  const filtered = estudiantes.filter(e =>
    `${e.nombres} ${e.apellidos} ${e.codigo} ${e.dni}`.toLowerCase().includes(search.toLowerCase())
  )

  const activeFasesEstudiantes = estudiantes.filter(e =>
    Object.values(e.fases || {}).some(s => s === 'in-progress' || s === 'completed')
  ).length

  const tesisCompletadas = estudiantes.filter(e =>
    Object.values(e.fases || {}).every(s => s === 'completed')
  ).length

  const conObservaciones = observaciones.filter(o => !o.resuelto).length

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield },
    { id: 'estudiantes', label: 'Estudiantes', icon: Users },
    { id: 'observaciones', label: 'Observaciones', icon: AlertCircle },
    { id: 'configuracion', label: 'Configuración', icon: Settings },
    { id: 'importar', label: 'Importar', icon: Upload },
  ]

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Sidebar />
      <div className="flex-1 p-8 overflow-y-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl shadow-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Panel de Administración</h1>
            <p className="text-sm text-gray-500">Gestión centralizada del sistema</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map(t => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-lg shadow-blue-200 scale-105'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200 hover:shadow-md'
                }`}
              >
                <Icon size={16} />
                {t.label}
                {t.id === 'observaciones' && conObservaciones > 0 && (
                  <span className="ml-1 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                    {conObservaciones}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {tab === 'dashboard' && (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition-colors">
                    <Users className="w-5 h-5 text-blue-700" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-800">{estudiantes.length}</p>
                <p className="text-sm text-gray-500 mt-1">Total Estudiantes</p>
                <div className="mt-3 w-full bg-blue-100 rounded-full h-1">
                  <div className="bg-blue-600 h-1 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-green-100 rounded-xl group-hover:bg-green-200 transition-colors">
                    <FileText className="w-5 h-5 text-green-700" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-800">{activeFasesEstudiantes}</p>
                <p className="text-sm text-gray-500 mt-1">Con Tesis en Proceso</p>
                <div className="mt-3 w-full bg-green-100 rounded-full h-1">
                  <div className="bg-green-600 h-1 rounded-full" style={{ width: `${estudiantes.length ? (activeFasesEstudiantes / estudiantes.length) * 100 : 0}%` }} />
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-red-100 rounded-xl group-hover:bg-red-200 transition-colors">
                    <AlertCircle className="w-5 h-5 text-red-700" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-800">{conObservaciones}</p>
                <p className="text-sm text-gray-500 mt-1">Con Observaciones</p>
                <div className="mt-3 w-full bg-red-100 rounded-full h-1">
                  <div className="bg-red-600 h-1 rounded-full" style={{ width: `${observaciones.length ? (conObservaciones / observaciones.length) * 100 : 0}%` }} />
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-purple-100 rounded-xl group-hover:bg-purple-200 transition-colors">
                    <CheckCircle className="w-5 h-5 text-purple-700" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-800">{tesisCompletadas}</p>
                <p className="text-sm text-gray-500 mt-1">Tesis Completadas</p>
                <div className="mt-3 w-full bg-purple-100 rounded-full h-1">
                  <div className="bg-purple-600 h-1 rounded-full" style={{ width: `${estudiantes.length ? (tesisCompletadas / estudiantes.length) * 100 : 0}%` }} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Resumen Rápido</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-blue-100/50 rounded-xl">
                  <div className="p-2 bg-blue-200 rounded-lg"><Users className="w-4 h-4 text-blue-700" /></div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Total de estudiantes registrados en el sistema</p>
                    <p className="text-xs text-gray-500">{estudiantes.length} estudiantes</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-50 to-green-100/50 rounded-xl">
                  <div className="p-2 bg-green-200 rounded-lg"><FileText className="w-4 h-4 text-green-700" /></div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Estudiantes con tesis activa</p>
                    <p className="text-xs text-gray-500">{activeFasesEstudiantes} en progreso</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-50 to-purple-100/50 rounded-xl">
                  <div className="p-2 bg-purple-200 rounded-lg"><CheckCircle className="w-4 h-4 text-purple-700" /></div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Tesis completadas exitosamente</p>
                    <p className="text-xs text-gray-500">{tesisCompletadas} completadas</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'estudiantes' && (
          <div>
            <div className="relative mb-6">
              <Search className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar estudiante por nombre, código o DNI..."
                className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <div className="text-center py-16">
                <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-500">Cargando estudiantes...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map(e => {
                  const open = expandedId === e.id
                  const tieneObs = e.tieneObs === true
                  return (
                    <div
                      key={e.id}
                      className={`bg-white rounded-2xl shadow-sm border transition-all duration-200 ${
                        tieneObs
                          ? 'border-red-300 ring-2 ring-red-200 shadow-lg shadow-red-100'
                          : 'border-gray-100 hover:shadow-md'
                      }`}
                    >
                      <button
                        onClick={() => setExpandedId(open ? null : e.id)}
                        className="w-full text-left p-5"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-base font-bold shrink-0 ${
                            tieneObs
                              ? 'bg-red-100 text-red-700 ring-2 ring-red-300'
                              : 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700'
                          }`}>
                            {e.nombres?.charAt(0)}{e.apellidos?.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 truncate">{e.nombres} {e.apellidos}</p>
                            <p className="text-xs text-gray-500 truncate">{e.codigo}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4].map(f => {
                              const status = e.fases?.[f] || 'locked'
                              return (
                                <span
                                  key={f}
                                  title={`Fase ${f}: ${faseNames[f]} - ${status}`}
                                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold cursor-default transition-transform hover:scale-110 ${faseBadgeColors[status]}`}
                                >
                                  {status === 'completed' ? <CheckCircle size={12} /> : f}
                                </span>
                              )
                            })}
                          </div>
                          <div className="text-gray-300">
                            {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </div>
                        </div>

                        {tieneObs && (
                          <div className="mt-3 flex items-center gap-1.5 text-xs text-red-600 bg-red-50 px-3 py-1.5 rounded-lg">
                            <AlertCircle size={12} />
                            <span>Tiene observaciones pendientes</span>
                          </div>
                        )}
                      </button>

                      {open && (
                        <div className="border-t border-gray-100 px-5 pb-5 pt-4 space-y-4 bg-gray-50/50 rounded-b-2xl">
                          {[1, 2, 3, 4].map(f => {
                            const status = e.fases?.[f] || 'locked'
                            const pasos = e.pasos?.[f] || []
                            return (
                              <div key={f} className={`bg-white rounded-xl border-l-4 p-4 ${faseCardColors[status]} shadow-sm`}>
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-sm font-bold text-gray-800">
                                    Fase {f}: {faseNames[f]}
                                  </p>
                                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                    status === 'completed' ? 'bg-green-100 text-green-800' :
                                    status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                                    status === 'available' ? 'bg-blue-100 text-blue-800' :
                                    'bg-gray-100 text-gray-500'
                                  }`}>
                                    {status === 'completed' ? 'Completada' :
                                     status === 'in-progress' ? 'En curso' :
                                     status === 'available' ? 'Disponible' : 'Bloqueada'}
                                  </span>
                                </div>

                                {pasos.length > 0 && (
                                  <div className="space-y-1.5 mt-3">
                                    {pasos.map(p => (
                                      <div key={p.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-gray-50">
                                        <div className="flex items-center gap-2">
                                          <input
                                            type="checkbox"
                                            checked={p.completado || false}
                                            onChange={() => updateStep(e.id, f, p.id, !p.completado)}
                                            className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                          />
                                          <span className={`text-xs ${p.completado ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                                            {p.nombre || `Paso ${p.id}`}
                                          </span>
                                        </div>
                                        {p.completado && (
                                          <CheckCircle size={12} className="text-green-500" />
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <div className="mt-3 flex gap-2">
                                  {status !== 'completed' && status !== 'locked' && (
                                    <button
                                      onClick={() => updateFase(e.id, f, 'completed')}
                                      className="px-3 py-1.5 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs rounded-lg hover:from-green-600 hover:to-green-700 shadow-sm transition-all"
                                    >
                                      Marcar Completada
                                    </button>
                                  )}
                                  {status === 'available' && (
                                    <button
                                      onClick={() => updateFase(e.id, f, 'in-progress')}
                                      className="px-3 py-1.5 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white text-xs rounded-lg hover:from-yellow-500 hover:to-yellow-600 shadow-sm transition-all"
                                    >
                                      Iniciar Fase
                                    </button>
                                  )}
                                </div>
                              </div>
                            )
                          })}

                          {e.tieneObs === true && e.observaciones?.length > 0 && (
                            <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                              <div className="flex items-center gap-2 mb-3">
                                <AlertCircle size={14} className="text-red-600" />
                                <p className="text-sm font-bold text-red-800">Observaciones</p>
                              </div>
                              <div className="space-y-2">
                                {e.observaciones.map(o => (
                                  <div key={o.id} className="flex items-start justify-between bg-white p-3 rounded-lg border border-red-100">
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs text-gray-700">{o.texto || o.descripcion}</p>
                                      <p className="text-[10px] text-gray-400 mt-1">
                                        {o.fecha ? new Date(o.fecha).toLocaleDateString() : ''}
                                        {o.remitente ? ` · ${o.remitente}` : ''}
                                      </p>
                                    </div>
                                    {!o.resuelto && (
                                      <button
                                        onClick={() => resolverObservacion(o.id)}
                                        className="ml-3 px-3 py-1.5 bg-gradient-to-r from-green-500 to-green-600 text-white text-[10px] rounded-lg hover:from-green-600 hover:to-green-700 shadow-sm shrink-0 transition-all"
                                      >
                                        Resolver
                                      </button>
                                    )}
                                    {o.resuelto && (
                                      <span className="ml-3 text-[10px] text-green-600 font-semibold shrink-0 flex items-center gap-1">
                                        <CheckCircle size={10} /> Resuelta
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}

                {filtered.length === 0 && (
                  <div className="col-span-full text-center py-16 text-gray-500">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="font-medium">No se encontraron estudiantes</p>
                    <p className="text-sm text-gray-400 mt-1">Intenta con otro término de búsqueda</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'observaciones' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-800">Todas las Observaciones</h2>
                  <p className="text-sm text-gray-500">
                    {conObservaciones} pendientes · {observaciones.length} totales
                  </p>
                </div>
              </div>
            </div>

            {observaciones.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
                <p className="font-medium">No hay observaciones registradas</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {observaciones.map(o => (
                  <div key={o.id} className="p-5 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold text-gray-800">
                            {o.estudiante?.nombres} {o.estudiante?.apellidos}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            {o.estudiante?.codigo}
                          </span>
                          <span className={`ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            o.resuelto
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {o.resuelto ? 'Resuelta' : 'Pendiente'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{o.texto || o.descripcion}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-[10px] text-gray-400">
                            {o.fecha ? new Date(o.fecha).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                          {o.remitente && (
                            <span className="text-[10px] text-gray-400">por {o.remitente}</span>
                          )}
                        </div>
                      </div>
                      {!o.resuelto && (
                        <button
                          onClick={() => resolverObservacion(o.id)}
                          className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs rounded-lg hover:from-green-600 hover:to-green-700 shadow-sm shrink-0 transition-all"
                        >
                          Marcar Resuelta
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'configuracion' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <Save className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="text-lg font-bold text-gray-800">Copia de Seguridad</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Correo para notificaciones de backup
                  </label>
                  <input
                    type="email"
                    value={backupEmail}
                    onChange={e => setBackupEmail(e.target.value)}
                    placeholder="admin@university.edu"
                    className="w-full max-w-md px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={handleBackup}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-900 to-blue-700 text-white text-sm rounded-xl hover:from-blue-800 hover:to-blue-600 shadow-md transition-all"
                >
                  <Download size={16} />
                  Realizar Backup Ahora
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-green-100 rounded-xl">
                  <Upload className="w-5 h-5 text-green-600" />
                </div>
                <h2 className="text-lg font-bold text-gray-800">Importar Estudiantes</h2>
              </div>
              <p className="text-sm text-gray-500 mb-4">
                Sube un archivo CSV con los campos: dni, codigo, nombres, apellidos, email
              </p>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept=".csv"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const text = await file.text()
                    setCsvText(text)
                  }}
                  className="block text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            </div>
          </div>
        )}

        {tab === 'importar' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-100 rounded-xl">
                <Upload className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">Importar Estudiantes desde CSV</h2>
                <p className="text-sm text-gray-500">Formato: dni, codigo, nombres, apellidos, email</p>
              </div>
            </div>

            <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <p className="text-xs text-gray-500 font-mono mb-2">Ejemplo:</p>
              <code className="text-xs text-gray-600 font-mono">
                12345678,2024001,Juan,Pérez López,juan.perez@example.com{'\n'}
                87654321,2024002,María,García Torres,maria.garcia@example.com
              </code>
            </div>

            <textarea
              value={csvText}
              onChange={e => setCsvText(e.target.value)}
              placeholder="Pega aquí los datos CSV..."
              rows={10}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono resize-y"
            />

            <div className="mt-4 flex items-center gap-4">
              <button
                onClick={handleImport}
                disabled={importing || !csvText.trim()}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md ${
                  importing || !csvText.trim()
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-900 to-blue-700 text-white hover:from-blue-800 hover:to-blue-600'
                }`}
              >
                {importing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Importando...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    Importar Estudiantes
                  </>
                )}
              </button>
              {csvText.trim() && (
                <span className="text-xs text-gray-400">
                  {csvText.trim().split('\n').length} estudiante(s) detectados
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminPanel
