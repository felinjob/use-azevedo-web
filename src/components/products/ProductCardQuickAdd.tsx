'use client'

import { cn } from '@/lib/utils'
import type { SerializedVariant } from '@/lib/serializers'

interface ProductCardQuickAddProps {
  variants: SerializedVariant[]
  activeColor: string
  isReadyToShip: boolean
  isAdding: boolean
  onQuickAdd: (size: string) => void
}

export default function ProductCardQuickAdd({
  variants,
  activeColor,
  isReadyToShip,
  isAdding,
  onQuickAdd,
}: ProductCardQuickAddProps) {
  if (variants.length === 0) return null

  return (
    <div
      className={cn(
        'hidden sm:block absolute bottom-0 left-0 z-10 w-full',
        'bg-[var(--color-surface)]/95 backdrop-blur-sm border-t border-[var(--color-hairline)] p-3 text-center',
        'translate-y-full pointer-events-none',
        'group-hover:translate-y-0 group-hover:pointer-events-auto',
        'group-focus-within:translate-y-0 group-focus-within:pointer-events-auto',
        'transition-transform duration-300 ease-out motion-reduce:transition-none'
      )}
    >
      <p className="text-[11px] font-semibold text-[var(--color-on-surface-muted)] mb-2 uppercase tracking-[0.06em] truncate">
        Adicionar Rápido{activeColor ? ` • ${activeColor}` : ''}
      </p>
      <div className="flex flex-wrap justify-center gap-1.5">
        {variants.map((variant) => {
          const outOfStock = isReadyToShip && variant.stockQuantity <= 0
          return (
            <button
              key={`${variant.color || activeColor}-${variant.size}`}
              type="button"
              onClick={() => onQuickAdd(variant.size)}
              disabled={isAdding || outOfStock}
              title={
                outOfStock
                  ? 'Esgotado nesta cor'
                  : `Adicionar Tam ${variant.size}${activeColor ? ` (${activeColor})` : ''}`
              }
              aria-label={
                outOfStock
                  ? `Tamanho ${variant.size} esgotado`
                  : `Adicionar tamanho ${variant.size}${activeColor ? ` na cor ${activeColor}` : ''} à sacola`
              }
              className={cn(
                'min-w-8 min-h-8 px-1.5 text-xs font-semibold border rounded-sm',
                'transition-colors motion-reduce:transition-none',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]',
                outOfStock
                  ? 'border-[var(--color-hairline)] bg-[var(--color-surface-subtle)] text-[var(--color-on-surface-muted)] line-through cursor-not-allowed'
                  : 'border-[var(--color-hairline)] bg-[var(--color-surface)] text-[var(--color-on-surface)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-on-primary)] cursor-pointer'
              )}
            >
              {variant.size}
            </button>
          )
        })}
      </div>
    </div>
  )
}
