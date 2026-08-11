import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap, LogOut } from 'lucide-react'
import { useState } from 'react'
import { authApi } from '../services/api'

function Navbar() {
  const navigate = useNavigate()
  const [user] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))

  const handleLogout = async () => {
    try { await authApi.logout() } catch { /* sin conexión: se ignora */ }
    localStorage.removeItem('user')
    navigate('/')
  }

  return (
    <nav className="bg-gradient-to-r from-blue-900 to-blue-950 text-white shadow-lg">
      <div className="container mx-auto px-6 py-3">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <Link to="/" className="flex items-center space-x-3">
            <GraduationCap size={28} />
            <div>
              <h1 className="text-lg font-bold leading-tight">UNIVERSE EPIS</h1>
              <p className="text-[10px] text-blue-300 leading-tight">Universidad Privada de Tacna</p>
            </div>
          </Link>
          <div className="flex items-center space-x-4 flex-wrap gap-y-2">
            {user ? (
              <>
                <span className="text-sm text-blue-200">{user.nombres} {user.apellidos}</span>
                <button onClick={handleLogout} className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm transition">
                  <LogOut size={16} />
                  <span>Cerrar Sesión</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 hover:bg-blue-800 rounded-lg text-sm transition">Iniciar Sesión</Link>
                <Link to="/registro" className="px-4 py-2 bg-white text-blue-900 rounded-lg hover:bg-gray-100 transition font-semibold text-sm">Registrarse</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
