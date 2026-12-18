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

  const uniqueColorsMap = new Map<string, string>()
  product.variants.forEach((v) => {
    if (v.color && v.colorHex) {
      uniqueColorsMap.set(v.color, v.colorHex)
    }
  })
  const uniqueColors = Array.from(uniqueColorsMap.entries())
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
      (v) =>
        v.color === selectedColor && v.size === savedProfileSize && v.stockQuantity > 0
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
    const sizeExistsInNewColor = product.variants.some(
      (v) => v.color === colorName && v.size === selectedSize
    )
    if (!sizeExistsInNewColor) {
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
      <ProductImageGallery images={product.images} productName={product.name} />

      <div className="flex flex-col py-4">
        <span className="text-xs uppercase tracking-[0.2em] text-[var(--color-on-surface-muted)] mb-3">
          {product.category.name}
        </span>

        <h1 className="text-3xl md:text-4xl font-serif text-[var(--color-on-surface)] mb-4">
          {product.name}
        </h1>

        <div className="flex items-end gap-3 mb-6">
          <span className="text-2xl font-bold text-[var(--color-primary)] tabular-nums">
            {formatCurrency(priceNum)}
          </span>
          {product.originalPrice && (
            <span className="text-lg text-[var(--color-on-surface-muted)] line-through mb-0.5 tabular-nums">
              {formatCurrency(Number(product.originalPrice))}
            </span>
          )}
        </div>

        <p className="text-sm text-[var(--color-on-surface-muted)] mb-8">
          ou em até <strong className="tabular-nums">12x de R$ {installmentValue}</strong> no
          cartão de crédito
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

        <ProductFitDetails
          description={product.description}
          fabricText={fabricText}
          fitMeta={fitMeta}
          hasAnyFitMeta={hasAnyFitMeta}
          onOpenExchangePolicy={openExchangePolicy}
        />
      </div>

      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        variants={product.variants}
      />

      <FitFinderModal
        isOpen={isFitFinderOpen}
        onClose={() => setIsFitFinderOpen(false)}
        variants={product.variants}
        onSelectSize={handleSelectSize}
      />
    </div>
  )
}
