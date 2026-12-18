'use client'

import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const FAQ_ITEMS = [
  {
    question: 'Como funciona a modalidade Sob Encomenda?',
    answer:
      'Peças sob encomenda são confeccionadas especialmente para o seu pedido. O prazo de produção (em dias úteis) já é somado à estimativa de entrega no checkout, garantindo uma peça nova, impecável e na sua medida.',
  },
  {
    question: 'Como funciona a entrega via Motoboy no Rio de Janeiro?',
    answer:
      'Disponível para toda a capital do RJ. Após a aprovação do pedido (ou conclusão da confecção), combinamos a janela de entrega diretamente com você pelo WhatsApp para sua total comodidade.',
  },
  {
    question: 'Como funciona a Política de Trocas?',
    answer:
      'O prazo para solicitar a troca é de 5 dias após o recebimento, com etiqueta original afixada e sem sinais de uso. Não realizamos trocas de peças brancas, tule, renda, couro, body, peças com brilhos, tricô/modal, off, vermelho, cores claras e peças promocionais. Não realizamos troca da troca nem devolução de dinheiro.',
  },
] as const

export default function ProductFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const baseId = useId()

  return (
    <div>
      <div className="mb-4">
        <span className="block text-xs font-medium uppercase tracking-[0.08em] text-[var(--color-on-surface-muted)] mb-1.5">
          Atendimento &amp; Envios
        </span>
        <h2 className="font-serif text-2xl font-semibold leading-[1.24] tracking-[-0.01em] text-[var(--color-on-surface)]">
          Dúvidas Frequentes
        </h2>
      </div>

      <div>
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx
          const buttonId = `${baseId}-faq-btn-${idx}`
          const panelId = `${baseId}-faq-panel-${idx}`

          return (
            <div
              key={item.question}
              className="border-t border-[var(--color-hairline)] last:border-b bg-[var(--color-surface)]"
            >
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full min-h-[48px] flex items-center justify-between gap-4 py-4 text-left text-base font-medium text-[var(--color-on-surface)] hover:text-[var(--color-primary)] transition-colors cursor-pointer rounded-sm scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] motion-reduce:transition-none"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={cn(
                    'w-4 h-4 text-[var(--color-on-surface-muted)] shrink-0 transition-transform duration-200 motion-reduce:transition-none',
                    isOpen && 'rotate-180 text-[var(--color-primary)]'
                  )}
                  aria-hidden="true"
                />
              </button>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                aria-hidden={!isOpen}
                className={cn(
                  'grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none',
                  isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                )}
              >
                <div className="overflow-hidden">
                  <p className="pb-4 text-sm text-[var(--color-on-surface-muted)] leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
