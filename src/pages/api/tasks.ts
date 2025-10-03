import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth/next'
import { authOptions } from './auth/[...nextauth]'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Não autenticado' })
  try {
    switch (req.method) {
      case 'GET': {
        const { projectId } = req.query
        const tasks = await prisma.task.findMany({ where: projectId ? { projectId: String(projectId) } : {}, orderBy: { createdAt: 'desc' } })
        return res.status(200).json(tasks)
      }
      case 'POST': {
        const { title, description, dueDate, projectId } = req.body
        if (!title || !projectId) return res.status(400).json({ error: 'Título e projeto são obrigatórios' })
        const newTask = await prisma.task.create({ data: { title, description, dueDate: dueDate ? new Date(dueDate) : null, projectId, status: 'PENDING' } })
        return res.status(201).json(newTask)
      }
      case 'PUT': {
        const { id, ...updates } = req.body
        if (!id) return res.status(400).json({ error: 'ID da tarefa é obrigatório' })
        const updatedTask = await prisma.task.update({ where: { id }, data: updates })
        return res.status(200).json(updatedTask)
      }
      case 'DELETE': {
        const { id } = req.body
        if (!id) return res.status(400).json({ error: 'ID da tarefa é obrigatório' })
        await prisma.task.delete({ where: { id } })
        return res.status(200).json({ success: true })
      }
      default:
        res.setHeader('Allow', ['GET','POST','PUT','DELETE'])
        return res.status(405).end(`Método ${req.method} não permitido`)
    }
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Erro interno do servidor' })
  }
}
