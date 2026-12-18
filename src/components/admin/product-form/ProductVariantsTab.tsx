'use client'

import { Layers, AlertCircle } from 'lucide-react'
import {
  ALL_AVAILABLE_SIZES,
  NUMERIC_PLUS_SIZES,
  G_PLUS_SIZES,
  type ColorBlock,
  type VariantFormState,
} from '@/lib/products/product-form-helpers'
import VariantMeasurementsTable from './VariantMeasurementsTable'

interface ProductVariantsTabProps {
  colors: ColorBlock[]
  variants: VariantFormState[]
  onToggleSize: (colorBlock: ColorBlock, size: string) => void
  onSelectSizeGroup: (colorBlock: ColorBlock, sizeList: string[]) => void
  onSetBatchStock: (localId: string, stock: number) => void
  onVariantChange: (
    colorLocalId: string,
    size: string,
    field: keyof VariantFormState,
    value: string | number | null,
  ) => void
}

export default function ProductVariantsTab({
  colors,
  variants,
  onToggleSize,
  onSelectSizeGroup,
  onSetBatchStock,
  onVariantChange,
}: ProductVariantsTabProps) {
  return (
    <section className="bg-[var(--color-surface)] p-5 sm:p-6 border border-[var(--color-hairline)] rounded-md space-y-6">
      <div className="border-b border-[var(--color-hairline)] pb-4">
        <h2 className="text-xl font-serif font-semibold text-[var(--color-on-surface)]">
          Grade de Tamanhos &amp; Estoque
        </h2>
        <p className="text-xs text-[var(--color-on-surface-muted)] mt-1">
          Selecione os tamanhos disponíveis para cada cor (incluindo Tamanho Único) e ajuste as quantidades.
        </p>
      </div>

      <div className="space-y-6">
        {colors.map(colorBlock => {
          const variantsForBlock = variants.filter(v => v.colorLocalId === colorBlock.localId)
          const activeSizes = variantsForBlock.map(v => v.size)

          return (
            <div
              key={colorBlock.localId}
              className="border border-[var(--color-hairline)] rounded-md p-4 sm:p-5 bg-[var(--color-surface-subtle)] space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-4 h-4 rounded-full border border-[var(--color-on-surface)]/25 shrink-0"
                    style={{ backgroundColor: colorBlock.hex }}
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-[var(--color-on-surface)] flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
                    {colorBlock.name || 'Cor sem nome'}
                    <span className="font-mono text-xs font-normal text-[var(--color-on-surface-muted)] tabular-nums">
                      ({activeSizes.length} selecionado{activeSizes.length === 1 ? '' : 's'})
                    </span>
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectSizeGroup(colorBlock, NUMERIC_PLUS_SIZES)}
                    className="min-h-[32px] text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[var(--color-surface)] border border-[var(--color-hairline)] text-[var(--color-on-surface)] hover:border-[var(--color-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                  >
                    + Grade 44 ao 56
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSizeGroup(colorBlock, G_PLUS_SIZES)}
                    className="min-h-[32px] text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[var(--color-surface)] border border-[var(--color-hairline)] text-[var(--color-on-surface)] hover:border-[var(--color-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                  >
                    + Grade G1 ao G3
                  </button>
                  {activeSizes.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => onSetBatchStock(colorBlock.localId, 3)}
                        className="min-h-[32px] text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[var(--color-accent-subtle)] border border-[var(--color-accent)] text-[var(--color-on-surface)] hover:opacity-90 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                      >
                        Estoque = 3
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetBatchStock(colorBlock.localId, 5)}
                        className="min-h-[32px] text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[var(--color-accent-subtle)] border border-[var(--color-accent)] text-[var(--color-on-surface)] hover:opacity-90 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                      >
                        Estoque = 5
                      </button>
                    </>
                  )}
                </div>
              </div>

              {activeSizes.length === 0 && (
                <div className="p-3 bg-[var(--color-accent-subtle)] border border-[var(--color-accent)] rounded-sm text-xs text-[var(--color-on-surface)] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[var(--color-on-surface)]" aria-hidden="true" />
                  Clique nos tamanhos abaixo para ativar esta cor na vitrine.
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                {ALL_AVAILABLE_SIZES.map(size => {
                  const variant = variantsForBlock.find(v => v.size === size)
                  const isActive = Boolean(variant)

                  return (
                    <div
                      key={size}
                      className={`flex items-center border rounded-sm transition-colors ${
                        isActive
                          ? 'border-[var(--color-primary)] bg-[var(--color-surface)]'
                          : 'border-[var(--color-hairline)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onToggleSize(colorBlock, size)}
                        className={`min-h-[40px] px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] ${
                          isActive
                            ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                            : 'text-[var(--color-on-surface)]'
                        }`}
                      >
                        {size}
                      </button>
                      {isActive && variant && (
                        <div className="flex items-center pl-2 pr-2 py-1 bg-[var(--color-surface)]">
                          <span className="text-[11px] text-[var(--color-on-surface-muted)] mr-1 uppercase font-semibold">
                            Qtd:
                          </span>
                          <input
                            type="number"
                            min="0"
                            required
                            aria-label={`Estoque para ${colorBlock.name} tamanho ${size}`}
                            value={Number.isNaN(variant.stockQuantity) ? 0 : variant.stockQuantity}
                            onChange={e =>
                              onVariantChange(
                                colorBlock.localId,
                                size,
                                'stockQuantity',
                                e.target.value === '' ? 0 : parseInt(e.target.value, 10),
                              )
                            }
                            className="w-12 text-xs sm:text-sm p-0.5 text-center font-mono font-semibold tabular-nums text-[var(--color-on-surface)] border-b border-[var(--color-hairline)] focus-visible:outline-none focus-visible:border-[var(--color-primary)]"
                          />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <VariantMeasurementsTable
                colorLocalId={colorBlock.localId}
                variants={variantsForBlock}
                onVariantChange={onVariantChange}
              />
            </div>
          )
        })}
      </div>
    </section>
  )
}
