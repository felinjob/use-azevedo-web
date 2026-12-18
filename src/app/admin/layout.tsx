'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  ShoppingBag,
  LogOut,
  ExternalLink,
  Sparkles,
  Ticket,
  Menu,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { href: '/admin/pedidos', label: 'Pedidos', icon: ShoppingBag },
  { href: '/admin/produtos', label: 'Catálogo & Cores', icon: LayoutDashboard },
  { href: '/admin/personalizacao', label: 'Banners & Stories', icon: Sparkles },
  { href: '/admin/cupons', label: 'Cupons', icon: Ticket },
] as const

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!mobileMenuOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

  if (pathname === '/admin/login') {
    return <>{children}</>
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col md:flex-row">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-primary focus:text-on-primary focus:rounded-sm focus:text-sm focus:font-medium"
      >
        Ir para o conteúdo principal
      </a>

      {/* Sidebar Desktop / Topbar Mobile */}
      <aside className="w-full md:w-64 bg-surface-subtle border-b md:border-b-0 md:border-r border-hairline flex flex-col md:min-h-screen shrink-0 sticky top-0 z-30 md:static">
        <div className="px-4 py-3 md:p-6 border-b border-hairline flex items-center justify-between md:block md:text-center">
          <div className="flex items-center gap-3 md:block">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-primary text-on-primary font-serif text-lg md:text-2xl flex items-center justify-center md:mx-auto md:mb-3 rounded-sm">
              UA
            </div>
            <div className="text-left md:text-center">
              <p className="font-serif text-on-surface font-semibold text-base md:text-lg leading-tight">
                Painel Use Azevedo
              </p>
              <p className="text-xs text-on-surface-muted mt-0.5">Gestão do Ateliê</p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 text-xs font-medium text-on-surface bg-surface border border-hairline rounded-sm inline-flex items-center gap-1.5 hover:bg-accent-subtle transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              aria-label="Ver Loja Online em nova aba"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>Loja</span>
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="admin-mobile-nav"
              aria-label={mobileMenuOpen ? 'Fechar menu administrativo' : 'Abrir menu administrativo'}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-surface border border-hairline rounded-sm text-on-surface hover:bg-accent-subtle transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Navegação Desktop (sempre visível) e Mobile (expansível) */}
        <nav
          id="admin-mobile-nav"
          aria-label="Navegação do painel administrativo"
          className={`${mobileMenuOpen ? 'flex' : 'hidden'} md:flex flex-col p-3 md:p-4 gap-1.5 border-b md:border-b-0 border-hairline bg-surface-subtle`}
        >
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] flex items-center px-3.5 py-2.5 text-sm rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                  isActive
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'text-on-surface hover:bg-surface hover:text-primary'
                }`}
              >
                <Icon className="w-4 h-4 mr-3 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            )
          })}

          <div className="pt-2 mt-2 border-t border-hairline md:hidden">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[44px] flex items-center px-3.5 py-2.5 text-sm font-medium text-error hover:bg-surface rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <LogOut className="w-4 h-4 mr-3 shrink-0" aria-hidden="true" />
              <span>Sair do Painel</span>
            </button>
          </div>
        </nav>

        <div className="hidden md:block p-4 border-t border-hairline space-y-2 mt-auto">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] flex items-center px-3.5 py-2.5 text-sm text-on-surface hover:bg-surface hover:text-primary transition-colors rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <ExternalLink className="w-4 h-4 mr-3 shrink-0" aria-hidden="true" />
            <span>Ver Loja Online</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-[44px] flex items-center px-3.5 py-2.5 text-sm font-medium text-error hover:bg-surface transition-colors rounded-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <LogOut className="w-4 h-4 mr-3 shrink-0" aria-hidden="true" />
            <span>Sair do Painel</span>
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main id="admin-main-content" className="flex-1 p-4 sm:p-6 md:p-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  )
}
