'use client'

import { Check } from 'lucide-react'
import { ProductFitMeta } from '@/lib/fit-meta'
import type { ProductCategory, ProductFormState } from '@/lib/products/product-form-helpers'
import ProductAvailabilitySection from './ProductAvailabilitySection'

interface ProductBasicTabProps {
  categories: ProductCategory[]
  formData: ProductFormState
  setFormData: React.Dispatch<React.SetStateAction<ProductFormState>>
  fitMeta: ProductFitMeta
  setFitMeta: React.Dispatch<React.SetStateAction<ProductFitMeta>>
  onNameChange: (name: string) => void
}

const inputClass =
  'w-full min-h-[48px] text-base sm:text-sm bg-[var(--color-surface)] text-[var(--color-on-surface)] border border-[var(--color-hairline)] px-3 py-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'
const labelClass =
  'block text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)] mb-1.5'

export default function ProductBasicTab({
  categories,
  formData,
  setFormData,
  fitMeta,
  setFitMeta,
  onNameChange,
}: ProductBasicTabProps) {
  return (
    <div className="space-y-6">
      <section className="bg-[var(--color-surface)] p-5 sm:p-6 border border-[var(--color-hairline)] rounded-md space-y-5">
        <h2 className="text-xl font-serif font-semibold text-[var(--color-on-surface)] border-b border-[var(--color-hairline)] pb-3">
          Identificação &amp; Preço
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="product-name" className={labelClass}>Nome da Peça *</label>
            <input
              id="product-name"
              required
              value={formData.name}
              onChange={e => onNameChange(e.target.value)}
              placeholder="Ex: Vestido Midi Alfaiataria Esmeralda"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="product-slug" className={labelClass}>Slug / Link da Página *</label>
            <input
              id="product-slug"
              required
              value={formData.slug}
              onChange={e => setFormData(prev => ({ ...prev, slug: e.target.value }))}
              placeholder="vestido-midi-alfaiataria-esmeralda"
              className={`${inputClass} bg-[var(--color-surface-subtle)] font-mono text-sm`}
            />
          </div>
        </div>

        <div>
          <span className={labelClass}>Categoria *</span>
          <div className="flex flex-wrap gap-2">
            {categories.map(c => {
              const isSelected = formData.categoryId === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setFormData(prev => ({ ...prev, categoryId: c.id }))}
                  className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium rounded-full border transition-colors flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] ${
                    isSelected
                      ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] border-[var(--color-primary)]'
                      : 'bg-[var(--color-surface)] text-[var(--color-on-surface)] border-[var(--color-hairline)] hover:border-[var(--color-primary)]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  {c.name}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="product-price" className={labelClass}>Preço de Venda (R$) *</label>
            <input
              id="product-price"
              type="number"
              step="0.01"
              min="0"
              required
              value={Number.isNaN(formData.price) ? '' : formData.price}
              onChange={e =>
                setFormData(prev => ({
                  ...prev,
                  price: e.target.value === '' ? 0 : parseFloat(e.target.value),
                }))
              }
              className={`${inputClass} font-mono font-semibold tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="product-original-price" className={labelClass}>
              Preço Antigo / &ldquo;De&rdquo; (Opcional)
            </label>
            <input
              id="product-original-price"
              type="number"
              step="0.01"
              min="0"
              value={formData.originalPrice ?? ''}
              placeholder="Ex: 349.90"
              onChange={e =>
                setFormData(prev => ({
                  ...prev,
                  originalPrice: e.target.value ? parseFloat(e.target.value) : null,
                }))
              }
              className={`${inputClass} font-mono tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="product-description" className={labelClass}>Descrição da Peça *</label>
          <textarea
            id="product-description"
            required
            rows={4}
            placeholder="Descreva o caimento, ocasiões de uso e detalhes de modelagem..."
            value={formData.description}
            onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="w-full text-base sm:text-sm bg-[var(--color-surface)] text-[var(--color-on-surface)] border border-[var(--color-hairline)] p-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          />
        </div>
      </section>

      <ProductAvailabilitySection
        formData={formData}
        setFormData={setFormData}
        fitMeta={fitMeta}
        setFitMeta={setFitMeta}
      />
    </div>
  )
}
