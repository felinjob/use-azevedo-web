import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import prisma from '@/lib/prisma'
import ProductCard from '@/components/products/ProductCard'
import { serializeProduct } from '@/lib/serializers'

const PRIMARY_CTA =
  'scroll-mb-24 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[var(--color-primary)] px-7 py-3 text-sm font-medium tracking-[0.02em] text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'

export default async function HomeFeaturedProducts({
  isCatalogView,
}: {
  isCatalogView: boolean
}) {
  if (isCatalogView) return null

  const featuredProducts = await prisma.product.findMany({
    where: { active: true, featured: true },
    orderBy: { createdAt: 'asc' },
    include: {
      category: true,
      variants: true,
    },
    take: 4,
  })

  if (featuredProducts.length === 0) return null

  const items = featuredProducts.map(serializeProduct)
  const isThreePieceSpread = items.length === 3

  return (
    <section
      aria-labelledby="featured-collection-heading"
      className="border-t border-[var(--color-hairline)] bg-[var(--color-surface-subtle)] py-14 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 border-b border-[var(--color-hairline)] pb-6 sm:mb-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl space-y-2.5 text-left">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-block h-[2px] w-7 bg-[var(--color-accent)]"
                />
                <span className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-on-surface-muted)]">
                  Curadoria em Destaque
                </span>
              </div>

              <h2
                id="featured-collection-heading"
                className="font-serif text-[28px] font-semibold leading-[1.2] tracking-[-0.015em] text-[var(--color-on-surface)] sm:text-[36px]"
              >
                Destaques da Coleção
              </h2>

              <p className="text-sm leading-relaxed text-[var(--color-on-surface-muted)] sm:text-base">
                As peças mais amadas pelas nossas clientes, com caimento de
                ateliê e modelagem que abraça curvas reais do 44 ao 56+.
              </p>
            </div>

            <span className="font-mono text-sm font-medium tabular-nums text-[var(--color-on-surface-muted)]">
              {String(items.length).padStart(2, '0')}{' '}
              {items.length === 1 ? 'peça selecionada' : 'peças selecionadas'}
            </span>
          </div>
        </div>

        {isThreePieceSpread ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-6">
              <ProductCard product={items[0]} />
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-6 lg:gap-8">
              <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6">
                {items.slice(1).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <div className="rounded-sm border border-[var(--color-hairline)] bg-[var(--color-surface-editorial)] p-6 sm:p-8">
                <p className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-on-surface-muted)]">
                  Seleção do Ateliê
                </p>
                <p className="mt-2 font-serif text-xl font-semibold leading-snug text-[var(--color-on-surface)] sm:text-2xl">
                  Silhuetas versáteis em alfaiataria contemporânea para o seu
                  closet.
                </p>
                <div className="mt-5">
                  <Link
                    href="/?categoria=vestidos-e-vestidos-curtos#colecao"
                    className={PRIMARY_CTA}
                  >
                    <span>Ver Peças Essenciais</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div
              className={
                items.length === 1
                  ? 'max-w-md'
                  : items.length === 2
                    ? 'grid grid-cols-2 gap-x-4 gap-y-7 lg:gap-x-8'
                    : 'grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10'
              }
            >
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-10 flex justify-start">
              <Link
                href="/?categoria=vestidos-e-vestidos-curtos#colecao"
                className={PRIMARY_CTA}
              >
                <span>Ver Peças Essenciais</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
