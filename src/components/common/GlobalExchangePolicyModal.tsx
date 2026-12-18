'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  RefreshCcw,
  Clock,
  AlertTriangle,
  Repeat,
  Ban,
  Info,
  MessageCircle,
} from 'lucide-react'
import { useUIStore } from '@/lib/store/ui'
import { EXCHANGE_POLICY_RULES, EXCHANGE_POLICY_NOTICE } from '@/lib/exchange-policy'

const RULE_ICONS = {
  deadline: Clock,
  exceptions: AlertTriangle,
  'no-double-exchange': Repeat,
  'no-refund': Ban,
} as const

export default function GlobalExchangePolicyModal() {
  const { isExchangePolicyOpen, closeExchangePolicy } = useUIStore()

  useEffect(() => {
    if (isExchangePolicyOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isExchangePolicyOpen])

  return (
    <AnimatePresence>
      {isExchangePolicyOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exchange-policy-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeExchangePolicy}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="relative bg-[var(--color-brand-canvas)] w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl border border-[var(--color-brand-muted)]/20 z-10"
          >
            {/* Header */}
            <div className="sticky top-0 bg-[var(--color-brand-canvas)] border-b border-[var(--color-brand-muted)]/15 px-5 sm:px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2.5">
                <RefreshCcw className="w-5 h-5 text-[var(--color-brand-green-deep)] shrink-0" />
                <div>
                  <h2
                    id="exchange-policy-modal-title"
                    className="text-lg sm:text-xl font-serif text-[var(--color-brand-dark)] leading-tight"
                  >
                    Política de Trocas
                  </h2>
                  <p className="text-[11px] text-[var(--color-brand-muted)]">
                    Regras oficiais Use Azevedo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeExchangePolicy}
                className="p-1.5 rounded-full hover:bg-black/5 text-[var(--color-brand-muted)] hover:text-[var(--color-brand-dark)] transition-colors cursor-pointer"
                aria-label="Fechar Política de Trocas"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="space-y-3">
                {EXCHANGE_POLICY_RULES.map((rule) => {
                  const Icon = RULE_ICONS[rule.id]
                  return (
                    <div
                      key={rule.id}
                      className="flex items-start gap-3.5 bg-white p-4 rounded-sm border border-[var(--color-brand-muted)]/15 shadow-2xs"
                    >
                      <div className="w-8 h-8 rounded-full bg-[var(--color-brand-ivory)] text-[var(--color-brand-green-deep)] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-brand-dark)]">
                          {rule.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--color-brand-muted)] leading-relaxed">
                          {rule.text}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Aviso */}
              <div className="flex items-start gap-2.5 bg-[var(--color-brand-ivory)] border border-[var(--color-brand-gold)]/30 p-3.5 rounded-sm">
                <Info className="w-4 h-4 text-[var(--color-brand-gold)] shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-[var(--color-brand-dark)] leading-relaxed">
                  {EXCHANGE_POLICY_NOTICE}
                </p>
              </div>

              {/* Footer CTA */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <a
                  href="https://wa.me/5521978594358?text=Ol%C3%A1%2C%20gostaria%20de%20tirar%20uma%20d%C3%BAvida%20sobre%20a%20pol%C3%ADtica%20de%20trocas."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs font-semibold text-[var(--color-brand-green-deep)] hover:underline"
                >
                  <MessageCircle className="w-4 h-4" />
                  Dúvidas? Fale conosco no WhatsApp
                </a>
                <button
                  type="button"
                  onClick={closeExchangePolicy}
                  className="w-full sm:w-auto bg-[var(--color-brand-green-deep)] text-[var(--color-brand-ivory)] px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Entendi
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
