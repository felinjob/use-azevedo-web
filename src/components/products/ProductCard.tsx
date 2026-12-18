'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useCartStore } from '@/lib/store/cart'
import type { SerializedProduct } from '@/lib/serializers'
import { formatCurrency, formatCurrencyValue } from '@/lib/formatters'
import ProductCardColorSwatches from './ProductCardColorSwatches'
import ProductCardQuickAdd from './ProductCardQuickAdd'

interface ProductCardProps {
  product: SerializedProduct
}

const PRODUCT_CARD_SIZES = '(max-width: 639px) calc(50vw - 24px), (max-width: 1023px) calc(33vw - 32px), 300px'

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem, openCart } = useCartStore()
  const [isAdding, setIsAdding] = useState(false)
  const isReadyToShip = product.availability === 'READY_TO_SHIP'
  const priceNum = Number(product.price)
  const originalPriceNum = product.originalPrice ? Number(product.originalPrice) : 0
  const hasDiscount = originalPriceNum > priceNum
  const discountPercent = hasDiscount ? Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100) : 0
  const installmentValue = formatCurrencyValue(priceNum / 12)

  const uniqueColorsMap = new Map<string, string>()
  product.variants?.forEach((v) => {
    const cName = v.color?.trim()
    if (cName && !uniqueColorsMap.has(cName)) uniqueColorsMap.set(cName, (v.colorHex || 'var(--color-on-surface)').trim())
  })
  const uniqueColors = Array.from(uniqueColorsMap.entries())
  const [selectedColor, setSelectedColor] = useState<string>(uniqueColors[0]?.[0] || '')
  const activeColor = selectedColor && uniqueColorsMap.has(selectedColor) ? selectedColor : uniqueColors[0]?.[0] || ''

  const variantsForColor = activeColor ? product.variants.filter((v) => v.color?.trim() === activeColor) : product.variants
  const sortedVariants = [...variantsForColor].sort((a, b) => {
    const aNum = parseInt(a.size, 10)
    const bNum = parseInt(b.size, 10)
    return !Number.isNaN(aNum) && !Number.isNaN(bNum) ? aNum - bNum : a.size.localeCompare(b.size)
  })

  const primaryImage = product.images[0]
  const secondaryImage = product.images[1] || product.images[0]
  const hasSecondaryImage = Boolean(primaryImage && secondaryImage && secondaryImage !== primaryImage)
  const safeSlug =
    product.slug ||
    product.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

  const handleQuickAdd = (size: string) => {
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

  return (
    <article className="group relative flex flex-col gap-2.5 p-0">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--color-surface-subtle)] rounded-sm">
        <Link
          href={`/produto/${safeSlug}`}
          prefetch={false}
          aria-label={!primaryImage ? product.name : undefined}
          className="absolute inset-0 block w-full h-full rounded-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          {primaryImage && (
            <>
              <Image
                src={primaryImage}
                alt={product.name}
                fill
                decoding="async"
                className={cn(
                  'object-cover object-center opacity-100 transition-transform duration-300 ease-out motion-reduce:transition-none motion-reduce:transform-none',
                  !hasSecondaryImage && 'group-hover:scale-[1.02]'
                )}
                sizes={PRODUCT_CARD_SIZES}
              />
              {hasSecondaryImage && (
                <Image
                  src={secondaryImage}
                  alt=""
                  aria-hidden="true"
                  fill
                  loading="lazy"
                  fetchPriority="low"
                  decoding="async"
                  className="object-cover object-center opacity-0 group-hover:opacity-100 group-hover:scale-[1.02] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none motion-reduce:transform-none"
                  sizes={PRODUCT_CARD_SIZES}
                />
              )}
            </>
          )}
        </Link>

        <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 flex max-w-[calc(100%-20px)] flex-wrap items-center gap-1.5">
          {hasDiscount && (
            <span className="bg-[var(--color-primary)] text-[var(--color-on-primary)] text-[11px] font-semibold uppercase tracking-[0.04em] px-2 py-0.5 rounded-sm tabular-nums">
              -{discountPercent}%
            </span>
          )}
          <span
            className={cn(
              'inline-flex items-center gap-1 text-[11px] font-medium tracking-[0.02em] px-2 py-0.5 rounded-full',
              isReadyToShip
                ? 'bg-[var(--color-surface)]/95 text-[var(--color-primary)] border border-[var(--color-hairline)]'
                : 'bg-[var(--color-accent-subtle)] text-[var(--color-on-surface)]'
            )}
          >
            {isReadyToShip && <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]" />}
            {isReadyToShip ? 'Pronta Entrega' : 'Sob Encomenda'}
          </span>
        </div>

        <ProductCardQuickAdd
          variants={sortedVariants}
          activeColor={activeColor}
          isReadyToShip={isReadyToShip}
          isAdding={isAdding}
          onQuickAdd={handleQuickAdd}
        />
      </div>

      <div className="flex flex-col items-start gap-1 px-0.5">
        <Link
          href={`/produto/${safeSlug}`}
          prefetch={false}
          className="block w-full rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          <h3 className="font-serif text-[15px] leading-[1.3] sm:text-[18px] sm:leading-[1.28] tracking-[-0.005em] font-normal text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors motion-reduce:transition-none line-clamp-2">
            {product.name}
          </h3>
        </Link>

        <div className="flex flex-col">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] sm:text-base font-semibold text-[var(--color-on-surface)] tabular-nums">
              {formatCurrency(priceNum)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[var(--color-on-surface-muted)] line-through tabular-nums">
                {formatCurrency(originalPriceNum)}
              </span>
            )}
          </div>
          <span className="text-xs text-[var(--color-on-surface-muted)] tabular-nums">
            ou em até 12x de R$ {installmentValue}
          </span>
        </div>

        <ProductCardColorSwatches colors={uniqueColors} activeColor={activeColor} onSelectColor={setSelectedColor} />
      </div>
    </article>
  )
}
