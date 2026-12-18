import { unstable_cache } from 'next/cache'
import { AvailabilityType, HighlightType, Prisma } from '@prisma/client'
import prisma from '@/lib/prisma'
import { PAGE_SIZE } from '@/lib/constants'
import type { SerializedProduct } from '@/lib/serializers'

export const CACHE_TAGS = {
  products: 'products',
  banners: 'banners',
  coupons: 'coupons',
  product: (slug: string) => `product:${slug}`,
} as const

export const HOME_REVALIDATE_SECONDS = 60
export const PRODUCT_DETAIL_REVALIDATE_SECONDS = 120

export const BANNER_HIGHLIGHT_SELECT = {
  id: true,
  title: true,
  subtitle: true,
  imageUrl: true,
  linkUrl: true,
  type: true,
  order: true,
} as const satisfies Prisma.BannerHighlightSelect

export const PRODUCT_CARD_SELECT = {
  id: true,
  name: true,
  slug: true,
  price: true,
  originalPrice: true,
  availability: true,
  productionTimeDays: true,
  images: true,
  category: {
    select: {
      name: true,
    },
  },
  variants: {
    select: {
      id: true,
      size: true,
      color: true,
      colorHex: true,
      stockQuantity: true,
    },
  },
} as const satisfies Prisma.ProductSelect

export const PRODUCT_DETAIL_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  originalPrice: true,
  availability: true,
  productionTimeDays: true,
  fabricDetails: true,
  images: true,
  category: {
    select: {
      name: true,
      slug: true,
    },
  },
  variants: {
    select: {
      id: true,
      size: true,
      color: true,
      colorHex: true,
      stockQuantity: true,
      bustCm: true,
      waistCm: true,
      hipCm: true,
      lengthCm: true,
    },
  },
} as const satisfies Prisma.ProductSelect

export interface CachedBannerHighlight {
  id: string
  title: string
  subtitle: string | null
  imageUrl: string
  linkUrl: string
  type: HighlightType
  order: number
}

export type CachedProductDetail = SerializedProduct & {
  category: {
    name: string
    slug: string
  }
}

export interface HomeCatalogFilters {
  disponibilidade?: string
  categoria?: string
  busca?: string
  tamanho?: string
  ordem?: string
  page?: number
  isCatalogView?: boolean
}

export interface HomeCatalogResult {
  totalProducts: number
  products: SerializedProduct[]
}

interface SelectedVariantCard {
  id: string
  size: string
  color: string
  colorHex: string
  stockQuantity: number
}

interface SelectedVariantDetail extends SelectedVariantCard {
  bustCm: Prisma.Decimal | number | null
  waistCm: Prisma.Decimal | number | null
  hipCm: Prisma.Decimal | number | null
  lengthCm: Prisma.Decimal | number | null
}

interface SelectedProductCard {
  id: string
  name: string
  slug: string
  price: Prisma.Decimal | number
  originalPrice: Prisma.Decimal | number | null
  availability: AvailabilityType
  productionTimeDays: number
  images: string[]
  category: {
    name: string
  }
  variants: SelectedVariantCard[]
}

interface SelectedProductDetail extends Omit<SelectedProductCard, 'category' | 'variants'> {
  description: string
  fabricDetails: string
  category: {
    name: string
    slug: string
  }
  variants: SelectedVariantDetail[]
}

function filterActiveVariants<T extends SelectedVariantCard>(variants: T[]): T[] {
  return variants.filter((v) =>
    Boolean(v.size && v.size.trim() !== '' && v.color && v.color.trim() !== '')
  )
}

function serializeCachedProductCard(product: SelectedProductCard): SerializedProduct {
  const activeVariants = filterActiveVariants(product.variants)

  return {
    id: product.id,
    name: product.name,
    description: '',
    price: Number(product.price),
    originalPrice: product.originalPrice != null ? Number(product.originalPrice) : null,
    availability: product.availability,
    productionTimeDays: product.productionTimeDays,
    fabricDetails: '',
    images: product.images,
    slug: product.slug,
    category: {
      name: product.category.name,
    },
    variants: activeVariants.map((v) => ({
      id: v.id,
      size: v.size,
      color: v.color.trim(),
      colorHex: (v.colorHex || '#141414').trim(),
      stockQuantity: v.stockQuantity,
      bustCm: null,
      waistCm: null,
      hipCm: null,
      lengthCm: null,
    })),
  }
}

function serializeCachedProductDetail(product: SelectedProductDetail): CachedProductDetail {
  const activeVariants = filterActiveVariants(product.variants)

  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    originalPrice: product.originalPrice != null ? Number(product.originalPrice) : null,
    availability: product.availability,
    productionTimeDays: product.productionTimeDays,
    fabricDetails: product.fabricDetails,
    images: product.images,
    slug: product.slug,
    category: {
      name: product.category.name,
      slug: product.category.slug,
    },
    variants: activeVariants.map((v) => ({
      id: v.id,
      size: v.size,
      color: v.color.trim(),
      colorHex: (v.colorHex || '#141414').trim(),
      stockQuantity: v.stockQuantity,
      bustCm: v.bustCm != null ? Number(v.bustCm) : null,
      waistCm: v.waistCm != null ? Number(v.waistCm) : null,
      hipCm: v.hipCm != null ? Number(v.hipCm) : null,
      lengthCm: v.lengthCm != null ? Number(v.lengthCm) : null,
    })),
  }
}

function safeDecodeSlug(rawSlug: string): string {
  try {
    return decodeURIComponent(rawSlug)
  } catch {
    return rawSlug
  }
}

export async function getCachedActiveHighlights(): Promise<CachedBannerHighlight[]> {
  return unstable_cache(
    async (): Promise<CachedBannerHighlight[]> => {
      return prisma.bannerHighlight.findMany({
        where: { active: true },
        orderBy: { order: 'asc' },
        select: BANNER_HIGHLIGHT_SELECT,
      })
    },
    ['catalog:active-highlights'],
    {
      tags: [CACHE_TAGS.banners],
      revalidate: HOME_REVALIDATE_SECONDS,
    }
  )()
}

export async function getCachedFeaturedProducts(): Promise<SerializedProduct[]> {
  return unstable_cache(
    async (): Promise<SerializedProduct[]> => {
      const featuredProducts = await prisma.product.findMany({
        where: { active: true, featured: true },
        orderBy: { createdAt: 'asc' },
        select: PRODUCT_CARD_SELECT,
        take: 4,
      })

      return featuredProducts.map(serializeCachedProductCard)
    },
    ['catalog:featured-products'],
    {
      tags: [CACHE_TAGS.products],
      revalidate: HOME_REVALIDATE_SECONDS,
    }
  )()
}

export async function getCachedHomeCatalog(
  filters: HomeCatalogFilters
): Promise<HomeCatalogResult> {
  const disponibilidade =
    filters.disponibilidade === 'READY_TO_SHIP' || filters.disponibilidade === 'MADE_TO_ORDER'
      ? (filters.disponibilidade as AvailabilityType)
      : undefined
  const categoria = filters.categoria?.trim() || undefined
  const busca = filters.busca?.trim() || undefined
  const tamanho = filters.tamanho?.trim() || undefined
  const ordem =
    filters.ordem === 'menor-preco' || filters.ordem === 'maior-preco'
      ? filters.ordem
      : 'recentes'
  const isCatalogView = Boolean(filters.isCatalogView)
  const currentPage = Math.max(1, Number(filters.page) || 1)

  const where: Prisma.ProductWhereInput = { active: true }
  if (disponibilidade) {
    where.availability = disponibilidade
  }
  if (categoria) {
    where.category = { slug: categoria }
  }
  if (busca) {
    where.OR = [
      { name: { contains: busca, mode: 'insensitive' } },
      { description: { contains: busca, mode: 'insensitive' } },
      { fabricDetails: { contains: busca, mode: 'insensitive' } },
      { category: { name: { contains: busca, mode: 'insensitive' } } },
    ]
  }
  if (tamanho) {
    where.variants = { some: { size: tamanho, color: { not: '' } } }
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    ordem === 'menor-preco'
      ? { price: 'asc' }
      : ordem === 'maior-preco'
        ? { price: 'desc' }
        : { createdAt: 'desc' }

  const take = isCatalogView ? PAGE_SIZE : 8
  const skip = isCatalogView ? (currentPage - 1) * PAGE_SIZE : 0

  return unstable_cache(
    async (): Promise<HomeCatalogResult> => {
      const [totalProducts, products] = await Promise.all([
        prisma.product.count({ where }),
        prisma.product.findMany({
          where,
          orderBy,
          select: PRODUCT_CARD_SELECT,
          take,
          skip,
        }),
      ])

      return {
        totalProducts,
        products: products.map(serializeCachedProductCard),
      }
    },
    [
      'catalog:home',
      disponibilidade ?? '',
      categoria ?? '',
      busca ?? '',
      tamanho ?? '',
      ordem,
      String(isCatalogView),
      String(currentPage),
    ],
    {
      tags: [CACHE_TAGS.products],
      revalidate: HOME_REVALIDATE_SECONDS,
    }
  )()
}

export async function getCachedProductBySlug(
  rawSlug: string
): Promise<CachedProductDetail | null> {
  const decodedSlug = safeDecodeSlug(rawSlug)
  const normalizedSlug = decodedSlug.trim().toLowerCase()

  return unstable_cache(
    async (): Promise<CachedProductDetail | null> => {
      const exact = await prisma.product.findUnique({
        where: { slug: decodedSlug, active: true },
        select: PRODUCT_DETAIL_SELECT,
      })
      if (exact) return serializeCachedProductDetail(exact)

      const fallback = await prisma.product.findFirst({
        where: {
          active: true,
          OR: [
            { slug: { equals: decodedSlug, mode: 'insensitive' } },
            { name: { equals: decodedSlug, mode: 'insensitive' } },
          ],
        },
        select: PRODUCT_DETAIL_SELECT,
      })

      return fallback ? serializeCachedProductDetail(fallback) : null
    },
    ['catalog:product-by-slug', normalizedSlug],
    {
      tags: [CACHE_TAGS.products, CACHE_TAGS.product(normalizedSlug)],
      revalidate: PRODUCT_DETAIL_REVALIDATE_SECONDS,
    }
  )()
}

export async function getCachedRelatedProducts(
  excludeId: string
): Promise<SerializedProduct[]> {
  const normalizedExclude = safeDecodeSlug(excludeId).trim().toLowerCase()

  const candidates = await unstable_cache(
    async (): Promise<SerializedProduct[]> => {
      const products = await prisma.product.findMany({
        where: { active: true },
        select: PRODUCT_CARD_SELECT,
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
        take: 5,
      })

      return products.map(serializeCachedProductCard)
    },
    ['catalog:related-products'],
    {
      tags: [CACHE_TAGS.products],
      revalidate: PRODUCT_DETAIL_REVALIDATE_SECONDS,
    }
  )()

  return candidates
    .filter(
      (product) =>
        product.id !== excludeId &&
        product.slug.toLowerCase() !== normalizedExclude &&
        product.name.toLowerCase() !== normalizedExclude
    )
    .slice(0, 4)
}
