import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap, LogOut, PartyPopper, HelpCircle, FileCheck2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { authApi } from '../services/api'

const NUEVOS_SISTEMAS = [
  { to: '/eventos', label: 'Eventos', icon: PartyPopper },
  { to: '/faq', label: 'FAQ', icon: HelpCircle },
  { to: '/convalidacion', label: 'Convalidación', icon: FileCheck2 },
]

function Navbar() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || 'null')
    setUser(u)
  }, [])

  const handleLogout = async () => {
    try { await authApi.logout() } catch {}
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
            <div className="flex items-center gap-2">
              {NUEVOS_SISTEMAS.map(sistema => {
                const Icono = sistema.icon
                return (
                  <Link
                    key={sistema.to}
                    to={sistema.to}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg font-semibold text-sm transition hover:scale-105"
                  >
                    <Icono size={15} className="text-cyan-300" />
                    <span>{sistema.label}</span>
                    <span className="text-[8px] bg-cyan-400 text-blue-950 px-1.5 py-0.5 rounded-full font-black tracking-wider">NUEVO</span>
                  </Link>
                )
              })}
            </div>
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
