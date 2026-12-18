'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useCartStore } from '@/lib/store/cart'
import type { SerializedProduct } from '@/lib/serializers'
import { formatCurrency, formatCurrencyValue } from '@/lib/formatters'
import ProductCardColorSwatches from './ProductCardColorSwatches'

interface ProductCardProps {
  product: SerializedProduct
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem, openCart } = useCartStore()
  const [isAdding, setIsAdding] = useState(false)
  const isReadyToShip = product.availability === 'READY_TO_SHIP'
  const priceNum = Number(product.price)
  const installmentValue = formatCurrencyValue(priceNum / 12)

  const uniqueColorsMap = new Map<string, string>()
  product.variants?.forEach((v) => {
    const cName = v.color?.trim()
    if (cName && !uniqueColorsMap.has(cName)) {
      uniqueColorsMap.set(cName, (v.colorHex || '#141414').trim())
    }
  })

  const uniqueColors = Array.from(uniqueColorsMap.entries())
  const [selectedColor, setSelectedColor] = useState<string>(uniqueColors[0]?.[0] || '')
  const activeColor = selectedColor && uniqueColorsMap.has(selectedColor) ? selectedColor : uniqueColors[0]?.[0] || ''

  const variantsForColor = activeColor
    ? product.variants.filter((v) => v.color?.trim() === activeColor)
    : product.variants

  const sortedVariants = [...variantsForColor].sort((a, b) => {
    const aNum = parseInt(a.size, 10)
    const bNum = parseInt(b.size, 10)
    if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) return aNum - bNum
    return a.size.localeCompare(b.size)
  })

  const primaryImage = product.images[0]
  const secondaryImage = product.images[1] || product.images[0]

  const handleQuickAdd = (e: React.MouseEvent, size: string) => {
    e.preventDefault()
    e.stopPropagation()
    setIsAdding(true)

    const variant = variantsForColor.find((v) => v.size === size) || product.variants.find((v) => v.size === size)
    if (isReadyToShip && variant && variant.stockQuantity <= 0) {
      setIsAdding(false)
      return
    }

    addItem({
      productId: product.id || product.slug,
      variantId: variant?.id || `${product.id || product.slug}-${activeColor}-${size}`,
      name: product.name,
      slug: product.slug,
      price: priceNum,
      image: primaryImage,
      size,
      color: variant?.color || activeColor || 'Padrão',
      availability: product.availability as 'READY_TO_SHIP' | 'MADE_TO_ORDER',
      productionTimeDays: product.availability === 'MADE_TO_ORDER' ? product.productionTimeDays || 7 : 0,
      quantity: 1,
      maxStock: variant?.stockQuantity || 10,
    })

    setTimeout(() => {
      setIsAdding(false)
      openCart()
    }, 250)
  }

  const safeSlug =
    product.slug ||
    product.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

  return (
    <Link href={`/produto/${safeSlug}`} className="group flex flex-col gap-2.5">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--color-surface-subtle)] rounded-sm">
        {primaryImage && (
          <div className="w-full h-full relative">
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              className={cn(
                'object-cover object-center transition-all duration-500 ease-out',
                secondaryImage !== primaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-105'
              )}
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            />
            {secondaryImage !== primaryImage && (
              <Image
                src={secondaryImage}
                alt={`${product.name} - Detalhe`}
                fill
                className="object-cover object-center absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out"
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
              />
            )}
          </div>
        )}

        {product.originalPrice && Number(product.originalPrice) > priceNum && (
          <span className="absolute top-2.5 left-2.5 bg-[var(--color-primary)] text-[var(--color-on-primary)] text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-xs z-10">
            -{Math.round(((Number(product.originalPrice) - priceNum) / Number(product.originalPrice)) * 100)}%
          </span>
        )}

        {sortedVariants.length > 0 && (
          <div className="hidden sm:block absolute bottom-0 left-0 w-full bg-[var(--color-surface)]/95 backdrop-blur-sm translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out p-3 text-center border-t border-[var(--color-hairline)]">
            <p className="text-[10px] text-[var(--color-on-surface-muted)] font-bold mb-2 uppercase tracking-wider truncate">
              Adicionar Rápido {activeColor ? `• ${activeColor}` : ''}
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {sortedVariants.map((v) => {
                const outOfStock = isReadyToShip && v.stockQuantity <= 0
                return (
                  <button
                    key={`${v.color}-${v.size}`}
                    type="button"
                    onClick={(e) => handleQuickAdd(e, v.size)}
                    disabled={isAdding || outOfStock}
                    title={outOfStock ? 'Esgotado nesta cor' : `Adicionar Tam ${v.size} (${activeColor})`}
                    className={cn(
                      'min-w-8 h-8 px-1.5 text-xs font-semibold border rounded-xs transition-colors',
                      outOfStock
                        ? 'border-[var(--color-hairline)] text-[var(--color-on-surface-muted)]/60 line-through cursor-not-allowed bg-[var(--color-surface-subtle)]'
                        : 'border-[var(--color-hairline)] text-[var(--color-on-surface)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-on-primary)]'
                    )}
                  >
                    {v.size}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col items-start px-0.5 mt-1">
        <span
          className={cn(
            'text-[10px] md:text-[11px] font-bold tracking-wider uppercase mb-1 inline-flex items-center gap-1',
            isReadyToShip
              ? 'text-[var(--color-primary)]'
              : 'text-[var(--color-on-surface)] bg-[var(--color-accent-subtle)] px-1.5 py-0.5 rounded-full'
          )}
        >
          {isReadyToShip ? (
            <span aria-hidden="true" className="text-[14px] leading-none mb-0.5">•</span>
          ) : (
            <span aria-hidden="true" className="text-[11px] leading-none text-[var(--color-accent)]">✦</span>
          )}
          {isReadyToShip ? 'Pronta Entrega' : 'Sob Encomenda'}
        </span>

        <h3 className="text-sm md:text-[15px] font-medium text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors line-clamp-1">
          {product.name}
        </h3>

        <div className="mt-1 flex flex-col">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] md:text-base font-bold text-[var(--color-on-surface)]">
              {formatCurrency(priceNum)}
            </span>
            {product.originalPrice && Number(product.originalPrice) > priceNum && (
              <span className="text-[11px] md:text-xs text-[var(--color-on-surface-muted)] line-through">
                {formatCurrency(Number(product.originalPrice))}
              </span>
            )}
          </div>
          <span className="text-[10px] md:text-xs text-[var(--color-on-surface-muted)]">
            ou em até 12x de R$ {installmentValue}
          </span>
        </div>

        <ProductCardColorSwatches
          colors={uniqueColors}
          activeColor={activeColor}
          onSelectColor={setSelectedColor}
        />
      </div>
    </Link>
  )
}
