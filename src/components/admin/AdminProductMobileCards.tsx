'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Edit3, ExternalLink, ImageOff, Star } from 'lucide-react'
import ToggleProductButton from '@/components/admin/ToggleProductButton'
import { formatCurrency } from '@/lib/formatters'
import type { AdminToastTone } from '@/hooks/useAdminToast'

export interface AdminProductListItem {
  id: string
  name: string
  slug: string
  price: number
  imageUrl: string | null
  availability: 'READY_TO_SHIP' | 'MADE_TO_ORDER'
  featured: boolean
  active: boolean
  categoryName: string
  totalStock: number
  colors: Array<{ name: string; hex: string }>
  sizes: string[]
}

interface AdminProductMobileCardsProps {
  products: AdminProductListItem[]
  onFeedback: (message: string, tone?: AdminToastTone) => void
}

export default function AdminProductMobileCards({
  products,
  onFeedback,
}: AdminProductMobileCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 md:hidden">
      {products.map((product) => {
        const isLowStock = product.availability === 'READY_TO_SHIP' && product.totalStock <= 3
        return (
          <article
            key={product.id}
            className={`bg-surface border border-hairline rounded-md p-4 space-y-3 ${
              !product.active ? 'opacity-75 bg-surface-subtle' : ''
            }`}
          >
            <div className="flex gap-3">
              <div className="relative w-14 aspect-[3/4] bg-surface-subtle rounded-sm overflow-hidden border border-hairline shrink-0 flex items-center justify-center">
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                ) : (
                  <ImageOff className="w-5 h-5 text-on-surface-muted" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-sm text-on-surface leading-snug">
                    {product.name}
                  </h2>
                  {product.featured && (
                    <Star
                      className="w-4 h-4 text-accent fill-current shrink-0"
                      aria-label="Destaque na Home"
                    />
                  )}
                </div>
                <p className="text-xs text-on-surface-muted mt-0.5">{product.categoryName}</p>
                <p className="font-mono text-sm font-semibold text-on-surface mt-1.5">
                  {formatCurrency(product.price)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`px-2.5 py-1 rounded-full font-medium border ${
                  product.availability === 'MADE_TO_ORDER'
                    ? 'bg-accent-subtle text-on-surface border-hairline'
                    : 'bg-surface-subtle text-primary border-hairline'
                }`}
              >
                {product.availability === 'MADE_TO_ORDER' ? 'Sob encomenda' : 'Pronta entrega'}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full font-mono font-medium border ${
                  isLowStock
                    ? 'bg-error text-on-error border-error'
                    : 'bg-surface-subtle text-on-surface border-hairline'
                }`}
              >
                {product.totalStock} un
              </span>
              <span className="px-2.5 py-1 rounded-full bg-surface-subtle text-on-surface-muted border border-hairline">
                {product.active ? 'Visível' : 'Arquivado'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-hairline">
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/produtos/${product.id}/editar`}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-primary bg-surface-subtle border border-hairline hover:bg-accent-subtle rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  Editar
                </Link>
                <Link
                  href={`/produto/${product.slug}`}
                  target="_blank"
                  aria-label={`Ver ${product.name} na loja`}
                  className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-on-surface-muted hover:text-primary bg-surface-subtle border border-hairline rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
              <ToggleProductButton
                id={product.id}
                name={product.name}
                isActive={product.active}
                onFeedback={onFeedback}
              />
            </div>
          </article>
        )
      })}
    </div>
  )
}
