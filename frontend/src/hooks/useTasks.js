import { useState, useCallback } from 'react'
import { tasksAPI } from '../api/endpoints'

export function useTasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Obtener tareas de un proyecto
  const fetchTasks = useCallback(async (projectId) => {
    setLoading(true)
    setError(null)
    try {
      const response = await tasksAPI.getAll(projectId)
      setTasks(response.data.data.tasks)
      return response.data.data.tasks
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar tareas')
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  // Crear tarea
  const createTask = useCallback(async (projectId, data) => {
    setLoading(true)
    setError(null)
    try {
      const response = await tasksAPI.create(projectId, data)
      const newTask = response.data.data.task
      setTasks(prev => [newTask, ...prev])
      return { success: true, task: newTask }
    } catch (err) {
      const message = err.response?.data?.message || 'Error al crear tarea'
      setError(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }, [])

  // Actualizar tarea
  const updateTask = useCallback(async (projectId, taskId, data) => {
    try {
      const response = await tasksAPI.update(projectId, taskId, data)
      const updatedTask = response.data.data.task
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t))
      return { success: true, task: updatedTask }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Error al actualizar tarea' }
    }
  }, [])

  // Eliminar tarea
  const deleteTask = useCallback(async (projectId, taskId) => {
    try {
      await tasksAPI.delete(projectId, taskId)
      setTasks(prev => prev.filter(t => t.id !== taskId))
      return { success: true }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Error al eliminar tarea' }
    }
  }, [])

  // Actualizar estado (para drag-and-drop)
  const updateTaskStatus = useCallback(async (projectId, taskId, status) => {
    // Actualizar optimistamente
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, status } : t
    ))
    
    try {
      const response = await tasksAPI.updateStatus(projectId, taskId, status)
      const updatedTask = response.data.data.task
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t))
      return { success: true, task: updatedTask }
    } catch (err) {
      // Revertir en caso de error
      setTasks(prev => prev.map(t => 
        t.id === taskId ? { ...t, status: t.status } : t
      ))
      return { success: false, message: err.response?.data?.message || 'Error al actualizar estado' }
    }
  }, [])

  // Agrupar tareas por estado (para el Kanban)
  const tasksByStatus = {
    todo: tasks.filter(t => t.status === 'todo'),
    in_progress: tasks.filter(t => t.status === 'in_progress'),
    done: tasks.filter(t => t.status === 'done')
  }

  return {
    tasks,
    tasksByStatus,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    setTasks
  }
}
