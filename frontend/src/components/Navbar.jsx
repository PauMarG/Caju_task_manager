import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import logo from '../assets/logo_caju.png'

function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo y nombre */}
          <div className="flex items-center">
            <Link to="/dashboard" className="flex items-center space-x-2">
              <img src={logo} alt="Caju" className="h-8 w-auto" />
              <span className="hidden sm:block text-lg font-semibold bg-caju-gradient bg-clip-text text-transparent">
                Task Manager
              </span>
            </Link>
          </div>

          {/* Navegación */}
          <div className="flex items-center space-x-4">
            <Link 
              to="/dashboard" 
              className="text-gray-600 hover:text-caju-blue transition-colors"
            >
              Proyectos
            </Link>
            <Link 
              to="/projects/new" 
              className="bg-caju-gradient text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
            >
              + Nuevo Proyecto
            </Link>
          </div>

          {/* Usuario y logout */}
          <div className="flex items-center space-x-4">
            <span className="text-gray-700 text-sm hidden sm:block">
              {user?.name}
            </span>
            <button
              onClick={handleLogout}
              className="text-gray-500 hover:text-red-500 transition-colors text-sm"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
