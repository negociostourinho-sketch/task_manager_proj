import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { ReactNode, useEffect } from 'react'

export function withAuth<P>(Component: React.ComponentType<P>) {
  return function ProtectedComponent(props: P) {
    const { data: session, status } = useSession()
    const router = useRouter()

    useEffect(() => {
      if (status === 'unauthenticated') {
        router.push('/login')
      }
    }, [status, router])

    if (status === 'loading') {
      return <div className="flex h-screen items-center justify-center">Carregando...</div>
    }

    if (!session) return null

    return <Component {...props} />
  }
}
