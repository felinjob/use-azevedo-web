import { AvailabilityType } from '@prisma/client'
import { describe, expect, it } from 'vitest'
import {
  generateUniqueSku,
  normalizeHex,
  prepareVariantPayloads,
} from '@/lib/products/sku'
import {
  productFormSchema,
  serializeMutatedProduct,
} from '@/lib/validations/product'

describe('src/lib/products/sku.ts (S3.2 — utilitários puros de SKU e cor)', () => {
  describe('normalizeHex', () => {
    it('normaliza hex válido com ou sem # para maiúsculas', () => {
      expect(normalizeHex('#234f36')).toBe('#234F36')
      expect(normalizeHex('  faf8f5 ')).toBe('#FAF8F5')
    })

    it('faz fallback para #141414 quando o valor é vazio ou inválido', () => {
      expect(normalizeHex(undefined)).toBe('#141414')
      expect(normalizeHex('')).toBe('#141414')
      expect(normalizeHex('#FFF')).toBe('#141414')
      expect(normalizeHex('verde')).toBe('#141414')
    })
  })

  describe('generateUniqueSku', () => {
    it('gera SKU no padrão UA-<SLUG5>-<COR3>-<TAM>-<HASH> removendo acentos', () => {
      const sku = generateUniqueSku('vestido-linho', 'Café Escuro', '48')
      expect(sku).toMatch(/^UA-VESTI-CAF-48-[A-Z0-9]+$/)
    })

    it('usa fallbacks PECA e COR quando slug ou cor estão vazios', () => {
      const sku = generateUniqueSku('', '', 'G1')
      expect(sku).toMatch(/^UA-PECA-COR-G1-[A-Z0-9]+$/)
    })
  })

  describe('prepareVariantPayloads', () => {
    it('filtra variantes sem cor/tamanho, normaliza campos e deduplica SKUs', () => {
      const result = prepareVariantPayloads('blazer-linho', [
        {
          id: 'var_1',
          size: ' 48 ',
          color: ' Terracota ',
          colorHex: 'a54c33',
          sku: 'ua-blz-01',
          stockQuantity: 5,
          bustCm: 110,
          waistCm: 92,
          hipCm: 118,
          lengthCm: 74,
        },
        {
          size: '50',
          color: 'Terracota',
          colorHex: 'invalid',
          sku: 'ua-blz-01',
          stockQuantity: -2,
          bustCm: null,
          waistCm: null,
          hipCm: null,
          lengthCm: null,
        },
        {
          size: '  ',
          color: 'Preto',
          colorHex: '#141414',
          sku: 'IGNORED',
          stockQuantity: 1,
          bustCm: null,
          waistCm: null,
          hipCm: null,
          lengthCm: null,
        },
      ])

      expect(result).toHaveLength(2)
      expect(result[0]).toEqual({
        id: 'var_1',
        size: '48',
        color: 'Terracota',
        colorHex: '#A54C33',
        sku: 'UA-BLZ-01',
        stockQuantity: 5,
        bustCm: 110,
        waistCm: 92,
        hipCm: 118,
        lengthCm: 74,
      })
      expect(result[1]).toMatchObject({
        size: '50',
        color: 'Terracota',
        colorHex: '#141414',
        stockQuantity: 0,
      })
      expect(result[1].sku).not.toBe('UA-BLZ-01')
      expect(result[1].sku).toMatch(/^UA-BLAZE-TER-50-[A-Z0-9]+$/)
    })
  })
})

describe('src/lib/validations/product.ts (S3.2 — schema Zod e serialização)', () => {
  it('valida e normaliza payload de produto válido', () => {
    const parsed = productFormSchema.safeParse({
      name: '  Conjunto Alfaiataria  ',
      slug: '  Conjunto-Alfaiataria ',
      categoryId: 'cat_1',
      price: 499.9,
      originalPrice: null,
      description: '  Descrição editorial  ',
      availability: AvailabilityType.READY_TO_SHIP,
      productionTimeDays: 0,
      fabricDetails: '  Linho puro  ',
      featured: false,
      active: true,
      images: ['https://example.com/1.webp'],
      variants: [],
    })

    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.name).toBe('Conjunto Alfaiataria')
      expect(parsed.data.slug).toBe('conjunto-alfaiataria')
      expect(parsed.data.description).toBe('Descrição editorial')
    }
  })

  it('serializa objetos semelhantes a Prisma Decimal para numbers puros', () => {
    const fakeDecimal = (n: number) => ({ toString: () => String(n), valueOf: () => n })
    const serialized = serializeMutatedProduct({
      id: 'prod_1',
      name: 'Calça Pantalona',
      slug: 'calca-pantalona',
      description: 'Corte reto',
      price: fakeDecimal(329.5),
      originalPrice: fakeDecimal(389.9),
      availability: AvailabilityType.READY_TO_SHIP,
      productionTimeDays: 0,
      fabricDetails: 'Crepe',
      featured: true,
      active: true,
      images: [],
      categoryId: 'cat_1',
      variants: [
        {
          id: 'var_1',
          productId: 'prod_1',
          size: '46',
          color: 'Preto',
          colorHex: '#141414',
          sku: 'UA-CALCA-PRE-46-12345',
          stockQuantity: 2,
          bustCm: null,
          waistCm: fakeDecimal(88),
          hipCm: fakeDecimal(112),
          lengthCm: fakeDecimal(108),
        },
      ],
    })

    expect(serialized.price).toBe(329.5)
    expect(serialized.originalPrice).toBe(389.9)
    expect(serialized.variants?.[0]).toMatchObject({
      bustCm: null,
      waistCm: 88,
      hipCm: 112,
      lengthCm: 108,
    })
  })
})
