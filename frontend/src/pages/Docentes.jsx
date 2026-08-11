import { useState, useEffect } from 'react'
import { GraduationCap, Search, Mail, BookOpen, Users } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { directoryApi } from '../services/api'

function Docentes() {
  const [docentes, setDocentes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    directoryApi.getDocentes().then(d => { setDocentes(d.docentes || []); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const filtered = docentes.filter(d =>
    `${d.nombres} ${d.apellidos} ${d.codigo}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-6">
          <GraduationCap className="w-8 h-8 text-blue-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Docentes</h1>
            <p className="text-sm text-gray-500">Plana docente de la EPIS</p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Buscar docente..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-full text-center py-12 text-gray-500">Cargando...</div>
          ) : filtered.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No se encontraron docentes</p>
            </div>
          ) : filtered.map(d => (
            <div key={d.id} className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-lg font-bold text-green-600">{d.nombres?.charAt(0)}{d.apellidos?.charAt(0)}</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{d.nombres} {d.apellidos}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-0.5">
                    <Mail size={14} /> {d.email}
                  </div>
                  <p className="text-xs text-gray-400">Código: {d.codigo}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Docentes
