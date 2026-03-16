import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

/**
 * Tarjeta de tarea para el tablero Kanban
 * Integrada con @dnd-kit para drag-and-drop
 */
function TaskCard({ task, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  }

  // Colores por prioridad
  const priorityColors = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    low: 'bg-green-100 text-green-700 border-green-200'
  }

  const priorityLabels = {
    high: 'Alta',
    medium: 'Media',
    low: 'Baja'
  }

  // Formatear fecha
  const formatDate = (dateString) => {
    if (!dateString) return null
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
  }

  // Verificar si la fecha ya pasó
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white rounded-lg shadow-sm border border-gray-200 p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${
        isDragging ? 'shadow-lg ring-2 ring-caju-blue' : ''
      }`}
    >
      {/* Título */}
      <h4 className="font-medium text-gray-900 text-sm mb-2 line-clamp-2">
        {task.title}
      </h4>

      {/* Descripción */}
      {task.description && (
        <p className="text-gray-500 text-xs mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Footer con metadatos */}
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center space-x-2">
          {/* Prioridad */}
          <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityColors[task.priority]}`}>
            {priorityLabels[task.priority]}
          </span>

          {/* Fecha */}
          {task.dueDate && (
            <span className={`text-xs flex items-center ${
              isOverdue ? 'text-red-600' : 'text-gray-500'
            }`}>
              <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" 
                />
              </svg>
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>

        {/* Asignado a */}
        {task.assignee && (
          <div className="flex items-center" title={task.assignee.name}>
            <div className="w-6 h-6 rounded-full bg-caju-gradient flex items-center justify-center text-white text-xs font-medium">
              {task.assignee.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>

      {/* Acciones (visibles en hover) */}
      <div className="flex justify-end space-x-1 mt-2 pt-2 border-t border-gray-100">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onEdit(task)
          }}
          className="p-1 text-gray-400 hover:text-caju-blue transition-colors"
          title="Editar"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" 
            />
          </svg>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(task)
          }}
          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
          title="Eliminar"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" 
            />
          </svg>
        </button>
      </div>
    </div>
  )
}

export default TaskCard
