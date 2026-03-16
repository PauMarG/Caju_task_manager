import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import TaskCard from './TaskCard'

/**
 * Tablero Kanban con tres columnas y drag-and-drop
 * Usa @dnd-kit para el manejo de arrastre
 */
function KanbanBoard({ tasksByStatus, onStatusChange, onEditTask, onDeleteTask, onAddTask }) {
  const [activeTask, setActiveTask] = useState(null)

  // Configurar sensores para drag
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8 // Requiere mover 8px antes de iniciar drag
      }
    }),
    useSensor(KeyboardSensor)
  )

  // Columnas del tablero
  const columns = [
    { id: 'todo', title: 'Por Hacer', color: 'border-gray-400', bgColor: 'bg-gray-50' },
    { id: 'in_progress', title: 'En Progreso', color: 'border-caju-blue', bgColor: 'bg-blue-50' },
    { id: 'done', title: 'Completado', color: 'border-green-500', bgColor: 'bg-green-50' }
  ]

  // Manejar inicio de arrastre
  const handleDragStart = (event) => {
    const { active } = event
    const task = Object.values(tasksByStatus)
      .flat()
      .find(t => t.id === active.id)
    setActiveTask(task)
  }

  // Manejar fin de arrastre
  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    // Encontrar la tarea arrastrada
    const task = Object.values(tasksByStatus)
      .flat()
      .find(t => t.id === active.id)

    if (!task) return

    // Determinar la columna de destino
    let newStatus = null
    
    // Si soltó sobre una columna
    if (columns.some(c => c.id === over.id)) {
      newStatus = over.id
    } else {
      // Si soltó sobre otra tarea, encontrar su columna
      for (const [status, tasks] of Object.entries(tasksByStatus)) {
        if (tasks.some(t => t.id === over.id)) {
          newStatus = status
          break
        }
      }
    }

    // Si cambió de estado, actualizar
    if (newStatus && newStatus !== task.status) {
      onStatusChange(task.id, newStatus)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 h-full overflow-x-auto pb-4">
        {columns.map(column => (
          <div
            key={column.id}
            className={`flex-1 min-w-[280px] max-w-[350px] ${column.bgColor} rounded-xl p-3`}
          >
            {/* Header de columna */}
            <div className={`flex items-center justify-between mb-3 pb-2 border-b-2 ${column.color}`}>
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-gray-700">{column.title}</h3>
                <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                  {tasksByStatus[column.id]?.length || 0}
                </span>
              </div>
              <button
                onClick={() => onAddTask(column.id)}
                className="p-1 text-gray-400 hover:text-caju-blue transition-colors"
                title="Añadir tarea"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            {/* Lista de tareas */}
            <SortableContext
              id={column.id}
              items={tasksByStatus[column.id]?.map(t => t.id) || []}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2 min-h-[200px]">
                {tasksByStatus[column.id]?.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                  />
                ))}
                
                {/* Mensaje si no hay tareas */}
                {(!tasksByStatus[column.id] || tasksByStatus[column.id].length === 0) && (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    No hay tareas
                  </div>
                )}
              </div>
            </SortableContext>
          </div>
        ))}
      </div>

      {/* Overlay durante el arrastre */}
      <DragOverlay>
        {activeTask ? (
          <div className="bg-white rounded-lg shadow-xl border-2 border-caju-blue p-3 opacity-90 rotate-3">
            <h4 className="font-medium text-gray-900 text-sm">{activeTask.title}</h4>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export default KanbanBoard
