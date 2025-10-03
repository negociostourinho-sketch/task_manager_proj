import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth/next'
import { authOptions } from './auth/[...nextauth]'
import { prisma } from '@/lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Não autenticado' })

  try {
    switch (req.method) {
      case 'GET': {
        const { projectId } = req.query
        if (!projectId || typeof projectId !== 'string') return res.status(400).json({ error: 'projectId é obrigatório' })
        const messages = await prisma.message.findMany({
          where: { projectId },
          include: { attachments: true, sender: { select: { id: true, name: true, email: true } } },
          orderBy: { createdAt: 'desc' },
        })
        return res.status(200).json(messages)
      }
      case 'POST': {
        const { projectId, subject, body, attachments } = req.body
        if (!projectId || !subject || !body) return res.status(400).json({ error: 'Campos obrigatórios: projectId, subject, body' })
        const message = await prisma.message.create({
          data: {
            projectId,
            subject,
            body,
            senderId: (session.user as any).id,
            attachments: attachments?.length ? { create: attachments.map((file: any) => ({ url: file.url, name: file.name, accessType: file.accessType || 'public' })) } : undefined,
          },
          include: { attachments: true, sender: { select: { id: true, name: true, email: true } } },
        })
        return res.status(201).json(message)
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
