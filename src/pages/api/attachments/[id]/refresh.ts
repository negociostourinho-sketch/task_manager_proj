import { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from '@supabase/supabase-js'
import { prisma } from '@/lib/prisma'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { id } = req.query
  try {
    const attachment = await prisma.attachment.findUnique({ where: { id: String(id) } })
    if (!attachment) return res.status(404).json({ error: 'Attachment não encontrado' })
    if (attachment.accessType !== 'signed') return res.status(200).json({ url: attachment.url })
    const filename = attachment.url.split('/').pop()?.split('?')[0] || ''
    const { data, error } = await supabase.storage.from('uploads').createSignedUrl(filename, 60 * 60 * 24 * 7)
    if (error || !data?.signedUrl) { console.error(error); return res.status(500).json({ error: 'Erro ao regenerar signed URL' }) }
    const updated = await prisma.attachment.update({ where: { id: String(id) }, data: { url: data.signedUrl } })
    return res.status(200).json({ url: updated.url })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Erro interno' })
  }
}
