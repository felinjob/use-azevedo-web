import Link from 'next/link'
import { AVAILABLE_SIZES } from '@/lib/constants'

interface HomeSizeRailProps {
  selectedSize?: string
}

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'

export default function HomeSizeRail({ selectedSize }: HomeSizeRailProps) {
  return (
    <div className="mb-8 border-b border-[var(--color-hairline)] pb-6 sm:mb-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-on-surface-muted)]">
            Compre pelo seu tamanho
          </p>
          <span className="font-mono text-xs font-medium tabular-nums text-[var(--color-primary)]">
            Grade Real 44–56 · G1–G3
          </span>
        </div>

        <nav
          aria-label="Filtrar coleção por tamanho"
          className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 snap-x md:flex-wrap md:overflow-visible md:pb-0"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {AVAILABLE_SIZES.map((size) => {
            const isSelected = selectedSize === size
            return (
              <Link
                key={size}
                href={isSelected ? '/#colecao' : `/?tamanho=${size}#colecao`}
                aria-current={isSelected ? 'true' : undefined}
                aria-label={
                  isSelected
                    ? `Remover filtro de tamanho ${size}`
                    : `Filtrar peças no tamanho ${size}`
                }
                className={`scroll-mb-24 inline-flex min-h-[44px] min-w-[44px] shrink-0 snap-start items-center justify-center rounded-sm border px-3 font-mono text-sm font-medium tabular-nums transition-colors ${FOCUS_RING} ${
                  isSelected
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                    : 'border-[var(--color-hairline)] bg-[var(--color-surface-subtle)] text-[var(--color-on-surface)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-on-primary)]'
                }`}
              >
                {size}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
