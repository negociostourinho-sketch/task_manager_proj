import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]'
import { prisma } from '@/lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Não autenticado' })

  try {
    switch (req.method) {
      case 'GET': {
        const projects = await prisma.project.findMany({ include: { tasks: true, checklists: true } })
        return res.status(200).json(projects)
      }
      case 'POST': {
        const { name, description, dueDate, value, type, responsible, cnpj, corporateName, address, email, phone } = req.body
        const project = await prisma.project.create({
          data: { name, description, dueDate: dueDate ? new Date(dueDate) : null, value, type, responsible, cnpj, corporateName, address, email, phone },
        })
        return res.status(201).json(project)
      }
      default:
        res.setHeader('Allow', ['GET','POST'])
        return res.status(405).end(`Método ${req.method} não permitido`)
    }
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Erro no servidor' })
  }
}
