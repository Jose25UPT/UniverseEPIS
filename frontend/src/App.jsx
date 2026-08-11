import { Routes, Route } from 'react-router-dom'
import Navbar from './components/navbar'
import Home from './pages/home'
import Login from './pages/login'
import Register from './pages/register'
import Dashboard from './pages/dashboard'
import Perfil from './pages/Perfil'
import Phase1 from './pages/phase1'
import Phase2 from './pages/phase2'
import Phase3 from './pages/phase3'
import Phase4 from './pages/phase4'
import Practicas from './pages/Practicas'
import Tutoria from './pages/Tutoria'
import Egresados from './pages/Egresados'
import Biblioteca from './pages/Biblioteca'
import Estudiantes from './pages/Estudiantes'
import Docentes from './pages/Docentes'
import Cursos from './pages/Cursos'
import Cronograma from './pages/Cronograma'
import Mensajeria from './pages/Mensajeria'
import Reportes from './pages/Reportes'
import Asistente from './pages/Asistente'
import Configuracion from './pages/Configuracion'
import BolsaTrabajo from './pages/BolsaTrabajo'
import Eventos from './pages/Eventos'
import Faq from './pages/Faq'
import Convalidacion from './pages/Convalidacion'
import AdminPanel from './pages/AdminPanel'
import ProtectedRoute from './components/ProtectedRoute'
import AsistenteFlotante from './components/AsistenteFlotante'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />
        <Route path="/fase-1" element={<ProtectedRoute><Phase1 /></ProtectedRoute>} />
        <Route path="/fase-2" element={<ProtectedRoute><Phase2 /></ProtectedRoute>} />
        <Route path="/fase-3" element={<ProtectedRoute><Phase3 /></ProtectedRoute>} />
        <Route path="/fase-4" element={<ProtectedRoute><Phase4 /></ProtectedRoute>} />
        <Route path="/practicas" element={<ProtectedRoute><Practicas /></ProtectedRoute>} />
        <Route path="/tutoria" element={<ProtectedRoute><Tutoria /></ProtectedRoute>} />
        <Route path="/egresados" element={<ProtectedRoute><Egresados /></ProtectedRoute>} />
        <Route path="/biblioteca" element={<ProtectedRoute><Biblioteca /></ProtectedRoute>} />
        <Route path="/estudiantes" element={<ProtectedRoute><Estudiantes /></ProtectedRoute>} />
        <Route path="/docentes" element={<ProtectedRoute><Docentes /></ProtectedRoute>} />
        <Route path="/cursos" element={<ProtectedRoute><Cursos /></ProtectedRoute>} />
        <Route path="/cronograma" element={<ProtectedRoute><Cronograma /></ProtectedRoute>} />
        <Route path="/mensajeria" element={<ProtectedRoute><Mensajeria /></ProtectedRoute>} />
        <Route path="/reportes" element={<ProtectedRoute><Reportes /></ProtectedRoute>} />
        <Route path="/asistente" element={<ProtectedRoute><Asistente /></ProtectedRoute>} />
        <Route path="/configuracion" element={<ProtectedRoute><Configuracion /></ProtectedRoute>} />
        <Route path="/bolsa-trabajo" element={<ProtectedRoute><BolsaTrabajo /></ProtectedRoute>} />
        <Route path="/eventos" element={<ProtectedRoute><Eventos /></ProtectedRoute>} />
        <Route path="/faq" element={<ProtectedRoute><Faq /></ProtectedRoute>} />
        <Route path="/convalidacion" element={<ProtectedRoute><Convalidacion /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
      </Routes>
      <AsistenteFlotante />
    </div>
  )
}

export default App
