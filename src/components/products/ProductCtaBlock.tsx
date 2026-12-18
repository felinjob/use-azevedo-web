'use client'

import { MessageCircle, ShoppingBag } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProductCtaBlockProps {
  isReadyToShip: boolean
  productionTimeDays: number
  onAddToCart: () => void
  onWhatsAppClick: () => void
}

export default function ProductCtaBlock({
  isReadyToShip,
  productionTimeDays,
  onAddToCart,
  onWhatsAppClick,
}: ProductCtaBlockProps) {
  const leadTime = productionTimeDays || 7

  return (
    <>
      <div className="flex flex-col gap-1.5 p-4 mb-6 border border-[var(--color-hairline)] rounded-sm bg-[var(--color-surface-subtle)]">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              'w-2 h-2 rounded-full shrink-0',
              isReadyToShip ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-accent)]'
            )}
          />
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-on-surface)]">
            {isReadyToShip
              ? 'Pronta Entrega'
              : `Sob Encomenda · ${leadTime} dias úteis`}
          </span>
        </div>
        <p className="text-sm text-[var(--color-on-surface-muted)] leading-relaxed">
          {isReadyToShip
            ? 'Envio ágil em até 24h úteis após a aprovação do pagamento.'
            : `Confeccionada especialmente em nosso ateliê. O prazo de ${leadTime} dias úteis já é somado automaticamente ao frete.`}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onAddToCart}
          className="w-full min-h-[48px] bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] font-semibold py-3.5 px-6 tracking-[0.14em] uppercase text-sm transition-colors flex items-center justify-center gap-2 rounded-sm cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] motion-reduce:transition-none"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          Adicionar à Sacola
        </button>

        <button
          type="button"
          onClick={onWhatsAppClick}
          className="w-full min-h-[48px] bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] hover:border-[var(--color-primary)] text-[var(--color-on-surface)] hover:text-[var(--color-primary)] text-xs font-semibold py-3.5 px-6 tracking-[0.1em] uppercase transition-colors flex items-center justify-center gap-2 rounded-sm cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] motion-reduce:transition-none"
        >
          <MessageCircle className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
          Consultoria de Caimento via WhatsApp
        </button>
      </div>
    </>
  )
}
