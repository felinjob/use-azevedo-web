'use client'

import Link from 'next/link'
import { Home, Search, ShoppingBag, MessageCircle } from 'lucide-react'
import { useCartStore } from '@/lib/store/cart'
import { useUIStore } from '@/lib/store/ui'
import { usePathname } from 'next/navigation'
import { useIsMounted } from '@/hooks/useIsMounted'

const TAB_ITEM_BASE =
  'flex flex-col items-center justify-center w-full h-full min-h-11 gap-1 transition-colors motion-reduce:transition-none rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--color-focus-ring)]'

export default function MobileTabBar() {
  const { openCart, getTotalItems } = useCartStore()
  const { openSearch } = useUIStore()
  const pathname = usePathname()
  const mounted = useIsMounted()

  if (pathname.startsWith('/admin') || pathname.startsWith('/checkout')) {
    return null
  }

  const totalItems = getTotalItems()
  const isHome = pathname === '/'

  return (
    <nav
      aria-label="Navegação rápida mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 bg-[var(--color-surface)]/95 backdrop-blur-md border-t border-[var(--color-hairline)] z-30 pb-safe"
    >
      <div className="flex justify-around items-center h-16">
        <Link
          href="/"
          aria-current={isHome ? 'page' : undefined}
          className={`${TAB_ITEM_BASE} ${
            isHome
              ? 'text-[var(--color-primary)] font-semibold'
              : 'text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[11px] leading-none">Início</span>
        </Link>

        <button
          type="button"
          onClick={openSearch}
          className={`${TAB_ITEM_BASE} text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)]`}
        >
          <Search className="w-5 h-5" />
          <span className="text-[11px] leading-none font-medium">Buscar</span>
        </button>

        <button
          type="button"
          onClick={openCart}
          className={`${TAB_ITEM_BASE} relative text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)]`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {mounted && totalItems > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[var(--color-primary)] text-[var(--color-on-primary)] font-mono text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center tabular-nums">
                {totalItems}
              </span>
            )}
          </div>
          <span className="text-[11px] leading-none font-medium">Sacola</span>
        </button>

        <a
          href="https://wa.me/5521978594358?text=Ol%C3%A1%2C%20gostaria%20de%20atendimento%20sobre%20as%20pe%C3%A7as%20da%20Use%20Azevedo"
          target="_blank"
          rel="noreferrer"
          className={`${TAB_ITEM_BASE} text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)]`}
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-[11px] leading-none font-medium">Ajuda</span>
        </a>
      </div>
    </nav>
  )
}
