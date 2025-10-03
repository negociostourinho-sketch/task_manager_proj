import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]'
import { prisma } from '@/lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Não autenticado' })

  const { id } = req.query
  if (!id || typeof id !== 'string') return res.status(400).json({ error: 'ID inválido' })

  try {
    switch (req.method) {
      case 'GET': {
        const project = await prisma.project.findUnique({
          where: { id },
          include: { tasks: true, checklists: true, messages: { include: { attachments: true, sender: true } } },
        })
        if (!project) return res.status(404).json({ error: 'Projeto não encontrado' })
        return res.status(200).json(project)
      }
      case 'PUT': {
        const data = req.body
        const project = await prisma.project.update({ where: { id }, data })
        return res.status(200).json(project)
      }
      case 'DELETE': {
        await prisma.project.delete({ where: { id } })
        return res.status(204).end()
      }
      default:
        res.setHeader('Allow', ['GET','PUT','DELETE'])
        return res.status(405).end(`Método ${req.method} não permitido`)
    }
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Erro no servidor' })
  }
}
