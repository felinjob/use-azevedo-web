import Link from 'next/link'

const ATELIER_PILLARS = [
  {
    index: '01',
    title: 'Modelagem Real 44 ao 56+',
    description:
      'Cortes autorais desenvolvidos sobre curvas reais para garantir estrutura, conforto térmico e sustentação sem apertar.',
  },
  {
    index: '02',
    title: 'Frete Grátis & Motoboy RJ',
    description:
      'PAC grátis acima de R$ 199 no PIX (ou R$ 299 no cartão) e entrega expressa via motoboy no Rio de Janeiro.',
  },
  {
    index: '03',
    title: 'Trocas em até 5 Dias',
    description:
      'Solicite sua troca em até 5 dias após o recebimento com a etiqueta original preservada.',
    hasPolicyLink: true,
  },
  {
    index: '04',
    title: 'Compra 100% Protegida',
    description:
      'Checkout seguro via InfinitePay com aprovação imediata no PIX ou parcelamento em até 12x no cartão.',
  },
] as const

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'

export default function HomeEditorialManifesto() {
  return (
    <section
      aria-labelledby="manifesto-atelie-heading"
      className="border-t border-[var(--color-hairline)] bg-[var(--color-surface-editorial)] py-14 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-block h-[2px] w-7 bg-[var(--color-accent)]"
                />
                <span className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-on-surface-muted)]">
                  Ateliê 44–56+ · Polo Rio de Janeiro
                </span>
              </div>

              <h2
                id="manifesto-atelie-heading"
                className="font-serif text-[28px] font-semibold leading-[1.2] tracking-[-0.015em] text-[var(--color-on-surface)] sm:text-[36px]"
              >
                Alfaiataria autoral desenhada para respeitar curvas reais
              </h2>

              <p className="text-sm leading-relaxed text-[var(--color-on-surface-muted)] sm:text-base">
                Nascida no polo de moda do Rio de Janeiro, a Use Azevedo cria
                peças mid e plus size com caimento de ateliê — tecidos
                escolhidos pelo toque, recortes que acompanham o movimento e
                precisão em cada numeração da grade 44 ao 56 e G1 ao G3.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--color-hairline)] pt-5 font-mono text-xs font-medium tabular-nums text-[var(--color-primary)]">
              <span>GRADE REAL 44–56 · G1–G3</span>
              <span>RIO DE JANEIRO · RJ</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ol className="divide-y divide-[var(--color-hairline)] border-y border-[var(--color-hairline)]">
              {ATELIER_PILLARS.map((pillar) => (
                <li
                  key={pillar.index}
                  className="grid grid-cols-[2.75rem_1fr] items-baseline gap-4 py-5 sm:py-6"
                >
                  <span className="font-mono text-sm font-medium tabular-nums text-[var(--color-primary)]">
                    {pillar.index}
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-semibold leading-snug text-[var(--color-on-surface)] sm:text-xl">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-on-surface-muted)]">
                      {pillar.description}
                      {'hasPolicyLink' in pillar && pillar.hasPolicyLink && (
                        <>
                          {' '}
                          <Link
                            href="/politica-de-trocas"
                            className={`scroll-mb-24 rounded-sm font-medium text-[var(--color-primary)] underline underline-offset-4 transition-colors hover:text-[var(--color-primary-hover)] ${FOCUS_RING}`}
                          >
                            Ver regras de troca
                          </Link>
                          .
                        </>
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
