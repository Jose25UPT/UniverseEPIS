import { useState, useEffect } from 'react'
import { Briefcase, MapPin, Clock, Building, Search, Plus, X } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { bolsaApi } from '../services/api'

function BolsaTrabajo() {
  const [ofertas, setOfertas] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ titulo: '', empresa: '', descripcion: '', requisitos: '', tipo: 'PREPROFESIONALES', modalidad: 'presencial', ubicacion: '', contacto: '' })

  useEffect(() => { loadOfertas() }, [])

  const loadOfertas = async () => {
    try {
      const data = await bolsaApi.getAll()
      setOfertas(data.ofertas || [])
    } catch {} finally { setLoading(false) }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await bolsaApi.create(form)
      setShowForm(false)
      setForm({ titulo: '', empresa: '', descripcion: '', requisitos: '', tipo: 'PREPROFESIONALES', modalidad: 'presencial', ubicacion: '', contacto: '' })
      loadOfertas()
    } catch (err) { alert(err.message) }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Bolsa de Trabajo</h1>
            <p className="text-sm text-gray-500">Ofertas laborales y prácticas para estudiantes EPIS</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-900 text-white rounded-xl hover:bg-blue-800 text-sm font-semibold">
            {showForm ? <X size={16} /> : <Plus size={16} />}
            {showForm ? 'Cancelar' : 'Publicar Oferta'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-blue-200">
            <h3 className="font-bold text-gray-800 mb-4">Nueva Oferta Laboral</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Título del Puesto</label>
                  <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Empresa</label>
                  <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" value={form.empresa} onChange={e => setForm({ ...form, empresa: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Descripción</label>
                <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows="3" value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Requisitos</label>
                <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows="2" value={form.requisitos} onChange={e => setForm({ ...form, requisitos: e.target.value })} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
                    <option value="PRACTICAS">Prácticas</option>
                    <option value="PREPROFESIONALES">Pre-profesionales</option>
                    <option value="PROFESIONALES">Profesionales</option>
                    <option value="TIEMPO_COMPLETO">Tiempo Completo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Modalidad</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" value={form.modalidad} onChange={e => setForm({ ...form, modalidad: e.target.value })}>
                    <option value="presencial">Presencial</option>
                    <option value="remoto">Remoto</option>
                    <option value="hibrido">Híbrido</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Ubicación</label>
                  <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" value={form.ubicacion} onChange={e => setForm({ ...form, ubicacion: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Contacto</label>
                <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" value={form.contacto} onChange={e => setForm({ ...form, contacto: e.target.value })} />
              </div>
              <button type="submit" className="px-6 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 text-sm font-semibold">Publicar</button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-8 text-gray-500">Cargando ofertas...</div>
        ) : ofertas.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm">
            <Briefcase className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500">No hay ofertas disponibles</p>
            <p className="text-xs text-gray-400 mt-1">Las publicaciones aparecerán aquí</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {ofertas.map(oferta => (
              <div key={oferta.id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <Building className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">{oferta.titulo}</h3>
                      <p className="text-sm text-gray-600">{oferta.empresa}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><MapPin size={12} />{oferta.ubicacion || 'No especificada'}</span>
                        <span className="flex items-center gap-1"><Briefcase size={12} />{oferta.tipo}</span>
                        <span className="flex items-center gap-1"><Clock size={12} />{oferta.modalidad}</span>
                      </div>
                    </div>
                  </div>
                </div>
                {oferta.descripcion && <p className="text-sm text-gray-600 mt-3">{oferta.descripcion}</p>}
                {oferta.requisitos && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-gray-500 mb-1">Requisitos:</p>
                    <p className="text-sm text-gray-600">{oferta.requisitos}</p>
                  </div>
                )}
                {oferta.contacto && (
                  <div className="mt-3 pt-3 border-t text-xs text-gray-400">
                    Contacto: {oferta.contacto}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default BolsaTrabajo
