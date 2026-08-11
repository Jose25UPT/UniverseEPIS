import { useState, useEffect } from 'react'
import { Users, User, Mail, BookOpen, FileText, Calendar, Clock, CheckCircle, AlertCircle, GraduationCap } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { directoryApi } from '../services/api'

function Tutoria() {
  const [tutorData, setTutorData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    directoryApi.getTutoria().then(d => { setTutorData(d.tutor); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-6">
          <Users className="w-8 h-8 text-blue-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Tutoría</h1>
            <p className="text-sm text-gray-500">Asignación de asesor de tesis</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Cargando...</div>
        ) : !tutorData ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <GraduationCap className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-bold text-gray-800 mb-2">Sin Asesor Asignado</h3>
            <p className="text-gray-500 text-sm mb-4">Aún no tienes un asesor de tesis asignado. Debes iniciar la Fase I para que se te designe un asesor.</p>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 inline-block text-left">
              <p className="text-sm text-blue-800">Una vez que inicies tu trámite de Fase I, el Director de Escuela propondrá un asesor y se emitirá la Resolución de designación correspondiente.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <User size={18} /> Asesor Asignado
              </h3>
              {tutorData.docente ? (
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-xl font-bold text-blue-600">{tutorData.docente.nombres?.charAt(0)}{tutorData.docente.apellidos?.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{tutorData.docente.nombres} {tutorData.docente.apellidos}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                      <Mail size={14} /> {tutorData.docente.email}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">Código: {tutorData.docente.codigo}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">Información del docente no disponible</p>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-gray-800 mb-3">Tesis Asignada</h3>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FileText size={16} className="text-blue-500" />
                <span>{tutorData.titulo}</span>
              </div>
              <span className="inline-block mt-2 px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700">{tutorData.estado}</span>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-800 flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                El asesor te guiará durante todo el proceso de desarrollo de tu tesis. Puedes contactarlo por correo o a través de la mensajería interna de la plataforma.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Tutoria
