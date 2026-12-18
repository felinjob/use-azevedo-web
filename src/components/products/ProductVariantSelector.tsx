'use client'

import { AlertCircle, Ruler, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SerializedVariant } from '@/lib/serializers'

interface ProductVariantSelectorProps {
  variants: SerializedVariant[]
  uniqueColors: Array<[string, string]>
  selectedColor: string
  onSelectColor: (color: string) => void
  selectedSize: string
  onSelectSize: (size: string) => void
  savedProfileSize: string | null
  showSizeError: boolean
  onOpenFitFinder: () => void
  onOpenSizeGuide: () => void
}

export default function ProductVariantSelector({
  variants,
  uniqueColors,
  selectedColor,
  onSelectColor,
  selectedSize,
  onSelectSize,
  savedProfileSize,
  showSizeError,
  onOpenFitFinder,
  onOpenSizeGuide,
}: ProductVariantSelectorProps) {
  const variantsForColor = variants.filter((v) => v.color === selectedColor)

  const sortedVariants = [...variantsForColor].sort((a, b) => {
    const aNum = parseInt(a.size, 10)
    const bNum = parseInt(b.size, 10)
    if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) return aNum - bNum
    return a.size.localeCompare(b.size)
  })

  const sizeStockMap = new Map<string, number>()
  sortedVariants.forEach((v) => {
    sizeStockMap.set(v.size, (sizeStockMap.get(v.size) || 0) + v.stockQuantity)
  })
  const uniqueSizes = Array.from(sizeStockMap.keys())

  return (
    <>
      {uniqueColors.length > 0 && (
        <div className="mb-6">
          <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-on-surface)] mb-2.5">
            Cor:{' '}
            <span className="font-normal normal-case tracking-normal text-[var(--color-on-surface-muted)] capitalize">
              {selectedColor}
            </span>
          </span>
          <div className="flex flex-wrap gap-2.5">
            {uniqueColors.map(([colorName, colorHex]) => {
              const isSelected = selectedColor === colorName
              return (
                <button
                  key={colorName}
                  type="button"
                  onClick={() => onSelectColor(colorName)}
                  title={colorName}
                  aria-label={`Selecionar cor ${colorName}`}
                  aria-pressed={isSelected}
                  className={cn(
                    'relative flex items-center justify-center w-11 h-11 rounded-full border-2 transition-colors cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] motion-reduce:transition-none',
                    isSelected
                      ? 'border-[var(--color-primary)]'
                      : 'border-transparent hover:border-[var(--color-hairline)]'
                  )}
                >
                  <span
                    className="w-7 h-7 rounded-full border border-[var(--color-hairline)]"
                    style={{ backgroundColor: colorHex }}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div id="size-selector" className="mb-4 scroll-mt-28 scroll-mb-44 md:scroll-mb-12">
        <div className="flex items-center justify-between mb-3 gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-on-surface)]">
            Tamanho
          </span>
          {selectedSize && (
            <span className="font-mono text-xs font-medium text-[var(--color-on-surface-muted)]">
              Selecionado: {selectedSize}
            </span>
          )}
        </div>

        {savedProfileSize && selectedSize === savedProfileSize && (
          <div className="mb-3 inline-flex items-center gap-1.5 bg-[var(--color-accent-subtle)] border border-[var(--color-hairline)] text-[var(--color-on-surface)] px-3 py-1 rounded-full text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
            <span>Tamanho {savedProfileSize} sugerido pelo Consultor de Caimento</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          {uniqueSizes.length === 0 ? (
            <p className="text-sm text-[var(--color-on-surface-muted)] italic">
              Nenhum tamanho disponível para esta cor.
            </p>
          ) : (
            uniqueSizes.map((size) => {
              const stock = sizeStockMap.get(size) || 0
              const isOutOfStock = stock === 0
              const isSelected = selectedSize === size

              return (
                <button
                  key={size}
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => onSelectSize(size)}
                  aria-pressed={isSelected}
                  aria-label={
                    isOutOfStock ? `Tamanho ${size} esgotado` : `Selecionar tamanho ${size}`
                  }
                  className={cn(
                    'min-w-12 h-11 px-3.5 flex items-center justify-center border transition-colors font-mono text-sm font-medium rounded-sm cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] motion-reduce:transition-none',
                    isOutOfStock
                      ? 'opacity-45 cursor-not-allowed bg-[var(--color-surface-subtle)] border-[var(--color-hairline)] text-[var(--color-on-surface-muted)] relative overflow-hidden before:absolute before:inset-0 before:border-t before:border-[var(--color-hairline)] before:rotate-45 before:scale-150'
                      : isSelected
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                        : 'border-[var(--color-hairline)] bg-[var(--color-surface)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-on-surface)]',
                    showSizeError && !selectedSize
                      ? 'border-[var(--color-error)] motion-safe:animate-pulse'
                      : ''
                  )}
                >
                  <span className="relative z-10">{size}</span>
                </button>
              )
            })
          )}
        </div>

        {showSizeError && (
          <p
            role="alert"
            className="text-[var(--color-error)] text-xs mt-3 flex items-center gap-1.5 font-semibold"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            Por favor, selecione um tamanho antes de adicionar à sacola.
          </p>
        )}
      </div>

      <div className="mb-6 bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] rounded-sm p-3.5">
        <span className="block text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-on-surface-muted)] mb-2.5">
          Ateliê de Medidas · Grade Real
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenFitFinder}
            className="min-h-[40px] px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-hairline)] hover:border-[var(--color-primary)] text-[var(--color-primary)] text-xs font-semibold tracking-[0.04em] uppercase rounded-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] motion-reduce:transition-none"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Consultor de Caimento
          </button>
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="min-h-[40px] px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-hairline)] hover:border-[var(--color-primary)] text-[var(--color-on-surface)] hover:text-[var(--color-primary)] text-xs font-semibold tracking-[0.04em] uppercase rounded-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] motion-reduce:transition-none"
          >
            <Ruler className="w-3.5 h-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
            Tabela em cm
          </button>
        </div>
      </div>
    </>
  )
}
