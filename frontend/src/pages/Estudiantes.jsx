import { useState, useEffect } from 'react'
import { Users, Search, Mail, GraduationCap, Hash } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { directoryApi } from '../services/api'

function Estudiantes() {
  const [estudiantes, setEstudiantes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    directoryApi.getEstudiantes().then(d => { setEstudiantes(d.estudiantes || []); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const filtered = estudiantes.filter(e =>
    `${e.nombres} ${e.apellidos} ${e.codigo} ${e.dni}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-6">
          <Users className="w-8 h-8 text-blue-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Estudiantes</h1>
            <p className="text-sm text-gray-500">Directorio de estudiantes EPIS</p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Buscar por nombre, código o DNI..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Cargando...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="text-left p-4">Estudiante</th>
                    <th className="text-left p-4">Código</th>
                    <th className="text-left p-4">DNI</th>
                    <th className="text-left p-4">Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map(e => (
                    <tr key={e.id} className="hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-xs font-bold text-blue-600">{e.nombres?.charAt(0)}{e.apellidos?.charAt(0)}</span>
                          </div>
                          <span className="font-medium text-gray-800">{e.nombres} {e.apellidos}</span>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">{e.codigo}</td>
                      <td className="p-4 text-gray-600">{e.dni}</td>
                      <td className="p-4 text-gray-600">{e.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No se encontraron estudiantes</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Estudiantes
