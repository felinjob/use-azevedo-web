import Topbar from '@/components/layout/Topbar'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import {
  ArrowLeft,
  RefreshCcw,
  Clock,
  AlertTriangle,
  Repeat,
  Ban,
  Info,
  MessageCircle,
} from 'lucide-react'
import { EXCHANGE_POLICY_RULES, EXCHANGE_POLICY_NOTICE } from '@/lib/exchange-policy'

export const metadata = {
  title: 'Política de Trocas | Use Azevedo',
  description: 'Confira as regras oficiais de troca da Use Azevedo antes de finalizar sua compra.',
}

const RULE_ICONS = {
  deadline: Clock,
  exceptions: AlertTriangle,
  'no-double-exchange': Repeat,
  'no-refund': Ban,
} as const

export default function PoliticaTrocasPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-brand-canvas)] font-sans">
      <Topbar />
      <Header />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-brand-muted)] hover:text-[var(--color-brand-green-deep)] transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Voltar para a Loja
          </Link>
        </div>

        <div className="bg-white p-6 sm:p-10 md:p-12 rounded-md border border-[var(--color-brand-muted)]/15 shadow-xs">
          <div className="flex items-center gap-3.5 mb-6 pb-5 border-b border-[var(--color-brand-muted)]/15">
            <div className="w-11 h-11 rounded-full bg-[var(--color-brand-ivory)] text-[var(--color-brand-green-deep)] flex items-center justify-center shrink-0">
              <RefreshCcw className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif text-[var(--color-brand-dark)] font-medium leading-tight">
                Política de Trocas
              </h1>
              <p className="text-xs text-[var(--color-brand-muted)] mt-0.5">
                Use Azevedo Moda Plus Size — Regras Oficiais
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {EXCHANGE_POLICY_RULES.map((rule) => {
              const Icon = RULE_ICONS[rule.id]
              return (
                <section
                  key={rule.id}
                  className="flex items-start gap-4 bg-[var(--color-brand-canvas)] p-4 sm:p-5 rounded-sm border border-[var(--color-brand-muted)]/15"
                >
                  <div className="w-9 h-9 rounded-full bg-white border border-[var(--color-brand-muted)]/15 text-[var(--color-brand-green-deep)] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--color-brand-dark)]">
                      {rule.title}
                    </h2>
                    <p className="text-sm text-[var(--color-brand-muted)] leading-relaxed">
                      {rule.text}
                    </p>
                  </div>
                </section>
              )
            })}
          </div>

          <div className="mt-6 flex items-start gap-3 bg-[var(--color-brand-ivory)] border border-[var(--color-brand-gold)]/35 p-4 rounded-sm">
            <Info className="w-5 h-5 text-[var(--color-brand-gold)] shrink-0 mt-0.5" />
            <p className="text-sm font-medium text-[var(--color-brand-dark)] leading-relaxed">
              {EXCHANGE_POLICY_NOTICE}
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[var(--color-brand-muted)]/15 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="text-xs font-semibold text-[var(--color-brand-dark)]">
                Precisa solicitar uma troca dentro do prazo?
              </p>
              <p className="text-xs text-[var(--color-brand-muted)] mt-0.5">
                Atendimento de Segunda a Sexta, das 9h às 18h.
              </p>
            </div>
            <a
              href="https://wa.me/5521978594358?text=Ol%C3%A1%2C%20gostaria%20de%20solicitar%20uma%20troca%20de%20pedido."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto bg-[var(--color-brand-green-deep)] text-[var(--color-brand-ivory)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
