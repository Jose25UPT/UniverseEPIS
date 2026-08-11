import { useState, useEffect } from 'react'
import { BookOpen, Search, GraduationCap, Clock, Hash } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { directoryApi } from '../services/api'

function Cursos() {
  const [cursos, setCursos] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    directoryApi.getCursos().then(d => { setCursos(d.cursos || []); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const filtered = cursos.filter(c =>
    `${c.nombre} ${c.codigo} ${c.semestre}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-6">
          <BookOpen className="w-8 h-8 text-blue-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Cursos</h1>
            <p className="text-sm text-gray-500">Plan de estudios de Ingeniería de Sistemas</p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Buscar curso..."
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
                    <th className="text-left p-4">Curso</th>
                    <th className="text-left p-4">Código</th>
                    <th className="text-left p-4">Semestre</th>
                    <th className="text-left p-4">Créditos</th>
                    <th className="text-left p-4">Ciclo</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-800">{c.nombre}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">{c.codigo}</span>
                      </td>
                      <td className="p-4 text-gray-600">
                        <div className="flex items-center gap-1">
                          <GraduationCap size={14} /> {c.semestre}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <Hash size={14} className="text-gray-400" />
                          <span className="font-semibold text-gray-800">{c.creditos}</span>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">{c.ciclo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No se encontraron cursos</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Cursos
