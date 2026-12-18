import Link from 'next/link'
import { Prisma, AvailabilityType } from '@prisma/client'
import Topbar from '@/components/layout/Topbar'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import HomeHeroBanner from '@/components/home/HomeHeroBanner'
import HomeSizeRail from '@/components/home/HomeSizeRail'
import HomeCollectionHeader, { type CollectionSearchState } from '@/components/home/HomeCollectionHeader'
import HomeFeaturedProducts from '@/components/home/HomeFeaturedProducts'
import HomeEditorialManifesto from '@/components/home/HomeEditorialManifesto'
import ProductCard from '@/components/products/ProductCard'
import PaginationControls from '@/components/ui/PaginationControls'
import prisma from '@/lib/prisma'
import { PAGE_SIZE } from '@/lib/constants'
import { hasMeaningfulHeroText } from '@/lib/hero-framing'
import { serializeProduct, type SerializedProduct } from '@/lib/serializers'

export const revalidate = 60 // ISR: Cache na borda por 60s, revalidado via revalidatePath('/')

interface HomePageProps {
  searchParams: Promise<CollectionSearchState & { page?: string }>
}

const CATEGORY_TITLES: Record<string, string> = {
  'vestidos-e-vestidos-curtos': 'Vestidos & Vestidos Curtos',
  'cropped-e-blusas': 'Croppeds & Blusas',
  'macaquinhos-e-conjuntos': 'Macaquinhos & Conjuntos',
  'saias-calcas-e-shorts': 'Saias, Calças & Shorts',
}

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'

function resolveCollectionMeta(p: CollectionSearchState, isFiltered: boolean, isCatalogView: boolean) {
  if (p.filtro === 'novidades') return { title: 'Novidades da Estação', label: 'Novidades' }
  if (p.disponibilidade === 'READY_TO_SHIP') return { title: 'Peças a Pronta Entrega', label: 'Pronta Entrega' }
  if (p.disponibilidade === 'MADE_TO_ORDER') return { title: 'Peças Sob Encomenda', label: 'Sob Encomenda' }
  if (p.categoria) {
    const mapped = CATEGORY_TITLES[p.categoria]
    return { title: mapped ?? 'Coleção Selecionada', label: mapped ?? p.categoria }
  }
  if (p.busca) return { title: `Resultados para "${p.busca}"`, label: `Busca: "${p.busca}"` }
  if (p.tamanho) return { title: `Disponíveis no Tamanho ${p.tamanho}`, label: `Tamanho ${p.tamanho}` }
  if (!isFiltered && isCatalogView) return { title: 'Nossa Coleção Completa', label: '' }
  return { title: 'Lançamentos & Curadoria', label: '' }
}

export default async function Home({ searchParams }: HomePageProps) {
  const params = (await searchParams) || {}
  const { filtro, disponibilidade, categoria, busca, tamanho, ordem, page } = params
  const currentPage = Math.max(1, Number(page) || 1)
  const where: Prisma.ProductWhereInput = { active: true }

  if (disponibilidade === 'READY_TO_SHIP' || disponibilidade === 'MADE_TO_ORDER') {
    where.availability = disponibilidade as AvailabilityType
  }
  if (categoria) where.category = { slug: categoria }
  if (busca) {
    where.OR = [
      { name: { contains: busca, mode: 'insensitive' } },
      { description: { contains: busca, mode: 'insensitive' } },
      { fabricDetails: { contains: busca, mode: 'insensitive' } },
      { category: { name: { contains: busca, mode: 'insensitive' } } },
    ]
  }
  if (tamanho) where.variants = { some: { size: tamanho, color: { not: '' } } }

  const isFiltered = Boolean(filtro || disponibilidade || categoria || busca || tamanho)
  const isCatalogView = Boolean(isFiltered || page || ordem)
  const orderBy: Prisma.ProductOrderByWithRelationInput =
    ordem === 'menor-preco' ? { price: 'asc' } : ordem === 'maior-preco' ? { price: 'desc' } : { createdAt: 'desc' }

  const [totalProducts, products, firstHeroSlide] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where, orderBy, include: { category: true, variants: true },
      take: isCatalogView ? PAGE_SIZE : 8,
      skip: isCatalogView ? (currentPage - 1) * PAGE_SIZE : 0,
    }),
    !isCatalogView
      ? prisma.bannerHighlight.findFirst({ where: { active: true, type: 'HERO_SLIDE' }, orderBy: { order: 'asc' }, select: { title: true } })
      : Promise.resolve(null),
  ])

  const totalPages = Math.ceil(totalProducts / PAGE_SIZE)
  const serializedProducts = products.map(serializeProduct)
  const heroHasH1 = Boolean(!isCatalogView && hasMeaningfulHeroText(firstHeroSlide?.title))
  const { title, label: activeFilterLabel } = resolveCollectionMeta(params, isFiltered, isCatalogView)

  return (
    <div className="min-h-screen bg-[var(--color-surface)] font-sans text-[var(--color-on-surface)]">
      <Topbar />
      <Header />

      <main>
        <HomeHeroBanner isCatalogView={isCatalogView} />

        <section id="colecao" className="scroll-mt-24 py-10 sm:py-16">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <HomeSizeRail selectedSize={tamanho} />

            <HomeCollectionHeader
              title={title} activeFilterLabel={activeFilterLabel} isFiltered={isFiltered}
              isCatalogView={isCatalogView} totalProducts={totalProducts} useMainHeading={!heroHasH1}
              searchState={{ filtro, disponibilidade, categoria, busca, tamanho, ordem }}
            />

            {serializedProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 sm:gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
                  {serializedProducts.map((product: SerializedProduct) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {!isCatalogView && totalProducts > serializedProducts.length && (
                  <div className="mt-12 flex justify-start sm:justify-center">
                    <Link
                      href="/?page=1#colecao"
                      className={`scroll-mb-24 inline-flex min-h-[48px] items-center justify-center rounded-sm border border-[var(--color-primary)] bg-[var(--color-surface-subtle)] px-8 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-[var(--color-on-primary)] ${FOCUS_RING}`}
                    >
                      Ver Toda a Coleção ({totalProducts} peças)
                    </Link>
                  </div>
                )}

                {isCatalogView && (
                  <PaginationControls currentPage={currentPage} totalPages={totalPages} totalItems={totalProducts} pageSize={PAGE_SIZE} />
                )}
              </>
            ) : (
              <div className="mx-auto max-w-md rounded-sm border border-[var(--color-hairline)] bg-[var(--color-surface-subtle)] p-8 text-center">
                <p className="mb-2 font-serif text-lg font-semibold text-[var(--color-on-surface)]">Nenhuma peça encontrada com este filtro.</p>
                <p className="mb-6 text-sm text-[var(--color-on-surface-muted)]">Experimente selecionar outra numeração ou explorar todas as peças da nossa coleção.</p>
                <Link
                  href="/"
                  className={`scroll-mb-24 inline-flex min-h-[48px] items-center justify-center rounded-sm bg-[var(--color-primary)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-primary-hover)] ${FOCUS_RING}`}
                >
                  Ver Toda a Coleção
                </Link>
              </div>
            )}
          </div>
        </section>

        <HomeFeaturedProducts isCatalogView={isCatalogView} />
        {!isFiltered && <HomeEditorialManifesto />}
      </main>

      <Footer />
    </div>
  )
}
