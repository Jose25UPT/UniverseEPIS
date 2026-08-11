import { useState } from 'react'
import { BarChart3, FileText, Download, FileSpreadsheet, Printer, Calendar, Users, GraduationCap, BookOpen } from 'lucide-react'
import Sidebar from '../components/Sidebar'

const reportes = [
  { id: 1, nombre: 'Reporte de Avance de Tesis', desc: 'Estado actual de todas las fases de tesis por estudiante', icon: FileText, formato: 'PDF' },
  { id: 2, nombre: 'Reporte de Prácticas', desc: 'Horas acumuladas y estado de prácticas preprofesionales', icon: BarChart3, formato: 'PDF' },
  { id: 3, nombre: 'Nómina de Estudiantes', desc: 'Listado completo de estudiantes matriculados', icon: Users, formato: 'XLSX' },
  { id: 4, nombre: 'Historial de Fases', desc: 'Línea de tiempo de progreso por fase', icon: BookOpen, formato: 'PDF' },
  { id: 5, nombre: 'Reporte de Egresados', desc: 'Egresados y bachilleres por periodo académico', icon: GraduationCap, formato: 'XLSX' },
  { id: 6, nombre: 'Calendario Académico', desc: 'Eventos y fechas importantes del semestre', icon: Calendar, formato: 'PDF' },
]

function Reportes() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleDownload = (reporte) => {
    setLoading(true)
    setSuccess('')
    setTimeout(() => {
      setLoading(false)
      setSuccess(`Reporte "${reporte.nombre}" generado en formato ${reporte.formato}`)
      setTimeout(() => setSuccess(''), 3000)
    }, 1000)
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-8 h-8 text-blue-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Reportes</h1>
            <p className="text-sm text-gray-500">Generación de reportes y estadísticas</p>
          </div>
        </div>

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">{success}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportes.map(r => {
            const Icon = r.icon
            return (
              <div key={r.id} className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="px-2 py-0.5 text-xs font-semibold rounded bg-gray-100 text-gray-600">{r.formato}</span>
                </div>
                <h3 className="font-semibold text-gray-800 mb-1">{r.nombre}</h3>
                <p className="text-sm text-gray-500 mb-4">{r.desc}</p>
                <button onClick={() => handleDownload(r)} disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-900 text-white rounded-lg text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 transition">
                  <Download size={14} /> {loading ? 'Generando...' : 'Descargar'}
                </button>
              </div>
            )
          })}
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-800 flex items-start gap-2">
            <BarChart3 size={16} className="mt-0.5 shrink-0" />
            Los reportes se generan con datos en tiempo real desde la base de datos. Los formatos disponibles son PDF y XLSX.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Reportes
