import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useProjects } from '../hooks/useProjects'
import { usersAPI } from '../api/endpoints'
import Modal from '../components/Modal'

function ProjectSettings() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { 
    currentProject, 
    fetchProject, 
    updateProject, 
    deleteProject,
    addMember,
    removeMember,
    loading 
  } = useProjects()

  const [formData, setFormData] = useState({ name: '', description: '' })
  const [allUsers, setAllUsers] = useState([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [message, setMessage] = useState(null)

  // Cargar proyecto
  useEffect(() => {
    fetchProject(id)
  }, [id, fetchProject])

  // Cargar datos del formulario cuando el proyecto esté disponible
  useEffect(() => {
    if (currentProject) {
      setFormData({
        name: currentProject.name || '',
        description: currentProject.description || ''
      })
    }
  }, [currentProject])

  // Cargar todos los usuarios para añadir miembros
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await usersAPI.getAll()
        setAllUsers(response.data.data.users)
      } catch (err) {
        console.error('Error cargando usuarios:', err)
      }
    }
    loadUsers()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      setErrors({ name: 'El nombre es requerido' })
      return
    }

    setSaving(true)
    const result = await updateProject(id, formData)
    setSaving(false)

    if (result.success) {
      setMessage({ type: 'success', text: 'Proyecto actualizado correctamente' })
      setTimeout(() => setMessage(null), 3000)
    } else {
      setMessage({ type: 'error', text: result.message })
    }
  }

  const handleAddMember = async () => {
    if (!selectedUserId) return

    const result = await addMember(id, selectedUserId)
    if (result.success) {
      setSelectedUserId('')
      setMessage({ type: 'success', text: 'Miembro añadido correctamente' })
      setTimeout(() => setMessage(null), 3000)
    } else {
      setMessage({ type: 'error', text: result.message })
    }
  }

  const handleRemoveMember = async (userId) => {
    const result = await removeMember(id, userId)
    if (result.success) {
      setMessage({ type: 'success', text: 'Miembro removido correctamente' })
      setTimeout(() => setMessage(null), 3000)
    } else {
      setMessage({ type: 'error', text: result.message })
    }
  }

  const handleDelete = async () => {
    const result = await deleteProject(id)
    if (result.success) {
      navigate('/dashboard')
    } else {
      setMessage({ type: 'error', text: result.message })
      setShowDeleteModal(false)
    }
  }

  // Usuarios que no son miembros (para el selector)
  const availableUsers = allUsers.filter(
    user => !currentProject?.members?.some(m => m.id === user.id)
  )

  if (loading && !currentProject) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-caju-blue border-t-transparent"></div>
      </div>
    )
  }

  // Verificar que es owner
  if (currentProject && currentProject.myRole !== 'owner') {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)]">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Acceso denegado</h2>
        <p className="text-gray-500 mb-4">Solo el owner puede acceder a la configuración</p>
        <Link to={`/projects/${id}`} className="text-caju-blue hover:underline">Volver al tablero</Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6">
        <Link to={`/projects/${id}`} className="text-gray-500 hover:text-caju-blue transition-colors text-sm">
          ← Volver al tablero
        </Link>
      </nav>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Configuración del Proyecto</h1>

      {/* Mensaje */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-600' 
            : 'bg-red-50 border border-red-200 text-red-600'
        }`}>
          {message.text}
        </div>
      )}

      {/* Formulario de edición */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Información del Proyecto</h2>
        
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-caju-blue ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-caju-blue"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-caju-gradient text-white rounded-lg hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>

      {/* Gestión de miembros */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Miembros del Proyecto</h2>

        {/* Añadir miembro */}
        <div className="flex space-x-2 mb-4">
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-caju-blue"
          >
            <option value="">Seleccionar usuario...</option>
            {availableUsers.map(user => (
              <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
            ))}
          </select>
          <button
            onClick={handleAddMember}
            disabled={!selectedUserId}
            className="px-4 py-2 bg-caju-gradient text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Añadir
          </button>
        </div>

        {/* Lista de miembros */}
        <div className="space-y-2">
          {currentProject?.members?.map(member => (
            <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-caju-gradient flex items-center justify-center text-white font-medium">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{member.name}</p>
                  <p className="text-sm text-gray-500">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`text-xs px-2 py-1 rounded-full ${
                  member.ProjectMember?.role === 'owner' 
                    ? 'bg-purple-100 text-purple-700' 
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {member.ProjectMember?.role === 'owner' ? 'Owner' : 'Miembro'}
                </span>
                {member.ProjectMember?.role !== 'owner' && (
                  <button
                    onClick={() => handleRemoveMember(member.id)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    title="Remover"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Zona de peligro */}
      <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6">
        <h2 className="text-lg font-semibold text-red-600 mb-4">Zona de Peligro</h2>
        <p className="text-gray-500 text-sm mb-4">
          Eliminar el proyecto borrará todas las tareas asociadas. Esta acción no se puede deshacer.
        </p>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
        >
          Eliminar Proyecto
        </button>
      </div>

      {/* Modal de confirmación */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Eliminar Proyecto"
      >
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
              />
            </svg>
          </div>
          <p className="text-gray-600 mb-2">
            ¿Estás seguro de eliminar el proyecto <strong>"{currentProject?.name}"</strong>?
          </p>
          <p className="text-sm text-gray-400 mb-6">
            Se eliminarán todas las tareas. Esta acción es irreversible.
          </p>
          <div className="flex justify-center space-x-4">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancelar
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Sí, eliminar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default ProjectSettings
