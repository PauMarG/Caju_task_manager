import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useProjects } from '../hooks/useProjects'
import { useTasks } from '../hooks/useTasks'
import KanbanBoard from '../components/KanbanBoard'
import Modal from '../components/Modal'
import TaskForm from '../components/TaskForm'

function ProjectBoard() {
  const { id } = useParams()
  const { currentProject, fetchProject, loading: projectLoading } = useProjects()
  const { 
    tasksByStatus, 
    fetchTasks, 
    createTask, 
    updateTask, 
    deleteTask, 
    updateTaskStatus,
    loading: tasksLoading 
  } = useTasks()

  const [showTaskModal, setShowTaskModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [initialStatus, setInitialStatus] = useState('todo')
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  // Cargar proyecto y tareas
  useEffect(() => {
    fetchProject(id)
    fetchTasks(id)
  }, [id, fetchProject, fetchTasks])

  // Manejar cambio de estado (drag-and-drop)
  const handleStatusChange = useCallback(async (taskId, newStatus) => {
    await updateTaskStatus(id, taskId, newStatus)
  }, [id, updateTaskStatus])

  // Abrir modal para nueva tarea
  const handleAddTask = useCallback((status) => {
    setEditingTask(null)
    setInitialStatus(status)
    setShowTaskModal(true)
  }, [])

  // Abrir modal para editar tarea
  const handleEditTask = useCallback((task) => {
    setEditingTask(task)
    setShowTaskModal(true)
  }, [])

  // Confirmar eliminación
  const handleDeleteTask = useCallback((task) => {
    setDeleteConfirm(task)
  }, [])

  // Ejecutar eliminación
  const confirmDelete = useCallback(async () => {
    if (deleteConfirm) {
      await deleteTask(id, deleteConfirm.id)
      setDeleteConfirm(null)
    }
  }, [id, deleteConfirm, deleteTask])

  // Guardar tarea (crear o actualizar)
  const handleSaveTask = useCallback(async (data) => {
    if (editingTask) {
      await updateTask(id, editingTask.id, data)
    } else {
      await createTask(id, data)
    }
    setShowTaskModal(false)
    setEditingTask(null)
  }, [id, editingTask, createTask, updateTask])

  // Obtener miembros del proyecto para el formulario
  const members = currentProject?.members?.map(m => ({
    id: m.id,
    name: m.name
  })) || []

  if (projectLoading && !currentProject) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-caju-blue border-t-transparent"></div>
      </div>
    )
  }

  if (!currentProject) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)]">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Proyecto no encontrado</h2>
        <Link to="/dashboard" className="text-caju-blue hover:underline">Volver al dashboard</Link>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Header del proyecto */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3">
              <Link to="/dashboard" className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <h1 className="text-xl font-bold text-gray-900">{currentProject.name}</h1>
              <span className={`text-xs px-2 py-1 rounded-full ${
                currentProject.myRole === 'owner' 
                  ? 'bg-purple-100 text-purple-700' 
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {currentProject.myRole === 'owner' ? 'Owner' : 'Miembro'}
              </span>
            </div>
            {currentProject.description && (
              <p className="text-gray-500 text-sm mt-1 ml-8">{currentProject.description}</p>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {/* Miembros */}
            <div className="flex -space-x-2">
              {members.slice(0, 4).map(member => (
                <div
                  key={member.id}
                  className="w-8 h-8 rounded-full bg-caju-gradient flex items-center justify-center text-white text-sm font-medium border-2 border-white"
                  title={member.name}
                >
                  {member.name.charAt(0).toUpperCase()}
                </div>
              ))}
              {members.length > 4 && (
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-xs font-medium border-2 border-white">
                  +{members.length - 4}
                </div>
              )}
            </div>

            {/* Configuración (solo owner) */}
            {currentProject.myRole === 'owner' && (
              <Link
                to={`/projects/${id}/settings`}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="Configuración"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" 
                  />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </Link>
            )}

            {/* Botón añadir tarea */}
            <button
              onClick={() => handleAddTask('todo')}
              className="bg-caju-gradient text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity text-sm font-medium flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Nueva Tarea</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tablero Kanban */}
      <div className="flex-1 overflow-auto p-6 bg-gray-100">
        <div className="max-w-7xl mx-auto h-full">
          {tasksLoading && Object.values(tasksByStatus).every(arr => arr.length === 0) ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-caju-blue border-t-transparent"></div>
            </div>
          ) : (
            <KanbanBoard
              tasksByStatus={tasksByStatus}
              onStatusChange={handleStatusChange}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              onAddTask={handleAddTask}
            />
          )}
        </div>
      </div>

      {/* Modal de tarea */}
      <Modal
        isOpen={showTaskModal}
        onClose={() => {
          setShowTaskModal(false)
          setEditingTask(null)
        }}
        title={editingTask ? 'Editar Tarea' : 'Nueva Tarea'}
      >
        <TaskForm
          task={editingTask}
          members={members}
          initialStatus={initialStatus}
          onSubmit={handleSaveTask}
          onCancel={() => {
            setShowTaskModal(false)
            setEditingTask(null)
          }}
        />
      </Modal>

      {/* Modal de confirmación de eliminación */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Eliminar Tarea"
      >
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" 
              />
            </svg>
          </div>
          <p className="text-gray-600 mb-6">
            ¿Estás seguro de eliminar la tarea <strong>"{deleteConfirm?.title}"</strong>?
          </p>
          <div className="flex justify-center space-x-4">
            <button
              onClick={() => setDeleteConfirm(null)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancelar
            </button>
            <button
              onClick={confirmDelete}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              Eliminar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default ProjectBoard
