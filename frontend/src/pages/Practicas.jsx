import { useState, useEffect } from 'react'
import { Briefcase, Plus, Building2, Clock, CheckCircle, AlertCircle, X } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { practicasApi } from '../services/api'

function Practicas() {
  const [practicas, setPracticas] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ empresa: '', horas: '', tipo: 'PREPROFESIONAL', periodo: '' })
  const [error, setError] = useState('')

  useEffect(() => { load() }, [])
  const load = async () => {
    try {
      const data = await practicasApi.getAll()
      setPracticas(data.practicas || [])
    } catch {} finally { setLoading(false) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await practicasApi.create({ ...form, horas: parseInt(form.horas) })
      setShowForm(false)
      setForm({ empresa: '', horas: '', tipo: 'PREPROFESIONAL', periodo: '' })
      load()
    } catch (err) { setError(err.message) }
  }

  const totalHoras = practicas.reduce((a, p) => a + (p.horas || 0), 0)
  const horasRequeridas = 360
  const progreso = Math.min(100, Math.round((totalHoras / horasRequeridas) * 100))
  const enProceso = practicas.filter(p => p.estado === 'en-proceso').length
  const completadas = practicas.filter(p => p.estado === 'completado' || p.estado === 'aprobado').length
  const statusColor = { pendiente: 'bg-yellow-100 text-yellow-700', 'en-proceso': 'bg-blue-100 text-blue-700', completado: 'bg-green-100 text-green-700', aprobado: 'bg-green-100 text-green-700' }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-blue-900" />
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Prácticas Preprofesionales</h1>
              <p className="text-sm text-gray-500">Registro y seguimiento de prácticas</p>
            </div>
          </div>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 transition">
            <Plus size={16} /> Registrar Práctica
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500">
            <Clock className="w-6 h-6 text-blue-600 mb-2" />
            <p className="text-2xl font-bold text-gray-800">{totalHoras}h</p>
            <p className="text-xs text-gray-500">de {horasRequeridas}h requeridas</p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div className="bg-blue-500 h-2 rounded-full transition-all" style={{ width: `${progreso}%` }}></div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-yellow-500">
            <AlertCircle className="w-6 h-6 text-yellow-600 mb-2" />
            <p className="text-2xl font-bold text-gray-800">{practicas.length}</p>
            <p className="text-xs text-gray-500">prácticas registradas</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500">
            <Briefcase className="w-6 h-6 text-blue-600 mb-2" />
            <p className="text-2xl font-bold text-blue-600">{enProceso}</p>
            <p className="text-xs text-gray-500">en proceso</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-green-500">
            <CheckCircle className="w-6 h-6 text-green-600 mb-2" />
            <p className="text-2xl font-bold text-green-600">{completadas}</p>
            <p className="text-xs text-gray-500">completadas</p>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowForm(false)}>
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">Nueva Práctica</h3>
                <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
              </div>
              {error && <div className="mb-4 bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm">{error}</div>}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                  <input type="text" required className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" value={form.empresa} onChange={e => setForm({ ...form, empresa: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Horas</label>
                    <input type="number" required min="1" className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" value={form.horas} onChange={e => setForm({ ...form, horas: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                    <select className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
                      <option value="PREPROFESIONAL">Preprofesional</option>
                      <option value="PROFESIONAL">Profesional</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Periodo</label>
                  <input type="text" className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="ej: 2024-II" value={form.periodo} onChange={e => setForm({ ...form, periodo: e.target.value })} />
                </div>
                <button type="submit" className="w-full py-2.5 bg-blue-900 text-white rounded-xl font-semibold hover:bg-blue-800 transition">Guardar</button>
              </form>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-4 border-b">
            <h3 className="font-bold text-gray-800">Historial de Prácticas</h3>
          </div>
          {loading ? (
            <div className="p-8 text-center text-gray-500">Cargando...</div>
          ) : practicas.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Building2 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No has registrado prácticas aún</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="text-left p-4">Empresa</th>
                    <th className="text-left p-4">Tipo</th>
                    <th className="text-left p-4">Periodo</th>
                    <th className="text-left p-4">Horas</th>
                    <th className="text-left p-4">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {practicas.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-800">{p.empresa}</td>
                      <td className="p-4 text-gray-600">{p.tipo === 'PREPROFESIONAL' ? 'Preprofesional' : 'Profesional'}</td>
                      <td className="p-4 text-gray-600">{p.periodo || '—'}</td>
                      <td className="p-4 font-semibold text-gray-800">{p.horas}h</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 text-xs rounded-full ${statusColor[p.estado] || 'bg-gray-100 text-gray-500'}`}>
                          {p.estado === 'pendiente' ? 'Pendiente' : p.estado === 'en-proceso' ? 'En proceso' : p.estado === 'completado' ? 'Completado' : p.estado || '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Practicas
