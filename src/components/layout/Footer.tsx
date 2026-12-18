'use client'

import Link from 'next/link'
import { RefreshCcw } from 'lucide-react'
import BrandMonogram from '@/components/common/BrandMonogram'
import { useUIStore } from '@/lib/store/ui'
import { EXCHANGE_POLICY_RULES, EXCHANGE_POLICY_NOTICE } from '@/lib/exchange-policy'

const FOOTER_LINK_CLASS =
  'inline-block py-1 text-[var(--color-on-primary)] hover:text-[var(--color-accent-on-dark)] transition-colors motion-reduce:transition-none rounded-sm scroll-mb-24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)]'

export default function Footer() {
  const { openSizeGuide, openExchangePolicy } = useUIStore()

  return (
    <footer className="bg-[var(--color-primary)] text-[var(--color-on-primary)] pt-16 pb-24 md:pb-10 border-t border-[var(--color-primary-hover)]">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div className="col-span-1">
            <div className="mb-4">
              <BrandMonogram title="Loja Use Azevedo" className="h-12 w-auto text-[var(--color-on-primary)]" />
            </div>
            <p className="text-sm font-normal text-[var(--color-on-primary)] leading-relaxed mb-5">
              A marca que entende as suas curvas. Moda mid e plus size do 44 ao 56+ com modelagem autoral, tecidos estruturados e caimento impecável.
            </p>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--color-accent-on-dark)] font-medium">
              Polo Rio de Janeiro — RJ
            </p>
          </div>

          <div>
            <h3 className="text-[var(--color-accent-on-dark)] font-semibold tracking-[0.1em] uppercase text-xs mb-4">Atendimento</h3>
            <ul className="space-y-2 text-sm text-[var(--color-on-primary)]">
              <li><a href="https://wa.me/5521978594358" target="_blank" rel="noopener noreferrer" className={FOOTER_LINK_CLASS}>WhatsApp: (21) 97859-4358</a></li>
              <li><a href="https://instagram.com/useazevedo" target="_blank" rel="noopener noreferrer" className={FOOTER_LINK_CLASS}>Instagram: @useazevedo</a></li>
              <li><a href="mailto:useazevedoo@gmail.com" className={FOOTER_LINK_CLASS}>useazevedoo@gmail.com</a></li>
              <li><Link href="/rastreio" className={FOOTER_LINK_CLASS}>Rastreie seu pedido</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[var(--color-accent-on-dark)] font-semibold tracking-[0.1em] uppercase text-xs mb-4">Institucional</h3>
            <ul className="space-y-2 text-sm text-[var(--color-on-primary)]">
              <li><Link href="/sobre" className={FOOTER_LINK_CLASS}>Nossa História</Link></li>
              <li><Link href="/duvidas" className={FOOTER_LINK_CLASS}>Dúvidas Frequentes (FAQ)</Link></li>
              <li>
                <Link href="/politica-de-trocas" className={`${FOOTER_LINK_CLASS} inline-flex items-center gap-1.5 font-semibold underline decoration-[var(--color-accent-on-dark)] underline-offset-4`}>
                  <RefreshCcw className="w-3.5 h-3.5 text-[var(--color-accent-on-dark)]" />
                  Política de Trocas
                </Link>
              </li>
              <li>
                <button type="button" onClick={openSizeGuide} className={`${FOOTER_LINK_CLASS} text-left w-full cursor-pointer`}>
                  Guia de Medidas (44 ao 56+)
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[var(--color-accent-on-dark)] font-semibold tracking-[0.1em] uppercase text-xs mb-4">Compra Segura</h3>
            <div className="flex flex-col gap-4">
              <p className="text-xs text-[var(--color-on-primary)] leading-relaxed">
                Ambiente criptografado ponta a ponta via InfinitePay. Confira nossa{' '}
                <button type="button" onClick={openExchangePolicy} className="underline decoration-[var(--color-accent-on-dark)] underline-offset-4 text-[var(--color-on-primary)] hover:text-[var(--color-accent-on-dark)] transition-colors motion-reduce:transition-none cursor-pointer rounded-sm scroll-mb-24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)]">
                  Política de Trocas
                </button>{' '}
                antes de finalizar sua compra.
              </p>
              <div className="flex flex-wrap gap-2">
                {['PIX', 'VISA', 'MASTERCARD', 'ELO'].map((brand) => (
                  <div key={brand} className="px-2.5 h-7 bg-[var(--color-primary-deep)] border border-[var(--color-primary-hover)] rounded-sm flex items-center justify-center font-mono text-[10px] text-[var(--color-on-primary)] font-medium tracking-wider">
                    {brand}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-10 bg-[var(--color-primary-deep)] border border-[var(--color-primary-hover)] rounded-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-on-primary)] flex items-center gap-2">
              <RefreshCcw className="w-3.5 h-3.5 text-[var(--color-accent-on-dark)] shrink-0" />
              Regras da Política de Trocas
            </h4>
            <button type="button" onClick={openExchangePolicy} className="text-xs font-medium text-[var(--color-accent-on-dark)] hover:text-[var(--color-on-primary)] underline underline-offset-4 self-start sm:self-auto cursor-pointer transition-colors motion-reduce:transition-none rounded-sm py-1 scroll-mb-24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)]">
              Ver resumo ampliado
            </button>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-xs text-[var(--color-on-primary)] leading-relaxed">
            {EXCHANGE_POLICY_RULES.map((rule) => (
              <li key={rule.id} className="flex items-start gap-2">
                <span aria-hidden="true" className="text-[var(--color-accent-on-dark)] mt-0.5 shrink-0">•</span>
                <span>{rule.text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 pt-3 border-t border-[var(--color-primary-hover)] text-xs text-[var(--color-on-primary)]">
            {EXCHANGE_POLICY_NOTICE}
          </p>
        </div>

        <div className="border-t border-[var(--color-primary-hover)] pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-[var(--color-on-primary)] gap-3">
          <p>© {new Date().getFullYear()} Use Azevedo. Todos os direitos reservados.</p>
          <div className="flex flex-col md:flex-row items-center gap-3 md:gap-4">
            <p className="font-mono tabular-nums">CNPJ: 63.157.524/0001-00 — Use Azevedo Moda Feminina</p>
            <span aria-hidden="true" className="hidden md:block text-[var(--color-accent-on-dark)]">•</span>
            <p className="flex items-center gap-1">
              Desenvolvido por{' '}
              <a href="https://darkmode.id" target="_blank" rel="noopener noreferrer" className={`${FOOTER_LINK_CLASS} font-semibold`}>
                darkmode.id
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
