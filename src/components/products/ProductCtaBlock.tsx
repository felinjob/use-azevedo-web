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
      <div
        className={cn(
          'flex flex-col gap-1 p-4 mb-8 border border-[var(--color-hairline)] border-l-4 rounded-r-md bg-[var(--color-surface-subtle)]',
          isReadyToShip
            ? 'border-l-[var(--color-primary)]'
            : 'border-l-[var(--color-accent)]'
        )}
      >
        <span className="text-sm font-bold text-[var(--color-on-surface)]">
          {isReadyToShip
            ? 'Peça a Pronta Entrega'
            : `Confecção Sob Encomenda (${leadTime} dias úteis)`}
        </span>
        <p className="text-[13px] text-[var(--color-on-surface-muted)] leading-relaxed">
          {isReadyToShip
            ? 'Envio ágil em até 24h úteis após a aprovação do pagamento.'
            : `Produzida especialmente para você em nosso ateliê. O prazo de confecção (${leadTime} dias úteis) já é somado automaticamente ao cálculo do frete.`}
        </p>
      </div>

      <div className="flex flex-col gap-3 mb-10">
        <button
          type="button"
          onClick={onAddToCart}
          className="w-full min-h-[48px] bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] font-bold py-3.5 px-6 tracking-[0.18em] uppercase text-sm transition-colors flex items-center justify-center gap-2 rounded-sm cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          Adicionar à Sacola
        </button>

        <button
          type="button"
          onClick={onWhatsAppClick}
          className="w-full min-h-[48px] bg-[var(--color-surface-subtle)] border border-[var(--color-primary)]/40 hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)]/5 text-[var(--color-primary)] text-xs font-bold py-3.5 px-6 tracking-widest uppercase transition-colors flex items-center justify-center gap-2 rounded-sm cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          Consultoria de Caimento via WhatsApp
        </button>
      </div>
    </>
  )
}
