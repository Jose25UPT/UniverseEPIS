const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

function getToken() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  return user?.token || null
}

async function request(endpoint, options = {}) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers })
  const data = await res.json()

  if (!res.ok) throw new Error(data.error || 'Error del servidor')
  return data
}

export const authApi = {
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  resendConfirmation: (email) => request('/auth/resend-confirmation', { method: 'POST', body: JSON.stringify({ email }) }),
}

export const fasesApi = {
  getAll: () => request('/fases'),
  update: (fase, body) => request(`/fases/${fase}`, { method: 'PUT', body: JSON.stringify(body) }),
}

export const practicasApi = {
  getAll: () => request('/practicas'),
  create: (body) => request('/practicas', { method: 'POST', body: JSON.stringify(body) }),
}

export const notificationsApi = {
  getAll: () => request('/notifications'),
}

export const userApi = {
  getData: () => request('/user/data'),
}

export const bolsaApi = {
  getAll: () => request('/bolsa'),
  create: (body) => request('/bolsa', { method: 'POST', body: JSON.stringify(body) }),
}

export const adminApi = {
  getTesisDisponibles: () => request('/admin/tesis-disponibles'),
  getEstadisticas: () => request('/admin/estadisticas'),
  getEstudiantes: () => request('/admin/estudiantes'),
  updateFase: (userId, fase, body) => request(`/admin/estudiantes/${userId}/fase/${fase}`, { method: 'PUT', body: JSON.stringify(body) }),
}

export const directoryApi = {
  getEstudiantes: () => request('/estudiantes'),
  getDocentes: () => request('/docentes'),
  getEgresados: () => request('/egresados'),
  getCursos: () => request('/cursos'),
  getTutoria: () => request('/tutoria'),
  getEventos: () => request('/eventos'),
}

export const mensajesApi = {
  getAll: () => request('/mensajes'),
  send: (body) => request('/mensajes', { method: 'POST', body: JSON.stringify(body) }),
}

export const eventosApi = {
  getAll: () => request('/eventos-cartelera'),
  create: (body) => request('/eventos-cartelera', { method: 'POST', body: JSON.stringify(body) }),
  seed: () => request('/eventos-cartelera/seed', { method: 'POST' }),
  remove: (id) => request(`/eventos-cartelera/${id}`, { method: 'DELETE' }),
}
