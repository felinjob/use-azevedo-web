'use client'

import { AvailabilityType } from '@prisma/client'
import { ProductFitMeta } from '@/lib/fit-meta'
import type { ProductFormState } from '@/lib/products/product-form-helpers'
import ProductFitMetaSection from './ProductFitMetaSection'

interface ProductAvailabilitySectionProps {
  formData: ProductFormState
  setFormData: React.Dispatch<React.SetStateAction<ProductFormState>>
  fitMeta: ProductFitMeta
  setFitMeta: React.Dispatch<React.SetStateAction<ProductFitMeta>>
}

const inputClass =
  'w-full min-h-[48px] text-base sm:text-sm bg-[var(--color-surface)] text-[var(--color-on-surface)] border border-[var(--color-hairline)] px-3 py-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'
const labelClass =
  'block text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)] mb-1.5'

export default function ProductAvailabilitySection({
  formData,
  setFormData,
  fitMeta,
  setFitMeta,
}: ProductAvailabilitySectionProps) {
  return (
    <section className="bg-[var(--color-surface)] p-5 sm:p-6 border border-[var(--color-hairline)] rounded-md space-y-5">
      <h2 className="text-xl font-serif font-semibold text-[var(--color-on-surface)] border-b border-[var(--color-hairline)] pb-3">
        Disponibilidade &amp; Composição
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="product-availability" className={labelClass}>
            Modalidade de Venda
          </label>
          <select
            id="product-availability"
            value={formData.availability}
            onChange={e =>
              setFormData(prev => ({ ...prev, availability: e.target.value as AvailabilityType }))
            }
            className={inputClass}
          >
            <option value="READY_TO_SHIP">Pronta Entrega (Envio em até 24h úteis)</option>
            <option value="MADE_TO_ORDER">Sob Encomenda (Produção sob demanda)</option>
          </select>
        </div>

        {formData.availability === 'MADE_TO_ORDER' && (
          <div>
            <label htmlFor="product-production-days" className={labelClass}>
              Prazo de Confecção (Dias Úteis)
            </label>
            <input
              id="product-production-days"
              type="number"
              min="1"
              required
              value={Number.isNaN(formData.productionTimeDays) ? '' : formData.productionTimeDays}
              onChange={e =>
                setFormData(prev => ({
                  ...prev,
                  productionTimeDays: e.target.value === '' ? 7 : parseInt(e.target.value, 10),
                }))
              }
              className={`${inputClass} font-mono tabular-nums`}
            />
          </div>
        )}
      </div>

      <div>
        <label htmlFor="product-fabric" className={labelClass}>
          Tecido &amp; Toque Sensorial (Opcional)
        </label>
        <input
          id="product-fabric"
          placeholder="Ex: Viscolinho pré-lavado ou Alfaiataria encorpada"
          value={formData.fabricDetails}
          onChange={e => setFormData(prev => ({ ...prev, fabricDetails: e.target.value }))}
          className={inputClass}
        />
        <p className="text-xs text-[var(--color-on-surface-muted)] mt-1">
          Se ficar em branco, o quadro de composição fica oculto na loja.
        </p>
      </div>

      <ProductFitMetaSection fitMeta={fitMeta} onChange={setFitMeta} />

      <div className="flex flex-wrap gap-6 pt-1">
        <label className="flex items-center gap-2.5 text-sm font-medium text-[var(--color-on-surface)] cursor-pointer min-h-[44px]">
          <input
            type="checkbox"
            checked={formData.featured}
            onChange={e => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
            className="accent-[var(--color-primary)] w-4 h-4"
          />
          Exibir em &ldquo;Destaques da Coleção&rdquo; na Home
        </label>
        <label className="flex items-center gap-2.5 text-sm font-medium text-[var(--color-on-surface)] cursor-pointer min-h-[44px]">
          <input
            type="checkbox"
            checked={formData.active}
            onChange={e => setFormData(prev => ({ ...prev, active: e.target.checked }))}
            className="accent-[var(--color-primary)] w-4 h-4"
          />
          Peça Ativa (Visível na Loja)
        </label>
      </div>
    </section>
  )
}
