import { useState } from 'react'
import { Library, Search, FileText, Download, BookOpen, ExternalLink, Filter } from 'lucide-react'
import Sidebar from '../components/Sidebar'

const documentos = [
  { id: 1, titulo: 'Reglamento para Optar Grados y Títulos', tipo: 'PDF', categoria: 'Normativa', fecha: '2024', desc: 'Resolución N° 313-2024-UPT-CU' },
  { id: 2, titulo: 'Guía de Elaboración de Plan de Tesis', tipo: 'PDF', categoria: 'Guía', fecha: '2024', desc: 'Lineamientos para la Fase I' },
  { id: 3, titulo: 'Formato de Plan de Tesis', tipo: 'DOCX', categoria: 'Formato', fecha: '2024', desc: 'Plantilla oficial para presentación' },
  { id: 4, titulo: 'Ficha de Evaluación de Plan de Tesis', tipo: 'PDF', categoria: 'Evaluación', fecha: '2024', desc: 'Para uso del Jurado Evaluador' },
  { id: 5, titulo: 'Guía de Desarrollo de Tesis', tipo: 'PDF', categoria: 'Guía', fecha: '2024', desc: 'Lineamientos para la Fase II' },
  { id: 6, titulo: 'Formato de Informe de Conformidad', tipo: 'DOCX', categoria: 'Formato', fecha: '2024', desc: 'Informe del asesor' },
  { id: 7, titulo: 'Reglamento de Prácticas Preprofesionales', tipo: 'PDF', categoria: 'Normativa', fecha: '2023', desc: 'Normas para prácticas' },
  { id: 8, titulo: 'Guía de Sustentación de Tesis', tipo: 'PDF', categoria: 'Guía', fecha: '2024', desc: 'Lineamientos para la Fase IV' },
]

function Biblioteca() {
  const [search, setSearch] = useState('')
  const [categoria, setCategoria] = useState('')

  const filtered = documentos.filter(d =>
    (!categoria || d.categoria === categoria) &&
    `${d.titulo} ${d.desc}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-6">
          <Library className="w-8 h-8 text-blue-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Biblioteca Digital</h1>
            <p className="text-sm text-gray-500">Documentos, guías y formatos oficiales</p>
          </div>
        </div>

        <div className="flex gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Buscar documentos..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={categoria} onChange={e => setCategoria(e.target.value)}>
            <option value="">Todas</option>
            <option value="Normativa">Normativa</option>
            <option value="Guía">Guías</option>
            <option value="Formato">Formatos</option>
            <option value="Evaluación">Evaluación</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(d => (
            <div key={d.id} className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                </div>
                <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">{d.tipo}</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">{d.titulo}</h3>
              <p className="text-xs text-gray-500 mb-1">{d.desc}</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-gray-400">{d.categoria} · {d.fecha}</span>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Library className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No se encontraron documentos</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Biblioteca
