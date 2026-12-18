'use client'

import { useState, useSyncExternalStore } from 'react'
import SizeGuideModal from './SizeGuideModal'
import FitFinderModal from './FitFinderModal'
import ProductImageGallery from './ProductImageGallery'
import ProductVariantSelector from './ProductVariantSelector'
import ProductCtaBlock from './ProductCtaBlock'
import ProductFitDetails from './ProductFitDetails'
import { useCartStore } from '@/lib/store/cart'
import { useUIStore } from '@/lib/store/ui'
import { SerializedProduct } from '@/lib/serializers'
import { formatCurrency, formatCurrencyValue } from '@/lib/formatters'
import {
  parseFabricAndFitMeta,
  subscribeToFitProfile,
  getSavedFitSizeSnapshot,
  getServerFitSizeSnapshot,
} from '@/lib/fit-meta'

interface ProductDetailsViewProps {
  product: SerializedProduct
}

export default function ProductDetailsView({ product }: ProductDetailsViewProps) {
  const hasOnlyTamanhoUnico =
    product.variants.length === 1 && product.variants[0].size === 'Tamanho Único'
  const [userSelectedSize, setSelectedSize] = useState<string>(
    hasOnlyTamanhoUnico ? 'Tamanho Único' : ''
  )

  const uniqueColors = Array.from(
    new Map(
      product.variants
        .filter((v) => v.color && v.colorHex)
        .map((v) => [v.color, v.colorHex] as [string, string])
    ).entries()
  )
  const [selectedColor, setSelectedColor] = useState<string>(
    uniqueColors.length > 0 ? uniqueColors[0][0] : 'Única'
  )

  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false)
  const [isFitFinderOpen, setIsFitFinderOpen] = useState(false)
  const [showSizeError, setShowSizeError] = useState(false)

  const savedProfileSize = useSyncExternalStore(
    subscribeToFitProfile,
    getSavedFitSizeSnapshot,
    getServerFitSizeSnapshot
  )

  const selectedSize =
    userSelectedSize ||
    (savedProfileSize &&
    product.variants.some(
      (v) => v.color === selectedColor && v.size === savedProfileSize && v.stockQuantity > 0
    )
      ? savedProfileSize
      : '')

  const { fabricText, fitMeta, hasAnyFitMeta } = parseFabricAndFitMeta(product.fabricDetails)
  const { addItem, openCart } = useCartStore()
  const { openExchangePolicy } = useUIStore()

  const isReadyToShip = product.availability === 'READY_TO_SHIP'
  const priceNum = Number(product.price)
  const installmentValue = formatCurrencyValue(priceNum / 12)

  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName)
    if (!product.variants.some((v) => v.color === colorName && v.size === selectedSize)) {
      setSelectedSize('')
    }
  }

  const handleSelectSize = (size: string) => {
    setSelectedSize(size)
    setShowSizeError(false)
  }

  const handleWhatsAppClick = () => {
    const text = `Olá, Amanda! Estou na loja olhando o ${product.name} no tamanho ${selectedSize || '[Não Selecionado]'} e gostaria de uma ajuda com o caimento.`
    window.open(`https://wa.me/5521978594358?text=${encodeURIComponent(text)}`, '_blank')
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      setShowSizeError(true)
      document
        .getElementById('size-selector')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setShowSizeError(false)
    const variant = product.variants.find(
      (v) => v.size === selectedSize && v.color === selectedColor
    )

    if (variant) {
      addItem({
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        slug: product.slug,
        price: priceNum,
        image: product.images[0] || '',
        size: selectedSize,
        color: selectedColor,
        availability: product.availability as 'READY_TO_SHIP' | 'MADE_TO_ORDER',
        productionTimeDays: product.productionTimeDays,
        quantity: 1,
        maxStock: variant.stockQuantity,
      })
      openCart()
    }
  }

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7">
          <ProductImageGallery images={product.images} productName={product.name} />
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-28 self-start flex flex-col">
          <span className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--color-on-surface-muted)] mb-2.5">
            {product.category.name}
          </span>

          <h1 className="font-serif text-[32px] md:text-[36px] font-semibold leading-[1.18] tracking-[-0.015em] text-[var(--color-on-surface)] mb-4">
            {product.name}
          </h1>

          <div className="flex items-baseline gap-3 mb-1.5">
            <span className="font-mono text-2xl font-medium text-[var(--color-primary)] tabular-nums">
              {formatCurrency(priceNum)}
            </span>
            {product.originalPrice && (
              <span className="font-mono text-base text-[var(--color-on-surface-muted)] line-through tabular-nums">
                {formatCurrency(Number(product.originalPrice))}
              </span>
            )}
          </div>

          <p className="text-sm text-[var(--color-on-surface-muted)] pb-6 mb-6 border-b border-[var(--color-hairline)]">
            ou em até{' '}
            <strong className="font-mono font-medium text-[var(--color-on-surface)] tabular-nums">
              12x de R$ {installmentValue}
            </strong>{' '}
            no cartão de crédito
          </p>

          <ProductVariantSelector
            variants={product.variants}
            uniqueColors={uniqueColors}
            selectedColor={selectedColor}
            onSelectColor={handleSelectColor}
            selectedSize={selectedSize}
            onSelectSize={handleSelectSize}
            savedProfileSize={savedProfileSize}
            showSizeError={showSizeError}
            onOpenFitFinder={() => setIsFitFinderOpen(true)}
            onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
          />

          <ProductCtaBlock
            isReadyToShip={isReadyToShip}
            productionTimeDays={product.productionTimeDays}
            onAddToCart={handleAddToCart}
            onWhatsAppClick={handleWhatsAppClick}
          />
        </div>
      </div>

      <div className="mt-14 pt-12 border-t border-[var(--color-hairline)]">
        <ProductFitDetails
          description={product.description}
          fabricText={fabricText}
          fitMeta={fitMeta}
          hasAnyFitMeta={hasAnyFitMeta}
          onOpenExchangePolicy={openExchangePolicy}
        />
      </div>

      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} variants={product.variants} />
      <FitFinderModal isOpen={isFitFinderOpen} onClose={() => setIsFitFinderOpen(false)} variants={product.variants} onSelectSize={handleSelectSize} />
    </div>
  )
}
