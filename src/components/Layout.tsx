import React from 'react'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto p-4 flex justify-between items-center">
          <div className="font-bold">AxisSion</div>
          <nav className="space-x-4">
            <a href="/dashboard" className="text-sm">Dashboard</a>
            <a href="/projetos" className="text-sm">Projetos</a>
            <a href="/conta" className="text-sm">Conta</a>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-6">{children}</main>
    </div>
  )
}
