import { useState, useEffect } from 'react'
import axios from 'axios'

export function useSignedUrlRefresh(initialUrl: string, attachmentId: string, accessType: string) {
  const [url, setUrl] = useState(initialUrl)

  useEffect(() => {
    if (accessType !== 'signed') return
    const checkUrl = async () => {
      try {
        const res = await fetch(url, { method: 'HEAD' })
        if (!res.ok) {
          const refresh = await axios.post(`/api/attachments/${attachmentId}/refresh`)
          setUrl(refresh.data.url)
        }
      } catch (err) {
        try {
          const refresh = await axios.post(`/api/attachments/${attachmentId}/refresh`)
          setUrl(refresh.data.url)
        } catch (e) {
          console.error(e)
        }
      }
    }
    checkUrl()
  }, [attachmentId, url, accessType])

  return url
}
