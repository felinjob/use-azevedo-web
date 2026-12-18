'use client'

import Image from 'next/image'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { CartItem } from '@/lib/store/cart'
import { formatCurrency } from '@/lib/formatters'

interface CartDrawerItemProps {
  item: CartItem
  onUpdateQuantity: (id: string, delta: number) => void
  onRemove: (id: string) => void
}

const QTY_BTN_CLASS =
  'min-w-9 min-h-9 inline-flex items-center justify-center text-[var(--color-on-surface)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-35 transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'

export default function CartDrawerItem({
  item,
  onUpdateQuantity,
  onRemove,
}: CartDrawerItemProps) {
  const isAtStockLimit =
    item.availability !== 'MADE_TO_ORDER' && item.quantity >= item.maxStock

  return (
    <div className="flex gap-4 border-b border-[var(--color-hairline)] pb-5 last:border-b-0 last:pb-0">
      <div className="relative w-24 aspect-[3/4] shrink-0 bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] rounded-sm overflow-hidden">
        {item.image && (
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
            sizes="96px"
          />
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-serif text-base font-normal leading-snug text-[var(--color-on-surface)] line-clamp-2">
            {item.name}
          </h3>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remover ${item.name}`}
            className="min-w-9 min-h-9 inline-flex items-center justify-center rounded-sm text-[var(--color-on-surface-muted)] hover:text-[var(--color-error)] hover:bg-[var(--color-surface-subtle)] transition-colors motion-reduce:transition-none shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="text-xs bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] text-[var(--color-on-surface)] font-medium px-2 py-0.5 rounded-sm">
            Tam: {item.size}
          </span>
          {item.color && (
            <span className="text-xs bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] text-[var(--color-on-surface-muted)] px-2 py-0.5 rounded-sm">
              Cor: {item.color}
            </span>
          )}
        </div>

        <div className="mt-2">
          {item.availability === 'READY_TO_SHIP' ? (
            <span className="inline-block text-xs font-medium text-[var(--color-primary)]">
              Pronta Entrega
            </span>
          ) : (
            <span className="inline-block text-xs font-medium bg-[var(--color-accent-subtle)] text-[var(--color-on-surface)] px-2.5 py-0.5 rounded-full">
              Sob Encomenda
            </span>
          )}
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div className="flex items-center border border-[var(--color-hairline)] rounded-sm bg-[var(--color-surface)]">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, -1)}
              disabled={item.quantity <= 1}
              aria-label={`Diminuir quantidade de ${item.name}`}
              className={QTY_BTN_CLASS}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-xs font-medium w-8 text-center text-[var(--color-on-surface)] tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, 1)}
              disabled={isAtStockLimit}
              aria-label={`Aumentar quantidade de ${item.name}`}
              className={QTY_BTN_CLASS}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="font-mono text-sm font-medium text-[var(--color-on-surface)] tabular-nums">
            {formatCurrency(item.price * item.quantity)}
          </span>
        </div>
      </div>
    </div>
  )
}
