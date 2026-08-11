import { useState, useEffect } from 'react'
import { User, Mail, Hash, BookOpen, Calendar, MapPin } from 'lucide-react'
import Sidebar from '../components/Sidebar'

function Perfil() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || 'null')
    setUser(u)
  }, [])

  if (!user) return null

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Mi Perfil</h1>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 text-center">
              <div className="w-24 h-24 bg-blue-900 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
                {user.nombres?.charAt(0)}{user.apellidos?.charAt(0)}
              </div>
              <h2 className="text-xl font-bold text-gray-800">{user.nombres} {user.apellidos}</h2>
              <p className="text-sm text-gray-500">{user.tipo || 'ESTUDIANTE'}</p>
              {user.codigo && <p className="text-xs text-gray-400 mt-1">Código: {user.codigo}</p>}
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-gray-800 mb-4">Información Personal</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <User size={18} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Nombres y Apellidos</p>
                    <p className="text-sm font-medium text-gray-800">{user.nombres} {user.apellidos}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Mail size={18} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Correo Electrónico</p>
                    <p className="text-sm font-medium text-gray-800">{user.email || '——'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Hash size={18} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">DNI</p>
                    <p className="text-sm font-medium text-gray-800">{user.dni || '——'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <BookOpen size={18} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Tipo de Usuario</p>
                    <p className="text-sm font-medium text-gray-800">{user.tipo || 'ESTUDIANTE'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Perfil
