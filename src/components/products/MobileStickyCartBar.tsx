'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useCartStore } from '@/lib/store/cart'
import { SerializedProduct } from '@/lib/serializers'
import { formatCurrency } from '@/lib/formatters'

interface MobileStickyCartBarProps {
  product: SerializedProduct
}

export default function MobileStickyCartBar({ product }: MobileStickyCartBarProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const { addItem, openCart } = useCartStore()

  const uniqueColors = Array.from(
    new Set(product.variants.map((v) => v.color?.trim()).filter((c): c is string => Boolean(c)))
  )
  const [selectedColor, setSelectedColor] = useState<string>(uniqueColors[0] || '')
  const [selectedSize, setSelectedSize] = useState<string>('')

  const activeColor =
    selectedColor && uniqueColors.includes(selectedColor) ? selectedColor : uniqueColors[0] || ''
  const variantsForColor = activeColor
    ? product.variants.filter((v) => v.color?.trim() === activeColor)
    : product.variants

  const isReadyToShip = product.availability === 'READY_TO_SHIP'
  const availableVariants = variantsForColor.filter((v) => !isReadyToShip || v.stockQuantity > 0)
  const priceNum = Number(product.price)

  useEffect(() => {
    const handleScroll = () => setIsVisible(window.scrollY > 520)
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleAdd = () => {
    if (!selectedSize) return
    setIsAdding(true)
    const variant =
      variantsForColor.find((v) => v.size === selectedSize) ||
      product.variants.find((v) => v.size === selectedSize)
    if (!variant) {
      setIsAdding(false)
      return
    }

    addItem({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      slug: product.slug,
      price: priceNum,
      image: product.images[0] || '',
      size: selectedSize,
      color: variant.color || activeColor || 'Padrão',
      availability: product.availability as 'READY_TO_SHIP' | 'MADE_TO_ORDER',
      productionTimeDays: product.availability === 'MADE_TO_ORDER' ? product.productionTimeDays || 7 : 0,
      quantity: 1,
      maxStock: variant.stockQuantity || 10,
    })

    setTimeout(() => {
      setIsAdding(false)
      openCart()
    }, 250)
  }

  if (!isVisible) return null

  return (
    <div className="md:hidden fixed bottom-16 left-0 right-0 bg-[var(--color-surface)]/95 backdrop-blur-md border-t border-[var(--color-hairline)] z-[35] p-3">
          <div className="flex items-center gap-3">
            <div className="relative w-11 aspect-[3/4] bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] rounded-sm overflow-hidden shrink-0">
              {product.images[0] && (
                <Image src={product.images[0]} alt={product.name} fill className="object-cover" sizes="44px" />
              )}
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[var(--color-on-surface)] truncate">{product.name}</p>
                <span className="font-mono text-xs font-semibold text-[var(--color-primary)] shrink-0 tabular-nums">
                  {formatCurrency(priceNum)}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-1.5">
                {uniqueColors.length > 1 && (
                  <select
                    value={activeColor}
                    onChange={(e) => {
                      setSelectedColor(e.target.value)
                      setSelectedSize('')
                    }}
                    aria-label="Selecionar cor"
                    className="w-24 h-11 min-h-[44px] text-base sm:text-xs border border-[var(--color-hairline)] rounded-sm px-2 py-2 bg-[var(--color-surface)] text-[var(--color-on-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] truncate"
                  >
                    {uniqueColors.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                )}

                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  aria-label="Selecionar tamanho"
                  className="flex-1 min-w-[92px] h-11 min-h-[44px] text-base sm:text-xs border border-[var(--color-hairline)] rounded-sm px-2 py-2 bg-[var(--color-surface)] text-[var(--color-on-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                >
                  <option value="" disabled>Tamanho</option>
                  {availableVariants.map((v) => (
                    <option key={v.id} value={v.size}>Tam {v.size}</option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!selectedSize || isAdding}
                  className="h-11 min-h-[44px] bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-on-primary)] text-xs font-semibold uppercase tracking-wider px-4 rounded-sm disabled:opacity-40 whitespace-nowrap transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                >
                  {isAdding ? '...' : 'Comprar'}
                </button>
              </div>
            </div>
          </div>
        </div>
  )
}
