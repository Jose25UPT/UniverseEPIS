import { useState, useEffect } from 'react'
import { Award, Search, GraduationCap, Mail, Calendar } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { directoryApi } from '../services/api'

function Egresados() {
  const [egresados, setEgresados] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    directoryApi.getEgresados().then(d => { setEgresados(d.egresados || []); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const filtered = egresados.filter(e =>
    `${e.nombres} ${e.apellidos} ${e.codigo}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-6">
          <Award className="w-8 h-8 text-blue-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Egresados</h1>
            <p className="text-sm text-gray-500">Directorio de egresados y bachilleres EPIS</p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Buscar egresado por nombre o código..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-full text-center py-12 text-gray-500">Cargando...</div>
          ) : filtered.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <GraduationCap className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No se encontraron egresados</p>
            </div>
          ) : filtered.map(e => (
            <div key={e.id} className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-purple-600">{e.nombres?.charAt(0)}{e.apellidos?.charAt(0)}</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{e.nombres} {e.apellidos}</p>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${e.tipo === 'BACHILLER' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                    {e.tipo}
                  </span>
                </div>
              </div>
              <div className="space-y-1 text-sm text-gray-500">
                <div className="flex items-center gap-2"><Mail size={14} /> {e.email}</div>
                <div className="flex items-center gap-2"><GraduationCap size={14} /> {e.codigo}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Egresados
