import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import prisma from '@/lib/prisma'
import Topbar from '@/components/layout/Topbar'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import ProductDetailsView from '@/components/products/ProductDetailsView'
import ProductCard from '@/components/products/ProductCard'
import MobileStickyCartBar from '@/components/products/MobileStickyCartBar'
import { serializeProduct } from '@/lib/serializers'

export const revalidate = 120 // Cache ISR de 2 minutos, revalidado sob demanda ao salvar no admin

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

async function findActiveProduct(rawSlug: string) {
  const decodedSlug = decodeURIComponent(rawSlug)
  const include = { category: true, variants: true } as const

  const exact = await prisma.product.findUnique({
    where: { slug: decodedSlug, active: true },
    include,
  })
  if (exact) return exact

  return prisma.product.findFirst({
    where: {
      active: true,
      OR: [
        { slug: { equals: decodedSlug, mode: 'insensitive' } },
        { name: { equals: decodedSlug, mode: 'insensitive' } },
      ],
    },
    include,
  })
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await findActiveProduct(slug)

  if (!product) {
    return { title: 'Produto não encontrado | Use Azevedo' }
  }

  return {
    title: `${product.name} | Use Azevedo`,
    description: product.description,
    openGraph: {
      title: `${product.name} | Use Azevedo`,
      description: product.description,
      images: product.images[0] ? [product.images[0]] : [],
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await findActiveProduct(slug)

  if (!product) {
    notFound()
  }

  const relatedProducts = await prisma.product.findMany({
    where: { active: true, id: { not: product.id } },
    include: { category: true, variants: true },
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    take: 4,
  })

  const serializedProduct = serializeProduct(product)
  const serializedRelated = relatedProducts.map(serializeProduct)

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Topbar />
      <Header />

      <main className="flex-grow bg-[var(--color-surface)] pb-44 md:pb-12">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-y-1 text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-on-surface-muted)] mb-6 md:mb-8"
          >
            <Link
              href="/"
              className="hover:text-[var(--color-primary)] transition-colors rounded-sm scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              Início
            </Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <Link
              href={`/?categoria=${product.category.slug}#colecao`}
              className="hover:text-[var(--color-primary)] transition-colors rounded-sm scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              {product.category.name}
            </Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span aria-current="page" className="text-[var(--color-on-surface)] font-semibold">
              {product.name}
            </span>
          </nav>

          <ProductDetailsView product={serializedProduct} />
        </div>

        {serializedRelated.length > 0 && (
          <section className="py-14 sm:py-20 border-t border-[var(--color-hairline)] bg-[var(--color-surface-subtle)]">
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 sm:mb-10 border-b border-[var(--color-hairline)]">
                <div>
                  <span className="block text-xs font-medium uppercase tracking-[0.08em] text-[var(--color-on-surface-muted)] mb-2">
                    Curadoria Use Azevedo
                  </span>
                  <h2 className="font-serif text-2xl sm:text-[28px] font-semibold leading-[1.24] tracking-[-0.01em] text-[var(--color-on-surface)]">
                    Complete o Seu Closet
                  </h2>
                </div>
                <Link
                  href="/#colecao"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] underline underline-offset-4 py-2 min-h-11 sm:min-h-0 self-start sm:self-auto rounded-sm transition-colors scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
                >
                  Ver Coleção Completa
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 sm:gap-y-10 md:grid-cols-4">
                {serializedRelated.map((rel) => (
                  <ProductCard key={rel.id} product={rel} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <MobileStickyCartBar product={serializedProduct} />
      <Footer />
    </div>
  )
}
