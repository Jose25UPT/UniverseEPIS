import { useState, useEffect } from 'react'
import { MessageSquare, Send, User, Search, Trash2 } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { mensajesApi } from '../services/api'

function Mensajeria() {
  const [mensajes, setMensajes] = useState([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [receiverId, setReceiverId] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [error, setError] = useState('')
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')

  useEffect(() => { load() }, [])
  const load = async () => {
    try {
      const data = await mensajesApi.getAll()
      setMensajes(data.mensajes || [])
    } catch {} finally { setLoading(false) }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await mensajesApi.send({ receiver_id: receiverId || null, text })
      setText('')
      setReceiverId('')
      setShowNew(false)
      load()
    } catch (err) { setError(err.message) }
  }

  const conversations = mensajes.reduce((acc, m) => {
    const otherId = m.sender_id === currentUser.id ? m.receiver_id : m.sender_id
    if (otherId) acc[otherId] = { user: m.sender_id === currentUser.id ? m.receiver : m.sender, lastMsg: m, unread: !m.read && m.receiver_id === currentUser.id }
    return acc
  }, {})

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-blue-900" />
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Mensajería</h1>
              <p className="text-sm text-gray-500">Comunicación interna</p>
            </div>
          </div>
          <button onClick={() => setShowNew(!showNew)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 transition">
            <Send size={16} /> Nuevo Mensaje
          </button>
        </div>

        {showNew && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h3 className="font-bold text-gray-800 mb-4">Nuevo Mensaje</h3>
            {error && <div className="mb-4 bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm">{error}</div>}
            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ID del destinatario (opcional)</label>
                <input type="text" className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Dejar vacío para mensaje público" value={receiverId} onChange={e => setReceiverId(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje</label>
                <textarea rows={3} required className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" value={text} onChange={e => setText(e.target.value)} />
              </div>
              <button type="submit" className="px-6 py-2.5 bg-blue-900 text-white rounded-xl font-semibold hover:bg-blue-800 transition">Enviar</button>
            </form>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-4 border-b">
            <h3 className="font-bold text-gray-800">Bandeja de Entrada</h3>
          </div>
          {loading ? (
            <div className="p-8 text-center text-gray-500">Cargando...</div>
          ) : Object.keys(conversations).length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No hay conversaciones</p>
            </div>
          ) : (
            <div className="divide-y">
              {Object.entries(conversations).map(([id, conv]) => (
                <div key={id} className="p-4 hover:bg-gray-50 cursor-pointer flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-blue-600">{conv.user?.nombres?.charAt(0) || '?'}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-gray-800 text-sm">
                        {conv.user ? `${conv.user.nombres} ${conv.user.apellidos}` : 'Usuario'}
                        {conv.unread && <span className="ml-2 w-2 h-2 bg-blue-500 rounded-full inline-block"></span>}
                      </p>
                      <span className="text-xs text-gray-400">
                        {conv.lastMsg?.created_at ? new Date(conv.lastMsg.created_at).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{conv.lastMsg?.text || ''}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Mensajeria
