import { AvailabilityType, HighlightType } from '@prisma/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PAGE_SIZE } from '@/lib/constants'

const mocks = vi.hoisted(() => {
  const unstableCache = vi.fn(
    <T extends (...args: unknown[]) => Promise<unknown>>(fn: T) => fn
  )

  const prisma = {
    bannerHighlight: {
      findMany: vi.fn(),
    },
    product: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
    },
  }

  return {
    unstableCache,
    prisma,
  }
})

vi.mock('next/cache', () => ({
  unstable_cache: mocks.unstableCache,
}))

vi.mock('@/lib/prisma', () => ({
  default: mocks.prisma,
}))

import {
  BANNER_HIGHLIGHT_SELECT,
  CACHE_TAGS,
  PRODUCT_CARD_SELECT,
  PRODUCT_DETAIL_SELECT,
  getCachedActiveHighlights,
  getCachedFeaturedProducts,
  getCachedHomeCatalog,
  getCachedProductBySlug,
  getCachedRelatedProducts,
} from '@/lib/cache/catalog-cache'

function buildDecimalLike(value: number) {
  return {
    toString: () => String(value),
    valueOf: () => value,
  }
}

function buildSelectedProductCard(overrides: Record<string, unknown> = {}) {
  return {
    id: 'prod_1',
    name: 'Vestido Midi Linho',
    slug: 'vestido-midi-linho',
    price: buildDecimalLike(389.9),
    originalPrice: buildDecimalLike(449.9),
    availability: AvailabilityType.READY_TO_SHIP,
    productionTimeDays: 0,
    images: ['https://cdn.example.com/vestido-1.webp'],
    category: { name: 'Vestidos' },
    variants: [
      {
        id: 'var_1',
        size: '48',
        color: '  Verde Floresta ',
        colorHex: ' #234F36 ',
        stockQuantity: 5,
      },
      {
        id: 'var_archived',
        size: '50',
        color: '',
        colorHex: '',
        stockQuantity: 0,
      },
    ],
    ...overrides,
  }
}

function buildSelectedProductDetail(overrides: Record<string, unknown> = {}) {
  return {
    ...buildSelectedProductCard(),
    description: 'Modelagem editorial em linho estruturado.',
    fabricDetails: '70% Viscose, 30% Linho',
    category: { name: 'Vestidos', slug: 'vestidos-e-vestidos-curtos' },
    variants: [
      {
        id: 'var_1',
        size: '48',
        color: 'Verde Floresta',
        colorHex: '#234F36',
        stockQuantity: 5,
        bustCm: buildDecimalLike(112),
        waistCm: buildDecimalLike(96),
        hipCm: buildDecimalLike(120),
        lengthCm: buildDecimalLike(115),
      },
    ],
    ...overrides,
  }
}

describe('catalog-cache (S6.3 — Cache por Tags e Select Explícito)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('expõe CACHE_TAGS padronizados incluindo tag dinâmica por slug', () => {
    expect(CACHE_TAGS.products).toBe('products')
    expect(CACHE_TAGS.banners).toBe('banners')
    expect(CACHE_TAGS.coupons).toBe('coupons')
    expect(CACHE_TAGS.product('vestido-midi')).toBe('product:vestido-midi')
  })

  describe('getCachedActiveHighlights', () => {
    it('usa tag banners, revalidate 60 e select explícito sem campos extras', async () => {
      const mockHighlights = [
        {
          id: 'hl_1',
          title: 'Coleção Outono',
          subtitle: 'Alfaiataria Mid e Plus Size',
          imageUrl: 'https://cdn.example.com/hero.webp',
          linkUrl: '/?filtro=novidades',
          type: HighlightType.HERO_SLIDE,
          order: 0,
        },
      ]
      mocks.prisma.bannerHighlight.findMany.mockResolvedValue(mockHighlights)

      const result = await getCachedActiveHighlights()

      expect(result).toEqual(mockHighlights)
      expect(mocks.unstableCache).toHaveBeenCalledWith(
        expect.any(Function),
        ['catalog:active-highlights'],
        { tags: ['banners'], revalidate: 60 }
      )
      expect(mocks.prisma.bannerHighlight.findMany).toHaveBeenCalledWith({
        where: { active: true },
        orderBy: { order: 'asc' },
        select: BANNER_HIGHLIGHT_SELECT,
      })
      expect(Object.keys(BANNER_HIGHLIGHT_SELECT).sort()).toEqual([
        'id',
        'imageUrl',
        'linkUrl',
        'order',
        'subtitle',
        'title',
        'type',
      ])
    })
  })

  describe('getCachedFeaturedProducts', () => {
    it('usa tag products, revalidate 60, select enxuto e serializa preços e variantes ativas', async () => {
      mocks.prisma.product.findMany.mockResolvedValue([buildSelectedProductCard()])

      const result = await getCachedFeaturedProducts()

      expect(mocks.unstableCache).toHaveBeenCalledWith(
        expect.any(Function),
        ['catalog:featured-products'],
        { tags: ['products'], revalidate: 60 }
      )
      expect(mocks.prisma.product.findMany).toHaveBeenCalledWith({
        where: { active: true, featured: true },
        orderBy: { createdAt: 'asc' },
        select: PRODUCT_CARD_SELECT,
        take: 4,
      })
      expect(result).toHaveLength(1)
      expect(result[0].price).toBe(389.9)
      expect(result[0].originalPrice).toBe(449.9)
      expect(result[0].variants).toHaveLength(1)
      expect(result[0].variants[0]).toMatchObject({
        id: 'var_1',
        size: '48',
        color: 'Verde Floresta',
        colorHex: '#234F36',
      })
    })
  })

  describe('getCachedHomeCatalog', () => {
    it('executa count e findMany com select explícito, filtros aplicados e retorno já serializado', async () => {
      mocks.prisma.product.count.mockResolvedValue(14)
      mocks.prisma.product.findMany.mockResolvedValue([buildSelectedProductCard()])

      const result = await getCachedHomeCatalog({
        disponibilidade: 'READY_TO_SHIP',
        categoria: 'vestidos-e-vestidos-curtos',
        busca: 'linho',
        tamanho: '48',
        ordem: 'menor-preco',
        page: 2,
        isCatalogView: true,
      })

      expect(mocks.unstableCache).toHaveBeenCalledWith(
        expect.any(Function),
        [
          'catalog:home',
          'READY_TO_SHIP',
          'vestidos-e-vestidos-curtos',
          'linho',
          '48',
          'menor-preco',
          'true',
          '2',
        ],
        { tags: ['products'], revalidate: 60 }
      )

      const countArg = mocks.prisma.product.count.mock.calls[0][0]
      expect(countArg.where).toMatchObject({
        active: true,
        availability: AvailabilityType.READY_TO_SHIP,
        category: { slug: 'vestidos-e-vestidos-curtos' },
        variants: { some: { size: '48', color: { not: '' } } },
      })
      expect(countArg.where.OR).toHaveLength(4)

      const findManyArg = mocks.prisma.product.findMany.mock.calls[0][0]
      expect(findManyArg).toMatchObject({
        orderBy: { price: 'asc' },
        select: PRODUCT_CARD_SELECT,
        take: PAGE_SIZE,
        skip: PAGE_SIZE,
      })
      expect(findManyArg).not.toHaveProperty('include')

      expect(result.totalProducts).toBe(14)
      expect(result.products).toHaveLength(1)
      expect(typeof result.products[0].price).toBe('number')
      expect(result.products[0].price).toBe(389.9)
      expect(result.products[0].variants).toHaveLength(1)
    })
  })

  describe('getCachedProductBySlug', () => {
    it('usa tags [products, product:<slug>], revalidate 120, select explícito e serializa medidas/preços', async () => {
      mocks.prisma.product.findUnique.mockResolvedValue(buildSelectedProductDetail())

      const result = await getCachedProductBySlug('Vestido-Midi-Linho')

      expect(mocks.unstableCache).toHaveBeenCalledWith(
        expect.any(Function),
        ['catalog:product-by-slug', 'vestido-midi-linho'],
        {
          tags: ['products', 'product:vestido-midi-linho'],
          revalidate: 120,
        }
      )
      expect(mocks.prisma.product.findUnique).toHaveBeenCalledWith({
        where: { slug: 'Vestido-Midi-Linho', active: true },
        select: PRODUCT_DETAIL_SELECT,
      })
      expect(mocks.prisma.product.findFirst).not.toHaveBeenCalled()
      expect(result).toMatchObject({
        id: 'prod_1',
        slug: 'vestido-midi-linho',
        price: 389.9,
        originalPrice: 449.9,
        category: { name: 'Vestidos', slug: 'vestidos-e-vestidos-curtos' },
      })
      expect(result?.variants[0]).toMatchObject({
        bustCm: 112,
        waistCm: 96,
        hipCm: 120,
        lengthCm: 115,
      })
    })

    it('faz fallback case-insensitive em findFirst quando findUnique não encontra e retorna null se inexistente', async () => {
      mocks.prisma.product.findUnique.mockResolvedValue(null)
      mocks.prisma.product.findFirst.mockResolvedValue(null)

      const result = await getCachedProductBySlug('peca-inexistente')

      expect(mocks.prisma.product.findFirst).toHaveBeenCalledWith({
        where: {
          active: true,
          OR: [
            { slug: { equals: 'peca-inexistente', mode: 'insensitive' } },
            { name: { equals: 'peca-inexistente', mode: 'insensitive' } },
          ],
        },
        select: PRODUCT_DETAIL_SELECT,
      })
      expect(result).toBeNull()
    })
  })

  describe('getCachedRelatedProducts', () => {
    it('usa tag products, revalidate 120, select enxuto e exclui o item atual mantendo até 4 peças', async () => {
      mocks.prisma.product.findMany.mockResolvedValue([
        buildSelectedProductCard({ id: 'prod_1', slug: 'slug-1' }),
        buildSelectedProductCard({ id: 'prod_2', slug: 'slug-2' }),
        buildSelectedProductCard({ id: 'prod_3', slug: 'slug-3' }),
        buildSelectedProductCard({ id: 'prod_4', slug: 'slug-4' }),
        buildSelectedProductCard({ id: 'prod_5', slug: 'slug-5' }),
      ])

      const related = await getCachedRelatedProducts('prod_1')

      expect(mocks.unstableCache).toHaveBeenCalledWith(
        expect.any(Function),
        ['catalog:related-products'],
        { tags: ['products'], revalidate: 120 }
      )
      expect(mocks.prisma.product.findMany).toHaveBeenCalledWith({
        where: { active: true },
        select: PRODUCT_CARD_SELECT,
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
        take: 5,
      })
      expect(related.map((p) => p.id)).toEqual(['prod_2', 'prod_3', 'prod_4', 'prod_5'])
    })
  })
})
