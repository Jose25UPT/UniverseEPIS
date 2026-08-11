function ProgressBar({ progress = 0, total = 4, label = 'Progreso General' }) {
  const percentage = total > 0 ? Math.round((progress / total) * 100) : 0

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">{label}</h2>
      <div className="w-full bg-gray-200 rounded-full h-4">
        <div
          className="bg-blue-600 h-4 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <p className="text-sm text-gray-600 mt-2">
        {progress} de {total} fases completadas ({percentage}%)
      </p>
    </div>
  )
}

export default ProgressBar
