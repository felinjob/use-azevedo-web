'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { X, ShoppingBag } from 'lucide-react'
import { useCartStore } from '@/lib/store/cart'
import { useIsMounted } from '@/hooks/useIsMounted'
import { formatCurrency } from '@/lib/formatters'
import CartDrawerItem from './CartDrawerItem'

export default function CartDrawer() {
  const { isOpen, closeCart, items, updateQuantity, removeItem, getSubtotal, getTotalItems } =
    useCartStore()
  const mounted = useIsMounted()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true
      previousFocusRef.current = document.activeElement as HTMLElement | null
      document.body.style.overflow = 'hidden'
      const focusTimer = requestAnimationFrame(() => closeButtonRef.current?.focus())
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') closeCart()
      }
      document.addEventListener('keydown', handleKeyDown)
      return () => {
        cancelAnimationFrame(focusTimer)
        document.removeEventListener('keydown', handleKeyDown)
        document.body.style.overflow = ''
      }
    }

    document.body.style.overflow = ''
    if (wasOpenRef.current) {
      wasOpenRef.current = false
      if (previousFocusRef.current?.isConnected) previousFocusRef.current.focus()
    }
  }, [isOpen, closeCart])

  if (!isOpen) return null

  const subtotal = getSubtotal()
  const totalItems = getTotalItems()
  const shippingNotice =
    subtotal < 199
      ? `Faltam ${formatCurrency(199 - subtotal)} para Frete Grátis no PIX`
      : subtotal < 299
        ? `Frete Grátis no PIX garantido! Faltam ${formatCurrency(299 - subtotal)} para Grátis no Cartão`
        : 'Você desbloqueou Frete Grátis para PIX e Cartão'

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div
        aria-hidden="true"
        onClick={closeCart}
        className="absolute inset-0 bg-[var(--color-primary-deep)]/55 backdrop-blur-xs transition-opacity animate-in fade-in duration-300 motion-reduce:animate-none motion-reduce:transition-none"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="relative w-full max-w-md h-full bg-[var(--color-surface)] text-[var(--color-on-surface)] border-l border-[var(--color-hairline)] shadow-[0_20px_40px_-15px_oklch(24%_0.02_160_/_0.16)] flex flex-col animate-in slide-in-from-right duration-300 motion-reduce:animate-none motion-reduce:transition-none"
      >
        <div className="shrink-0 flex items-center justify-between px-6 py-5 border-b border-[var(--color-hairline)] bg-[var(--color-surface-subtle)]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[var(--color-primary)]" />
            <h2 id="cart-drawer-title" className="text-2xl font-serif font-semibold text-[var(--color-on-surface)]">
              Sua Sacola{' '}
              <span className="font-mono text-sm font-medium text-[var(--color-on-surface-muted)] tabular-nums">
                ({mounted ? totalItems : 0})
              </span>
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            aria-label="Fechar Sacola"
            className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-sm text-[var(--color-on-surface-muted)] hover:text-[var(--color-on-surface)] hover:bg-[var(--color-surface)] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mounted && items.length > 0 && (
          <div className="shrink-0 bg-[var(--color-surface-subtle)] px-6 py-4 border-b border-[var(--color-hairline)] flex flex-col gap-2">
            <p className="text-xs font-medium text-center text-[var(--color-on-surface)] tracking-wide">
              {shippingNotice}
            </p>
            <div className="w-full h-1.5 bg-[var(--color-hairline)] rounded-full overflow-hidden relative">
              <div
                className="h-full bg-[var(--color-primary)] transition-all duration-500 ease-out motion-reduce:transition-none"
                style={{ width: `${Math.min((subtotal / 299) * 100, 100)}%` }}
              />
              <div aria-hidden="true" className="absolute top-0 bottom-0 left-[66.5%] w-px bg-[var(--color-surface)] z-10" />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          {!mounted ? null : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
              <ShoppingBag className="w-14 h-14 text-[var(--color-on-surface-muted)]" />
              <p className="text-sm text-[var(--color-on-surface-muted)] max-w-[260px] leading-relaxed">
                Sua sacola está vazia. Explore nossa coleção mid e plus size.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="min-h-[48px] bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] px-8 py-3 rounded-sm text-sm font-medium uppercase tracking-wider transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                Ver Produtos
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {items.map((item) => (
                <CartDrawerItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </div>
          )}
        </div>

        {mounted && items.length > 0 && (
          <div className="shrink-0 border-t border-[var(--color-hairline)] p-6 bg-[var(--color-surface-subtle)]">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-[var(--color-on-surface-muted)]">Subtotal</span>
              <span className="font-mono text-lg font-semibold text-[var(--color-on-surface)] tabular-nums">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[var(--color-on-surface-muted)] mb-5 leading-relaxed">
              Frete e descontos serão calculados na próxima etapa. Entregas via Motoboy RJ ou envios nacionais.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="flex w-full min-h-[48px] items-center justify-center bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] text-base font-medium py-3 px-6 rounded-sm tracking-wide transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              Finalizar Compra
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
