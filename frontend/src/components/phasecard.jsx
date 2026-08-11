import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'

const colorMap = {
  blue: {
    border: 'border-blue-500',
    icon: 'text-blue-600',
    bg: 'bg-blue-600',
    hover: 'hover:bg-blue-700',
  },
  green: {
    border: 'border-green-500',
    icon: 'text-green-600',
    bg: 'bg-green-600',
    hover: 'hover:bg-green-700',
  },
  yellow: {
    border: 'border-yellow-500',
    icon: 'text-yellow-600',
    bg: 'bg-yellow-600',
    hover: 'hover:bg-yellow-700',
  },
  purple: {
    border: 'border-purple-500',
    icon: 'text-purple-600',
    bg: 'bg-purple-600',
    hover: 'hover:bg-purple-700',
  },
}

function PhaseCard({ number, title, description, deadline, icon: Icon, color = 'blue', status = 'locked', link = '#' }) {
  const colors = colorMap[color] || colorMap.blue

  return (
    <div className={`bg-white p-6 rounded-lg shadow-md border-t-4 ${colors.border} ${status === 'locked' ? 'opacity-60' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <Icon className={`w-10 h-10 ${colors.icon}`} />
        {status === 'locked' ? (
          <Lock className="w-5 h-5 text-gray-400" />
        ) : (
          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
            Disponible
          </span>
        )}
      </div>

      <h3 className="text-lg font-bold text-gray-800 mb-2">
        Fase {number}: {title}
      </h3>
      <p className="text-sm text-gray-600 mb-2">{description}</p>
      <p className="text-xs text-gray-500 mb-4">Plazo: {deadline}</p>

      {status === 'available' ? (
        <Link
          to={link}
          className={`block text-center py-2 px-4 text-white rounded transition ${colors.bg} ${colors.hover}`}
        >
          Iniciar Fase {number}
        </Link>
      ) : (
        <button
          disabled
          className="block w-full text-center py-2 px-4 bg-gray-300 text-gray-500 rounded cursor-not-allowed"
        >
          Requiere Fase {number - 1}
        </button>
      )}
    </div>
  )
}

export default PhaseCard
