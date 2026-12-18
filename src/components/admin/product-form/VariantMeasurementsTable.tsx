'use client'

import type { VariantFormState } from '@/lib/products/product-form-helpers'

interface VariantMeasurementsTableProps {
  colorLocalId: string
  variants: VariantFormState[]
  onVariantChange: (
    colorLocalId: string,
    size: string,
    field: keyof VariantFormState,
    value: string | number | null,
  ) => void
}

const cellInputClass =
  'border border-[var(--color-hairline)] bg-[var(--color-surface)] text-[var(--color-on-surface)] px-2 py-1.5 w-20 rounded-sm text-xs font-mono tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-focus-ring)]'

export default function VariantMeasurementsTable({
  colorLocalId,
  variants,
  onVariantChange,
}: VariantMeasurementsTableProps) {
  if (variants.length === 0) return null

  const numChange = (size: string, field: keyof VariantFormState, raw: string) => {
    onVariantChange(colorLocalId, size, field, raw ? parseFloat(raw) : null)
  }

  return (
    <div className="pt-3 border-t border-[var(--color-hairline)]">
      <details>
        <summary className="text-xs font-semibold text-[var(--color-on-surface-muted)] uppercase tracking-wider cursor-pointer hover:text-[var(--color-primary)] py-1">
          Medidas em cm e SKU individual ({variants.length} tamanho{variants.length === 1 ? '' : 's'})
        </summary>
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-xs text-left bg-[var(--color-surface)] border border-[var(--color-hairline)] rounded-sm">
            <thead className="bg-[var(--color-surface-subtle)] border-b border-[var(--color-hairline)] uppercase font-semibold text-[var(--color-on-surface-muted)] tracking-wider">
              <tr>
                <th className="px-3 py-2">Tamanho</th>
                <th className="px-3 py-2">SKU Único</th>
                <th className="px-3 py-2">Busto (cm)</th>
                <th className="px-3 py-2">Cintura (cm)</th>
                <th className="px-3 py-2">Quadril (cm)</th>
                <th className="px-3 py-2">Compr. (cm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-hairline)]">
              {variants.map(variant => (
                <tr key={variant.size}>
                  <td className="px-3 py-2 font-semibold text-[var(--color-on-surface)] bg-[var(--color-surface-subtle)]/50">
                    {variant.size}
                  </td>
                  <td className="px-3 py-2">
                    <input
                      aria-label={`SKU tamanho ${variant.size}`}
                      value={variant.sku}
                      onChange={e => onVariantChange(colorLocalId, variant.size, 'sku', e.target.value)}
                      className="border border-[var(--color-hairline)] px-2 py-1.5 w-full min-w-[140px] max-w-[180px] font-mono text-xs rounded-sm uppercase bg-[var(--color-surface-subtle)] text-[var(--color-on-surface)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-focus-ring)]"
                      required
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      aria-label={`Busto em cm tamanho ${variant.size}`}
                      placeholder="112"
                      value={variant.bustCm ?? ''}
                      onChange={e => numChange(variant.size, 'bustCm', e.target.value)}
                      className={cellInputClass}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      aria-label={`Cintura em cm tamanho ${variant.size}`}
                      placeholder="94"
                      value={variant.waistCm ?? ''}
                      onChange={e => numChange(variant.size, 'waistCm', e.target.value)}
                      className={cellInputClass}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      aria-label={`Quadril em cm tamanho ${variant.size}`}
                      placeholder="122"
                      value={variant.hipCm ?? ''}
                      onChange={e => numChange(variant.size, 'hipCm', e.target.value)}
                      className={cellInputClass}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      aria-label={`Comprimento em cm tamanho ${variant.size}`}
                      placeholder="108"
                      value={variant.lengthCm ?? ''}
                      onChange={e => numChange(variant.size, 'lengthCm', e.target.value)}
                      className={cellInputClass}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}
