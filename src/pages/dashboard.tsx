import { useEffect, useState } from 'react'
import { withAuth } from '@/utils/withAuth'
import DonutChart from '@/components/DonutChart'

interface Task { id: string; status: 'PENDING'|'COMPLETED'|'OVERDUE' }
interface Checklist { id: string; status: 'PENDING'|'COMPLETED'|'OVERDUE' }
interface Project { id: string; name: string; description?: string; tasks: Task[]; checklists: Checklist[] }

function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch('/api/projects')
        if (res.ok) {
          const data = await res.json()
          setProjects(data)
        }
      } catch (error) {
        console.error('Erro ao buscar projetos:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchProjects()
  }, [])

  if (loading) return <div className="flex h-screen items-center justify-center">Carregando...</div>

  const allTasks = projects.flatMap(p => p.tasks)
  const allChecklists = projects.flatMap(p => p.checklists)
  const total = allTasks.length + allChecklists.length
  const overdue = [...allTasks, ...allChecklists].filter(t => t.status === 'OVERDUE').length
  const completed = [...allTasks, ...allChecklists].filter(t => t.status === 'COMPLETED').length
  const pending = total - overdue - completed

  const chartData = [
    { name: 'Atrasados', value: overdue },
    { name: 'Concluídos', value: completed },
    { name: 'Pendentes', value: pending },
  ]

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>

      <div className="bg-white p-4 rounded-xl shadow">
        <DonutChart data={chartData} />
      </div>

      <div className="mt-8 space-y-4">
        {projects.map(project => {
          const pTotal = project.tasks.length + project.checklists.length
          const pOverdue = [...project.tasks, ...project.checklists].filter(t => t.status === 'OVERDUE').length
          const pCompleted = [...project.tasks, ...project.checklists].filter(t => t.status === 'COMPLETED').length
          const pPending = pTotal - pOverdue - pCompleted

          return (
            <div key={project.id} className="border rounded-lg p-4 shadow-sm">
              <h2 className="text-lg font-semibold">{project.name}</h2>
              <p className="text-sm text-gray-500">{project.description}</p>
              <div className="flex space-x-4 mt-2">
                <span className="text-red-600">Atrasados: {pOverdue}</span>
                <span className="text-green-600">Concluídos: {pCompleted}</span>
                <span className="text-blue-600">Pendentes: {pPending}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default withAuth(DashboardPage)
