'use client'

import { Sparkles, Check } from 'lucide-react'
import {
  ProductFitMeta,
  STRETCH_OPTIONS,
  FIT_STYLE_OPTIONS,
  COMFORT_HIGHLIGHT_PRESETS,
} from '@/lib/fit-meta'

interface ProductFitMetaSectionProps {
  fitMeta: ProductFitMeta
  onChange: React.Dispatch<React.SetStateAction<ProductFitMeta>>
}

export default function ProductFitMetaSection({
  fitMeta,
  onChange,
}: ProductFitMetaSectionProps) {
  const toggleHighlight = (tag: string) => {
    onChange(prev => {
      const current = prev.highlights || []
      const next = current.includes(tag)
        ? current.filter(t => t !== tag)
        : [...current, tag]
      return { ...prev, highlights: next }
    })
  }

  return (
    <div className="bg-[var(--color-surface-subtle)] p-4 sm:p-5 rounded-sm border border-[var(--color-hairline)] space-y-4">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface)] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
          Detalhes de Caimento na Loja (Opcional)
        </h3>
        <p className="text-xs text-[var(--color-on-surface-muted)] mt-1">
          Só aparece na loja o que você selecionar abaixo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="product-fit-stretch"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)] mb-1.5"
          >
            Elasticidade do Tecido
          </label>
          <select
            id="product-fit-stretch"
            value={fitMeta.stretch || ''}
            onChange={e =>
              onChange(prev => ({
                ...prev,
                stretch: e.target.value as ProductFitMeta['stretch'],
              }))
            }
            className="w-full min-h-[44px] text-base sm:text-sm border border-[var(--color-hairline)] bg-[var(--color-surface)] text-[var(--color-on-surface)] px-3 py-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            {STRETCH_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="product-fit-style"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)] mb-1.5"
          >
            Comportamento da Modelagem
          </label>
          <select
            id="product-fit-style"
            value={fitMeta.fitStyle || ''}
            onChange={e =>
              onChange(prev => ({
                ...prev,
                fitStyle: e.target.value as ProductFitMeta['fitStyle'],
              }))
            }
            className="w-full min-h-[44px] text-base sm:text-sm border border-[var(--color-hairline)] bg-[var(--color-surface)] text-[var(--color-on-surface)] px-3 py-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            {FIT_STYLE_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)] mb-2">
          Selos de Conforto desta Peça
        </span>
        <div className="flex flex-wrap gap-2">
          {COMFORT_HIGHLIGHT_PRESETS.map(tag => {
            const isSelected = (fitMeta.highlights || []).includes(tag)
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleHighlight(tag)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-full border transition-colors flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] ${
                  isSelected
                    ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] border-[var(--color-primary)]'
                    : 'bg-[var(--color-surface)] text-[var(--color-on-surface)] border-[var(--color-hairline)] hover:border-[var(--color-primary)]'
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                {tag}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
