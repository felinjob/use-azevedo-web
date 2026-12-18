'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Search, ShoppingBag, MessageCircle, Menu, ChevronDown } from 'lucide-react'
import BrandMonogram from '@/components/common/BrandMonogram'
import { useCartStore } from '@/lib/store/cart'
import { useUIStore } from '@/lib/store/ui'
import { useIsMounted } from '@/hooks/useIsMounted'

const CATEGORY_LINKS = [
  { href: '/?categoria=vestidos-e-vestidos-curtos#colecao', label: 'Vestidos & Vestidos Curtos' },
  { href: '/?categoria=cropped-e-blusas#colecao', label: 'Croppeds & Blusas' },
  { href: '/?categoria=macaquinhos-e-conjuntos#colecao', label: 'Macaquinhos & Conjuntos' },
  { href: '/?categoria=saias-calcas-e-shorts#colecao', label: 'Saias, Calças & Shorts' },
] as const

const NAV_LINK_CLASS =
  "whitespace-nowrap relative py-2 text-[var(--color-on-primary)] hover:text-[var(--color-accent-on-dark)] transition-colors motion-reduce:transition-none rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)] after:content-[''] after:absolute after:w-0 after:h-[1px] after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:bg-[var(--color-accent-on-dark)] hover:after:w-full after:transition-all after:duration-300 motion-reduce:after:transition-none"

const ICON_BTN_BASE =
  'items-center justify-center min-w-11 min-h-11 text-[var(--color-on-primary)] hover:text-[var(--color-accent-on-dark)] transition-colors motion-reduce:transition-none rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)]'

const ICON_BTN_CLASS = `inline-flex ${ICON_BTN_BASE}`

export default function Header() {
  const { openCart, getTotalItems } = useCartStore()
  const { openMenu, openSearch, openSizeGuide } = useUIStore()
  const mounted = useIsMounted()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const dropdownTriggerRef = useRef<HTMLButtonElement>(null)
  const hoverOpenedAtRef = useRef(0)
  const totalItems = getTotalItems()

  useEffect(() => {
    if (!isDropdownOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false)
        dropdownTriggerRef.current?.focus()
      }
    }
    const onDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [isDropdownOpen])

  return (
    <header className="bg-[var(--color-primary)]/95 backdrop-blur-md text-[var(--color-on-primary)] sticky top-0 z-40 border-b border-[var(--color-primary-hover)]">
      <div className="container mx-auto px-4 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          <div className="lg:hidden flex-1 flex items-center">
            <button type="button" onClick={openMenu} className={ICON_BTN_CLASS} aria-label="Menu">
              <Menu className="w-6 h-6" />
            </button>
          </div>

          <div className="flex shrink-0 items-center justify-center lg:justify-start">
            <Link href="/" className="flex flex-row items-center gap-3 py-1 rounded-sm hover:opacity-90 transition-opacity motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)]">
              <BrandMonogram className="hidden lg:block h-7 w-auto shrink-0 text-[var(--color-on-primary)]" />
              <span className="font-serif text-lg sm:text-xl md:text-2xl font-normal tracking-[0.18em] sm:tracking-[0.25em] uppercase text-[var(--color-on-primary)] whitespace-nowrap">
                Use Azevedo
              </span>
            </Link>
          </div>

          <nav aria-label="Navegação principal" className="hidden lg:flex items-center justify-center flex-1 gap-6 xl:gap-8 text-xs uppercase tracking-[0.1em] xl:tracking-[0.12em] font-medium whitespace-nowrap">
            <Link href="/?filtro=novidades#colecao" className={NAV_LINK_CLASS}>Novidades</Link>

            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => {
                if (!isDropdownOpen) {
                  hoverOpenedAtRef.current = Date.now()
                  setIsDropdownOpen(true)
                }
              }}
              onMouseLeave={() => setIsDropdownOpen(false)}
              onBlur={(e) => { if (!dropdownRef.current?.contains(e.relatedTarget as Node)) setIsDropdownOpen(false) }}
            >
              <button
                ref={dropdownTriggerRef}
                type="button"
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
                onClick={() => {
                  setIsDropdownOpen((prev) => {
                    if (prev && Date.now() - hoverOpenedAtRef.current < 300) return true
                    return !prev
                  })
                }}
                className={`${NAV_LINK_CLASS} flex items-center gap-1 uppercase tracking-[0.1em] xl:tracking-[0.12em] cursor-pointer`}
              >
                Nossas Peças
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 motion-reduce:transition-none ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <div className={`absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50 transition-all duration-200 motion-reduce:transition-none ${isDropdownOpen ? 'opacity-100 visible pointer-events-auto' : 'opacity-0 invisible pointer-events-none'}`}>
                <div className="bg-[var(--color-surface)] border border-[var(--color-hairline)] text-[var(--color-on-surface)] rounded-md shadow-[0_20px_40px_-15px_oklch(24%_0.02_160_/_0.16)] p-2.5 min-w-[260px] flex flex-col gap-0.5">
                  {CATEGORY_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsDropdownOpen(false)}
                      className="text-[var(--color-on-surface)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-primary)] transition-colors motion-reduce:transition-none rounded-sm px-3 py-2.5 text-sm font-medium normal-case tracking-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <div className="border-t border-[var(--color-hairline)] my-1" />
                  <Link
                    href="/#colecao"
                    onClick={() => setIsDropdownOpen(false)}
                    className="text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] transition-colors motion-reduce:transition-none rounded-sm px-3 py-2.5 text-sm font-semibold normal-case tracking-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                  >
                    Ver Todas as Peças
                  </Link>
                </div>
              </div>
            </div>

            <Link href="/?disponibilidade=READY_TO_SHIP#colecao" className={NAV_LINK_CLASS}>Pronta Entrega</Link>
            <Link href="/?disponibilidade=MADE_TO_ORDER#colecao" className={NAV_LINK_CLASS}>Sob Encomenda</Link>
            <button type="button" onClick={openSizeGuide} className={`${NAV_LINK_CLASS} uppercase tracking-[0.1em] xl:tracking-[0.12em] cursor-pointer`}>
              Guia de Medidas
            </button>
          </nav>

          <div className="flex items-center justify-end flex-1 lg:flex-initial shrink-0 gap-0.5 sm:gap-2">
            <button type="button" onClick={openSearch} className={ICON_BTN_CLASS} aria-label="Buscar">
              <Search className="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
            </button>
            <a href="https://wa.me/5521978594358" target="_blank" rel="noreferrer" className={`hidden sm:inline-flex ${ICON_BTN_BASE}`} aria-label="WhatsApp">
              <MessageCircle className="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
            </a>
            <button
              type="button"
              onClick={openCart}
              className={ICON_BTN_CLASS}
              aria-label={
                mounted && totalItems > 0
                  ? `Sacola com ${totalItems} ${totalItems === 1 ? 'item' : 'itens'}`
                  : 'Sacola'
              }
            >
              <span className="relative inline-flex">
                <ShoppingBag className="w-5 h-5 sm:w-[22px] sm:h-[22px]" aria-hidden="true" />
                {mounted && totalItems > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 -right-2.5 bg-[var(--color-surface)] text-[var(--color-primary)] font-mono text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center tabular-nums"
                  >
                    {totalItems}
                  </span>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
