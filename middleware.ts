import { withAuth } from 'next-auth/middleware'

export default withAuth({
  pages: {
    signIn: '/login',
  },
})

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/relatorios/:path*',
    '/timesheet/:path*',
    '/usuarios/:path*',
    '/projetos/:path*',
    '/comunicacao/:path*',
    '/ajuda/:path*',
    '/configuracoes/:path*',
    '/conta/:path*',
  ],
}
