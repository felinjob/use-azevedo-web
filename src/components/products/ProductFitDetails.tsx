'use client'

import { ArrowLeftRight, Check, Sparkles, Truck } from 'lucide-react'
import ProductFAQ from './ProductFAQ'
import { ProductFitMeta } from '@/lib/fit-meta'

interface ProductFitDetailsProps {
  description?: string | null
  fabricText: string
  fitMeta: ProductFitMeta
  hasAnyFitMeta: boolean
  onOpenExchangePolicy: () => void
}

const STRETCH_COPY = {
  none: { label: 'Sem Elastano (Tecido Plano Estruturado)', width: '25%' },
  moderate: { label: 'Elasticidade Leve / Confortável', width: '60%' },
  high: { label: 'Alta Elasticidade (Com Elastano)', width: '100%' },
} as const

const FIT_STYLE_COPY = {
  structured: 'Mais Ajustada ao Corpo',
  tailored: 'Acinturada com Quadril Soltinho',
  fluid: 'Fluida / Soltinha (Não marca)',
} as const

export default function ProductFitDetails({
  description,
  fabricText,
  fitMeta,
  hasAnyFitMeta,
  onOpenExchangePolicy,
}: ProductFitDetailsProps) {
  const hasDescription = Boolean(description?.trim())
  const hasAtelierPanel = Boolean(fabricText || hasAnyFitMeta)
  const hasEditorialLeft = hasDescription || hasAtelierPanel
  const stretchInfo = fitMeta.stretch ? STRETCH_COPY[fitMeta.stretch] : null

  return (
    <section
      aria-label="Detalhes de caimento e dúvidas"
      className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
    >
      {hasEditorialLeft && (
        <div className="lg:col-span-7 space-y-8">
          {hasDescription && (
            <div>
              <span className="block text-xs font-medium uppercase tracking-[0.08em] text-[var(--color-on-surface-muted)] mb-2">
                Notas do Ateliê
              </span>
              <h2 className="font-serif text-2xl font-semibold leading-[1.24] tracking-[-0.01em] text-[var(--color-on-surface)] mb-4">
                Sobre a Peça
              </h2>
              <p className="text-base text-[var(--color-on-surface)] leading-[1.65] whitespace-pre-line max-w-prose">
                {description}
              </p>
            </div>
          )}

          {hasAtelierPanel && (
            <div className="bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] p-6 rounded-sm space-y-6">
              <div>
                <span className="block text-xs font-medium uppercase tracking-[0.08em] text-[var(--color-on-surface-muted)] mb-1.5">
                  Modelagem &amp; Tecido
                </span>
                <h2 className="font-serif text-xl font-semibold leading-[1.28] text-[var(--color-on-surface)]">
                  Ficha de Caimento
                </h2>
              </div>

              {fabricText && (
                <div className="pt-5 border-t border-[var(--color-hairline)]">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-primary)] mb-2">
                    Composição &amp; Toque Sensorial
                  </h3>
                  <p className="text-sm text-[var(--color-on-surface)] leading-relaxed">
                    {fabricText}
                  </p>
                </div>
              )}

              {hasAnyFitMeta && (
                <div className="pt-5 border-t border-[var(--color-hairline)] space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-on-surface)] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                    Comportamento no Corpo
                  </h3>

                  {stretchInfo && (
                    <div>
                      <div className="flex justify-between text-xs mb-1.5 gap-2">
                        <span className="font-medium text-[var(--color-on-surface-muted)]">Elasticidade</span>
                        <span className="font-semibold text-[var(--color-primary)] text-right">{stretchInfo.label}</span>
                      </div>
                      <div className="w-full h-1.5 bg-[var(--color-hairline)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--color-primary)] rounded-full transition-all motion-reduce:transition-none"
                          style={{ width: stretchInfo.width }}
                        />
                      </div>
                    </div>
                  )}

                  {fitMeta.fitStyle && (
                    <div className="flex justify-between items-center text-xs pt-3 border-t border-[var(--color-hairline)] gap-2">
                      <span className="font-medium text-[var(--color-on-surface-muted)]">Modelagem</span>
                      <span className="font-semibold text-[var(--color-on-surface)] text-right">
                        {FIT_STYLE_COPY[fitMeta.fitStyle]}
                      </span>
                    </div>
                  )}

                  {fitMeta.highlights && fitMeta.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--color-hairline)]">
                      {fitMeta.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 bg-[var(--color-surface)] border border-[var(--color-hairline)] text-[var(--color-on-surface)] px-3 py-1 rounded-full text-xs font-medium"
                        >
                          <Check className="w-3 h-3 text-[var(--color-primary)]" aria-hidden="true" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className={hasEditorialLeft ? 'lg:col-span-5 space-y-8' : 'lg:col-span-12 space-y-8'}>
        <ProductFAQ />

        <div className="bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] rounded-sm p-5 space-y-4">
          <div className="flex items-start gap-3">
            <Truck className="w-4 h-4 text-[var(--color-primary)] shrink-0 mt-1" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                Entrega para todo o Brasil &amp; Motoboy RJ
              </p>
              <p className="text-xs text-[var(--color-on-surface-muted)] leading-relaxed mt-0.5">
                Frete PAC grátis acima de R$ 199 no PIX ou R$ 299 no Cartão. Motoboy expresso disponível na capital do RJ.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-4 border-t border-[var(--color-hairline)]">
            <ArrowLeftRight className="w-4 h-4 text-[var(--color-primary)] shrink-0 mt-1" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[var(--color-on-surface)]">Política de Trocas</p>
              <p className="text-xs text-[var(--color-on-surface-muted)] leading-relaxed mt-0.5">
                Prazo de 5 dias após o recebimento com etiqueta original e sem sinais de uso.{' '}
                <button
                  type="button"
                  onClick={onOpenExchangePolicy}
                  className="underline underline-offset-2 font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] cursor-pointer rounded-sm scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                >
                  Confira as regras antes de comprar
                </button>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
