import Link from 'next/link'
import { ArrowLeft, X } from 'lucide-react'

export interface CollectionSearchState {
  filtro?: string
  disponibilidade?: string
  categoria?: string
  busca?: string
  tamanho?: string
  ordem?: string
}

interface HomeCollectionHeaderProps {
  title: string
  activeFilterLabel: string
  isFiltered: boolean
  isCatalogView: boolean
  totalProducts: number
  useMainHeading: boolean
  searchState: CollectionSearchState
}

const SORT_OPTIONS = [
  { value: 'recentes', label: 'Mais Recentes' },
  { value: 'menor-preco', label: 'Menor Preço' },
  { value: 'maior-preco', label: 'Maior Preço' },
] as const

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'
const FOCUS_RING_INVERSE =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)]'

export default function HomeCollectionHeader({
  title,
  activeFilterLabel,
  isFiltered,
  isCatalogView,
  totalProducts,
  useMainHeading,
  searchState,
}: HomeCollectionHeaderProps) {
  const { filtro, disponibilidade, categoria, busca, tamanho, ordem } = searchState
  const HeadingTag = useMainHeading ? 'h1' : 'h2'
  const eyebrow = isFiltered ? 'Curadoria Filtrada' : isCatalogView ? 'Catálogo Completo' : 'Curadoria Use Azevedo'

  const buildSortUrl = (sortValue: string) => {
    const params = new URLSearchParams()
    if (filtro) params.set('filtro', filtro)
    if (disponibilidade) params.set('disponibilidade', disponibilidade)
    if (categoria) params.set('categoria', categoria)
    if (busca) params.set('busca', busca)
    if (tamanho) params.set('tamanho', tamanho)
    if (sortValue !== 'recentes') params.set('ordem', sortValue)
    else if (!isFiltered) params.set('page', '1')
    const qs = params.toString()
    return qs ? `/?${qs}#colecao` : '/#colecao'
  }

  return (
    <header className="mb-8 border-b border-[var(--color-hairline)] pb-6 sm:mb-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5 text-left">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-block h-[2px] w-7 bg-[var(--color-accent)]" />
            <span className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-on-surface-muted)]">
              {eyebrow}
            </span>
          </div>

          <HeadingTag className="font-serif text-[28px] font-semibold leading-[1.18] tracking-[-0.015em] text-[var(--color-on-surface)] sm:text-[36px]">
            {title}
          </HeadingTag>

          {isFiltered && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex min-h-9 items-center gap-2 rounded-sm bg-[var(--color-primary)] px-3 text-xs font-medium text-[var(--color-on-primary)]">
                <span>{activeFilterLabel}</span>
                <Link
                  href="/"
                  aria-label="Remover filtro ativo"
                  title="Remover filtro"
                  className={`scroll-mb-24 inline-flex min-h-7 min-w-7 items-center justify-center rounded-sm transition-colors hover:bg-[var(--color-primary-hover)] ${FOCUS_RING_INVERSE}`}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </span>

              <Link
                href="/"
                className={`scroll-mb-24 inline-flex min-h-9 items-center gap-1.5 rounded-sm px-2 text-xs font-medium text-[var(--color-primary)] underline underline-offset-4 transition-colors hover:text-[var(--color-primary-hover)] ${FOCUS_RING}`}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Ver toda a loja
              </Link>
            </div>
          )}
        </div>

        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          <p className="font-mono text-sm font-medium tabular-nums text-[var(--color-on-surface-muted)]">
            {String(totalProducts).padStart(2, '0')} {totalProducts === 1 ? 'peça disponível' : 'peças disponíveis'}
          </p>

          {totalProducts > 1 && (
            <nav
              aria-label="Ordenar peças da coleção"
              className="inline-flex flex-wrap items-center gap-1 rounded-sm border border-[var(--color-hairline)] bg-[var(--color-surface-subtle)] p-1"
            >
              {SORT_OPTIONS.map((option) => {
                const isActive = option.value === 'recentes' ? !ordem || ordem === 'recentes' : ordem === option.value
                return (
                  <Link
                    key={option.value}
                    href={buildSortUrl(option.value)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`scroll-mb-24 inline-flex min-h-9 items-center rounded-sm px-3 text-xs font-medium transition-colors ${FOCUS_RING} ${
                      isActive
                        ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                        : 'text-[var(--color-on-surface)] hover:bg-[var(--color-surface-editorial)]'
                    }`}
                  >
                    {option.label}
                  </Link>
                )
              })}
            </nav>
          )}
        </div>
      </div>
    </header>
  )
}
