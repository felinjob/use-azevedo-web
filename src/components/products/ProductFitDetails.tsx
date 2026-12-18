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

export default function ProductFitDetails({
  description,
  fabricText,
  fitMeta,
  hasAnyFitMeta,
  onOpenExchangePolicy,
}: ProductFitDetailsProps) {
  return (
    <>
      {description?.trim() && (
        <div className="prose prose-sm text-[var(--color-on-surface)]/85 max-w-none mb-8 leading-relaxed">
          <p className="whitespace-pre-line">{description}</p>
        </div>
      )}

      {fabricText && (
        <div className="bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] p-5 rounded-sm mb-6">
          <h2 className="text-xs font-bold text-[var(--color-primary)] uppercase tracking-wider mb-2">
            Composição &amp; Toque Sensorial
          </h2>
          <p className="text-sm text-[var(--color-on-surface-muted)] leading-relaxed">
            {fabricText}
          </p>
        </div>
      )}

      {hasAnyFitMeta && (
        <div className="bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] p-5 rounded-sm mb-8 space-y-4">
          <h2 className="text-xs font-bold text-[var(--color-on-surface)] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            Comportamento no Corpo
          </h2>

          {fitMeta.stretch && (
            <div>
              <div className="flex justify-between text-xs mb-1 gap-2">
                <span className="font-semibold text-[var(--color-on-surface-muted)]">
                  Elasticidade:
                </span>
                <span className="font-bold text-[var(--color-primary)] text-right">
                  {fitMeta.stretch === 'none'
                    ? 'Sem Elastano (Tecido Plano Estruturado)'
                    : fitMeta.stretch === 'moderate'
                      ? 'Elasticidade Leve / Confortável'
                      : 'Alta Elasticidade (Com Elastano)'}
                </span>
              </div>
              <div className="w-full h-1.5 bg-[var(--color-hairline)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--color-primary)] rounded-full transition-all motion-reduce:transition-none"
                  style={{
                    width:
                      fitMeta.stretch === 'none'
                        ? '25%'
                        : fitMeta.stretch === 'moderate'
                          ? '60%'
                          : '100%',
                  }}
                />
              </div>
            </div>
          )}

          {fitMeta.fitStyle && (
            <div className="flex justify-between items-center text-xs pt-2 border-t border-[var(--color-hairline)] gap-2">
              <span className="font-semibold text-[var(--color-on-surface-muted)]">
                Modelagem:
              </span>
              <span className="font-bold text-[var(--color-on-surface)] text-right">
                {fitMeta.fitStyle === 'structured'
                  ? 'Mais Ajustada ao Corpo'
                  : fitMeta.fitStyle === 'tailored'
                    ? 'Acinturada com Quadril Soltinho'
                    : 'Fluida / Soltinha (Não marca)'}
              </span>
            </div>
          )}

          {fitMeta.highlights && fitMeta.highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--color-hairline)]">
              {fitMeta.highlights.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 bg-[var(--color-surface)] border border-[var(--color-hairline)] text-[var(--color-on-surface)] px-2.5 py-1 rounded-full text-xs font-medium"
                >
                  <Check className="w-3 h-3 text-[var(--color-primary)]" aria-hidden="true" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <ProductFAQ />

      <div className="space-y-4 border-t border-[var(--color-hairline)] pt-6">
        <div className="flex items-start gap-3">
          <Truck className="w-5 h-5 text-[var(--color-primary)] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-[var(--color-on-surface)]">
              Entrega para todo o Brasil &amp; Motoboy RJ
            </p>
            <p className="text-xs text-[var(--color-on-surface-muted)]">
              Frete PAC grátis acima de R$ 199 no PIX ou R$ 299 no Cartão. Motoboy expresso
              disponível na capital do RJ.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ArrowLeftRight
            className="w-5 h-5 text-[var(--color-primary)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold text-[var(--color-on-surface)]">Política de Trocas</p>
            <p className="text-xs text-[var(--color-on-surface-muted)]">
              Prazo de 5 dias após o recebimento com etiqueta original e sem sinais de uso.{' '}
              <button
                type="button"
                onClick={onOpenExchangePolicy}
                className="underline font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] cursor-pointer rounded-sm scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                Confira as regras antes de comprar
              </button>
              .
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
