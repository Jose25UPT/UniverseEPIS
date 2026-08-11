import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  User,
  Users,
  GraduationCap,
  BookOpen,
  Briefcase,
  FileText,
  ClipboardCheck,
  Presentation,
  Calendar,
  MessageSquare,
  Shield,
  Settings,
  Library,
  Building,
  Bot,
  BookMarked,
  PartyPopper,
  HelpCircle,
  FileCheck2,
} from 'lucide-react'

const roles = {
  ADMIN: {
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { separator: true },
      { label: 'Eventos', icon: PartyPopper, path: '/eventos', highlight: true },
      { label: 'FAQ', icon: HelpCircle, path: '/faq', highlight: true },
      { label: 'Convalidación', icon: FileCheck2, path: '/convalidacion', highlight: true },
      { separator: true },
      { label: 'Admin Panel', icon: Shield, path: '/admin' },
      { label: 'Estudiantes', icon: Users, path: '/estudiantes' },
      { label: 'Docentes', icon: GraduationCap, path: '/docentes' },
      { separator: true },
      { label: 'Mensajería', icon: MessageSquare, path: '/mensajeria' },
      { label: 'Configuración', icon: Settings, path: '/configuracion' },
    ],
  },
  DOCENTE: {
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { separator: true },
      { label: 'Eventos', icon: PartyPopper, path: '/eventos', highlight: true },
      { label: 'FAQ', icon: HelpCircle, path: '/faq', highlight: true },
      { label: 'Convalidación', icon: FileCheck2, path: '/convalidacion', highlight: true },
      { separator: true },
      { label: 'Estudiantes', icon: Users, path: '/estudiantes' },
      { separator: true },
      { label: 'Mensajería', icon: MessageSquare, path: '/mensajeria' },
    ],
  },
  ESTUDIANTE: {
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { label: 'Perfil', icon: User, path: '/perfil' },
      { separator: true },
      { label: 'Eventos', icon: PartyPopper, path: '/eventos', highlight: true },
      { label: 'FAQ', icon: HelpCircle, path: '/faq', highlight: true },
      { label: 'Convalidación', icon: FileCheck2, path: '/convalidacion', highlight: true },
      { separator: true },
      { label: 'Fase I', icon: FileText, path: '/fase-1' },
      { label: 'Fase II', icon: BookOpen, path: '/fase-2' },
      { label: 'Fase III', icon: ClipboardCheck, path: '/fase-3' },
      { label: 'Fase IV', icon: Presentation, path: '/fase-4' },
      { separator: true },
      { label: 'Prácticas', icon: Briefcase, path: '/practicas' },
      { label: 'Tutoría', icon: Users, path: '/tutoria' },
      { label: 'Biblioteca', icon: Library, path: '/biblioteca' },
      { label: 'Bolsa Trabajo', icon: Building, path: '/bolsa-trabajo' },
      { label: 'Cronograma', icon: Calendar, path: '/cronograma' },
      { label: 'Mensajería', icon: MessageSquare, path: '/mensajeria' },
      { separator: true },
      { label: 'Asistente IA', icon: Bot, path: '/asistente' },
    ],
  },
}

const roleKeys = Object.keys(roles)

function getRoleFromUser(user) {
  if (!user) return null
  const raw = (user.rol || user.tipo || '').toUpperCase()
  return roleKeys.includes(raw) ? raw : null
}

function Sidebar() {
  const location = useLocation()
  const [user, setUser] = useState(null)

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || 'null')
    setUser(u)
  }, [])

  const role = getRoleFromUser(user)
  const menuConfig = role && roles[role] ? roles[role] : roles.ESTUDIANTE

  return (
    <aside className="w-64 bg-gradient-to-b from-blue-900 to-blue-950 text-white min-h-screen flex flex-col shadow-xl overflow-y-auto sticky top-0 h-screen shrink-0">
      <div className="p-5 border-b border-blue-800">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center shadow-md">
            <BookMarked className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold leading-tight">UNIVERSE</h2>
            <p className="text-xs text-blue-300">EPIS - UPT</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {menuConfig.items.map((item, index) => {
          if (item.separator) {
            return <div key={index} className="border-t border-blue-800 my-2" />
          }
          const Icon = item.icon
          const isActive = location.pathname === item.path
          const highlight = item.highlight
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                highlight && !isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-200 border border-cyan-400/30 hover:from-cyan-500/30 hover:text-white shadow-inner'
                  : isActive
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-semibold shadow-md'
                  : 'text-blue-100 hover:bg-blue-800 hover:text-white'
              }`}
            >
              <Icon size={18} />
              <span className="flex-1">{item.label}</span>
              {highlight && !isActive && (
                <span className="text-[8px] font-bold bg-cyan-400 text-blue-950 px-1.5 py-0.5 rounded-full">NUEVO</span>
              )}
            </Link>
          )
        })}
      </nav>

      {user && (
        <div className="p-4 border-t border-blue-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
              {(user.nombres || user.nombre || 'U').charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user.nombres || user.nombre || 'Usuario'}
              </p>
              <p className="text-[10px] text-blue-300 uppercase tracking-wider">{role || 'USUARIO'}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}

export default Sidebar
