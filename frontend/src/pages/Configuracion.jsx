import { useState } from 'react'
import { Settings, User, Bell, Shield, Lock, Eye, EyeOff, Save } from 'lucide-react'
import Sidebar from '../components/Sidebar'

function Configuracion() {
  const [showPass, setShowPass] = useState(false)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    notificaciones: true,
    emailSemanal: false,
    recordatorios: true,
  })

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-6">
          <Settings className="w-8 h-8 text-blue-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Configuración</h1>
            <p className="text-sm text-gray-500">Preferencias de la plataforma</p>
          </div>
        </div>

        {saved && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <Save size={16} /> Configuración guardada
          </div>
        )}

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-gray-800">Perfil</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombres</label>
                <input type="text" className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm bg-gray-50 text-gray-500" value="Juan Carlos" disabled />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Apellidos</label>
                <input type="text" className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm bg-gray-50 text-gray-500" value="Pérez López" disabled />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Correo</label>
                <input type="email" className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm bg-gray-50 text-gray-500" value="jperez@upt.pe" disabled />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-gray-800">Notificaciones</h3>
            </div>
            <div className="space-y-3">
              {[
                { key: 'notificaciones', label: 'Notificaciones en la plataforma', desc: 'Recibir notificaciones sobre avances de fases' },
                { key: 'emailSemanal', label: 'Resumen semanal por correo', desc: 'Reporte semanal de actividades' },
                { key: 'recordatorios', label: 'Recordatorios de fechas límite', desc: 'Alertas de vencimiento de plazos' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{item.label}</p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                  <button onClick={() => setForm({ ...form, [item.key]: !form[item.key] })}
                    className={`w-11 h-6 rounded-full transition relative ${form[item.key] ? 'bg-blue-600' : 'bg-gray-300'}`}>
                    <div className={`w-5 h-5 bg-white rounded-full shadow-sm absolute top-0.5 transition ${form[item.key] ? 'left-5' : 'left-0.5'}`}></div>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-gray-800">Seguridad</h3>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cambiar Contraseña</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input type={showPass ? 'text' : 'password'} className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Nueva contraseña" />
                  <button onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3">
                    {showPass ? <EyeOff size={16} className="text-gray-400" /> : <Eye size={16} className="text-gray-400" />}
                  </button>
                </div>
                <button className="px-4 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 transition">Actualizar</button>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 bg-blue-900 text-white rounded-xl font-semibold hover:bg-blue-800 transition">
              <Save size={16} /> Guardar Cambios
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Configuracion
