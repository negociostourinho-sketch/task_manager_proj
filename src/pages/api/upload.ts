import { NextApiRequest, NextApiResponse } from 'next'
import formidable from 'formidable'
import fs from 'fs'
import { createClient } from '@supabase/supabase-js'

export const config = { api: { bodyParser: false } }

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const form = formidable({ multiples: true })
  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ error: 'Erro no upload' })
    const uploaded: { url: string; name: string; accessType: string }[] = []
    try {
      const fileArray = Array.isArray(files.file) ? files.file : [files.file]
      for (const file of fileArray) {
        if (!file) continue
        const buffer = fs.readFileSync(file.filepath)
        const filename = `${Date.now()}-${file.originalFilename}`
        const { error } = await supabase.storage.from('uploads').upload(filename, buffer, { contentType: file.mimetype || 'application/octet-stream', upsert: false })
        if (error) { console.error(error); return res.status(500).json({ error: 'Erro ao salvar no Supabase' }) }
        const { data: publicUrlData } = supabase.storage.from('uploads').getPublicUrl(filename)
        let fileUrl = publicUrlData.publicUrl
        let accessType = 'public'
        if (!fileUrl.includes('public')) {
          const { data: signedUrlData, error: signedUrlError } = await supabase.storage.from('uploads').createSignedUrl(filename, 60 * 60 * 24 * 7)
          if (signedUrlError || !signedUrlData?.signedUrl) { console.error(signedUrlError); return res.status(500).json({ error: 'Erro ao gerar URL de acesso' }) }
          fileUrl = signedUrlData.signedUrl
          accessType = 'signed'
        }
        uploaded.push({ url: fileUrl, name: file.originalFilename || filename, accessType })
      }
      return res.status(200).json({ files: uploaded })
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Erro inesperado no upload' })
    }
  })
}
