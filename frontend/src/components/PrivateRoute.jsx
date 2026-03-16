import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/**
 * Componente para proteger rutas que requieren autenticación
 * Redirige a /login si no hay token válido
 */
function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  // Mientras carga, no mostrar nada para evitar flash
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-caju-blue border-t-transparent"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default PrivateRoute
