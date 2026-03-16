import { useState, useCallback } from 'react'
import { projectsAPI } from '../api/endpoints'

export function useProjects() {
  const [projects, setProjects] = useState([])
  const [currentProject, setCurrentProject] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Obtener todos los proyectos del usuario
  const fetchProjects = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await projectsAPI.getAll()
      setProjects(response.data.data.projects)
      return response.data.data.projects
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar proyectos')
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  // Obtener proyecto por ID
  const fetchProject = useCallback(async (id) => {
    setLoading(true)
    setError(null)
    try {
      const response = await projectsAPI.getById(id)
      const projectData = {
        ...response.data.data.project,
        myRole: response.data.data.myRole
      }
      setCurrentProject(projectData)
      return projectData
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar proyecto')
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  // Crear proyecto
  const createProject = useCallback(async (data) => {
    setLoading(true)
    setError(null)
    try {
      const response = await projectsAPI.create(data)
      const newProject = response.data.data.project
      setProjects(prev => [...prev, newProject])
      return { success: true, project: newProject }
    } catch (err) {
      const message = err.response?.data?.message || 'Error al crear proyecto'
      setError(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }, [])

  // Actualizar proyecto
  const updateProject = useCallback(async (id, data) => {
    setLoading(true)
    setError(null)
    try {
      const response = await projectsAPI.update(id, data)
      const updatedProject = response.data.data.project
      setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updatedProject } : p))
      if (currentProject?.id === id) {
        setCurrentProject(prev => ({ ...prev, ...updatedProject }))
      }
      return { success: true, project: updatedProject }
    } catch (err) {
      const message = err.response?.data?.message || 'Error al actualizar proyecto'
      setError(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }, [currentProject])

  // Eliminar proyecto
  const deleteProject = useCallback(async (id) => {
    setLoading(true)
    setError(null)
    try {
      await projectsAPI.delete(id)
      setProjects(prev => prev.filter(p => p.id !== id))
      if (currentProject?.id === id) {
        setCurrentProject(null)
      }
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.message || 'Error al eliminar proyecto'
      setError(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }, [currentProject])

  // Añadir miembro
  const addMember = useCallback(async (projectId, userId) => {
    try {
      const response = await projectsAPI.addMember(projectId, userId)
      // Refrescar proyecto actual para obtener miembros actualizados
      if (currentProject?.id === projectId) {
        await fetchProject(projectId)
      }
      return { success: true, member: response.data.data.member }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Error al añadir miembro' }
    }
  }, [currentProject, fetchProject])

  // Remover miembro
  const removeMember = useCallback(async (projectId, userId) => {
    try {
      await projectsAPI.removeMember(projectId, userId)
      // Refrescar proyecto actual
      if (currentProject?.id === projectId) {
        await fetchProject(projectId)
      }
      return { success: true }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Error al remover miembro' }
    }
  }, [currentProject, fetchProject])

  return {
    projects,
    currentProject,
    loading,
    error,
    fetchProjects,
    fetchProject,
    createProject,
    updateProject,
    deleteProject,
    addMember,
    removeMember,
    setCurrentProject
  }
}
