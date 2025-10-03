import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { withAuth } from '@/utils/withAuth'
import { Paperclip, Lock } from 'lucide-react'
import { useSignedUrlRefresh } from '@/hooks/useSignedUrlRefresh'

interface Task { id: string; title: string; description?: string; status: 'PENDING'|'COMPLETED'|'OVERDUE'; createdAt: string; dueDate?: string }
interface Checklist { id: string; title: string; status: 'PENDING'|'COMPLETED'|'OVERDUE'; createdAt: string; dueDate?: string }
interface Attachment { id: string; url: string; name: string; accessType: string }
interface Message { id: string; subject: string; body: string; createdAt: string; attachments?: Attachment[]; sender?: { id: string; name: string } }
interface Project { id: string; name: string; description?: string; createdAt: string; tasks: Task[]; checklists: Checklist[]; messages: Message[] }

function ProjectDetailPage() {
  const router = useRouter()
  const { id } = router.query
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)

  // form
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [attachments, setAttachments] = useState<File[]>([])
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (!id) return
    const fetchProject = async () => {
      try {
        const res = await fetch(`/api/projects/${id}`)
        if (res.ok) {
          const data = await res.json()
          setProject(data)
        }
      } catch (error) {
        console.error('Erro ao buscar projeto:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchProject()
  }, [id])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setAttachments(Array.from(e.target.files))
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id) return
    setSending(true)
    try {
      let uploadedFiles: { url: string; name: string; accessType?: string }[] = []
      if (attachments.length > 0) {
        const formData = new FormData()
        attachments.forEach(file => formData.append('file', file))
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
        const uploadData = await uploadRes.json()
        uploadedFiles = uploadData.files || []
      }

      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: id, subject, body, attachments: uploadedFiles }),
      })

      if (res.ok) {
        const newMsg = await res.json()
        setProject(prev => prev ? { ...prev, messages: [newMsg, ...prev.messages] } : prev)
        setSubject(''); setBody(''); setAttachments([])
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error)
    } finally {
      setSending(false)
    }
  }

  if (loading) return <div className="flex h-screen items-center justify-center">Carregando...</div>
  if (!project) return <div className="p-6">Projeto não encontrado.</div>

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-2xl font-bold">{project.name}</h1>
      <p className="text-gray-600">{project.description}</p>
      <p className="text-sm text-gray-400">Cadastrado em: {new Date(project.createdAt).toLocaleDateString()}</p>

      <section>
        <h2 className="text-xl font-semibold mb-2">Tarefas</h2>
        <div className="space-y-2">
          {project.tasks.map(task => (
            <div key={task.id} className="border rounded-lg p-3 shadow-sm">
              <h3 className="font-medium cursor-pointer">{task.title}</h3>
              <p className="text-sm text-gray-600">{task.description}</p>
              <p className="text-xs text-gray-400">Criada em: {new Date(task.createdAt).toLocaleDateString()} | Prazo: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Não definido'}</p>
              <div className="mt-2 space-x-2">
                <button className="px-2 py-1 bg-blue-500 text-white rounded text-xs">Iniciar Timesheet</button>
                <button className="px-2 py-1 bg-green-500 text-white rounded text-xs">Concluir</button>
                <button className="px-2 py-1 bg-yellow-500 text-white rounded text-xs">Adiar</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Checklists</h2>
        <div className="space-y-2">
          {project.checklists.map(item => (
            <div key={item.id} className="border rounded-lg p-3 shadow-sm">
              <h3 className="font-medium">{item.title}</h3>
              <p className="text-xs text-gray-400">Criado em: {new Date(item.createdAt).toLocaleDateString()} | Prazo: {item.dueDate ? new Date(item.dueDate).toLocaleDateString() : 'Não definido'}</p>
              <div className="mt-2 space-x-2">
                <button className="px-2 py-1 bg-blue-500 text-white rounded text-xs">Iniciar Timesheet</button>
                <button className="px-2 py-1 bg-green-500 text-white rounded text-xs">Concluir</button>
                <button className="px-2 py-1 bg-yellow-500 text-white rounded text-xs">Adiar</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Mensagens</h2>

        <form onSubmit={handleSendMessage} className="mb-6 space-y-3 border rounded-lg p-4 shadow-sm">
          <input type="text" placeholder="Assunto" value={subject} onChange={e => setSubject(e.target.value)} className="w-full border p-2 rounded" required />
          <textarea placeholder="Escreva sua mensagem..." value={body} onChange={e => setBody(e.target.value)} className="w-full border p-2 rounded" rows={4} required />
          <input type="file" multiple onChange={handleFileChange} className="w-full text-sm" />
          <button type="submit" disabled={sending} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400">
            {sending ? 'Enviando...' : 'Enviar'}
          </button>
        </form>

        <div className="space-y-2">
          {project.messages.map(msg => (
            <div key={msg.id} className="border rounded-lg p-3 shadow-sm cursor-pointer hover:bg-gray-50" onClick={() => setSelectedMessage(msg)}>
              <h3 className="font-medium">{msg.subject}</h3>
              <p className="text-sm text-gray-500">{new Date(msg.createdAt).toLocaleString()} — {msg.sender?.name || 'Desconhecido'}</p>
              {msg.attachments?.length > 0 && (
                <div className="mt-2 space-y-1">
                  {msg.attachments.map(file => {
                    const refreshedUrl = useSignedUrlRefresh(file.url, file.id, file.accessType)
                    return (
                      <div key={file.id} className="flex items-center gap-2 text-sm">
                        <Paperclip size={16} className="text-gray-500" />
                        <a href={refreshedUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{file.name}</a>
                        {file.accessType === 'signed' && <span className="flex items-center gap-1 text-xs text-yellow-600" title="Este link expira em 7 dias"><Lock size={14} /> expira em 7 dias</span>}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {selectedMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg w-full relative">
            <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-800" onClick={() => setSelectedMessage(null)}>✕</button>
            <h3 className="text-xl font-bold mb-2">{selectedMessage.subject}</h3>
            <p className="mb-4">{selectedMessage.body}</p>
            {selectedMessage.attachments?.length ? (
              <div className="space-y-1">
                <h4 className="font-medium">Anexos:</h4>
                {selectedMessage.attachments.map(file => <a key={file.id} href={file.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">{file.name}</a>)}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}

export default withAuth(ProjectDetailPage)
