import { describe, it, expect } from 'vitest'
import {
  ALL_AVAILABLE_SIZES,
  buildSku,
  createInitialProductState,
  initializeColorAndVariantState,
  slugifyProductName,
  suggestCategoryId,
  validateAndBuildProductPayload,
  type ProductFormState,
} from '@/lib/products/product-form-helpers'

describe('product-form-helpers', () => {
  it('preserva Tamanho Único na grade oficial de tamanhos', () => {
    expect(ALL_AVAILABLE_SIZES).toContain('Tamanho Único')
    expect(ALL_AVAILABLE_SIZES).toContain('44')
    expect(ALL_AVAILABLE_SIZES).toContain('G3')
  })

  it('gera slug normalizado sem acentos', () => {
    expect(slugifyProductName('Vestido Alfaiataria Mônaco')).toBe('vestido-alfaiataria-monaco')
  })

  it('sugere categoria com base no nome da peça', () => {
    const categories = [
      { id: 'cat-1', name: 'Novidades' },
      { id: 'cat-2', name: 'Vestidos' },
      { id: 'cat-3', name: 'Conjuntos' },
    ]
    expect(suggestCategoryId('Vestido Longo Seda', 'cat-1', categories)).toBe('cat-2')
    expect(suggestCategoryId('Conjunto Linho', 'cat-1', categories)).toBe('cat-3')
    expect(suggestCategoryId('Vestido Longo', 'cat-3', categories)).toBe('cat-3')
  })

  it('gera SKU no padrão UA-SLUG-COR-TAMANHO-HASH', () => {
    const sku = buildSku('vestido-midi', 'Verde Esmeralda', 'Tamanho Único')
    expect(sku).toMatch(/^UA-VESTI-VER-Tamanho Único-[A-Z0-9]{1,5}$/)
  })

  it('hidrata blocos de cor e variantes mantendo colorLocalId consistente', () => {
    const initial: ProductFormState = {
      id: 'p1',
      name: 'Calça Alfaiataria',
      slug: 'calca-alfaiataria',
      categoryId: 'cat-1',
      price: 259.9,
      originalPrice: null,
      description: 'Modelagem reta',
      availability: 'READY_TO_SHIP',
      productionTimeDays: 7,
      fabricDetails: 'Linho',
      featured: false,
      active: true,
      images: ['https://example.com/1.jpg'],
      variants: [
        {
          id: 'v1',
          size: '46',
          color: 'Marfim',
          colorHex: '#FAF8F5',
          sku: 'UA-CALCA-MAR-46-123',
          stockQuantity: 3,
          bustCm: null,
          waistCm: 92,
          hipCm: 118,
          lengthCm: 105,
        },
        {
          id: 'v2',
          size: 'Tamanho Único',
          color: 'marfim',
          colorHex: '#FAF8F5',
          sku: 'UA-CALCA-MAR-TU-456',
          stockQuantity: 2,
          bustCm: null,
          waistCm: null,
          hipCm: null,
          lengthCm: null,
        },
      ],
    }

    const mapped = initializeColorAndVariantState(initial)
    expect(mapped.colors).toHaveLength(1)
    expect(mapped.colors[0].name).toBe('Marfim')
    expect(mapped.variants).toHaveLength(2)
    expect(mapped.variants[0].colorLocalId).toBe(mapped.colors[0].localId)
    expect(mapped.variants[1].colorLocalId).toBe(mapped.colors[0].localId)
  })

  it('valida e monta payload sincronizando cor, hex, imagens e fitMeta', () => {
    const { formData, fitMeta, colors } = createInitialProductState([
      { id: 'cat-1', name: 'Vestidos' },
    ])
    const block = colors[0]
    const readyForm: ProductFormState = {
      ...formData,
      name: 'Vestido Esmeralda',
      slug: 'vestido-esmeralda',
      description: 'Caimento fluido',
      price: 299.9,
      images: ['https://example.com/foto.jpg'],
      variants: [
        {
          colorLocalId: block.localId,
          size: 'Tamanho Único',
          color: 'Desatualizado',
          colorHex: '#000000',
          sku: 'UA-VESTI-PRE-TU-ABC',
          stockQuantity: 4,
          bustCm: null,
          waistCm: null,
          hipCm: null,
          lengthCm: null,
        },
      ],
    }

    const payload = validateAndBuildProductPayload({
      formData: readyForm,
      fitMeta: { ...fitMeta, stretch: 'moderate' },
      colors: [{ ...block, name: 'Verde Floresta', hex: '#0B3B24' }],
      queueUrls: [],
    })

    expect(payload.variants[0].color).toBe('Verde Floresta')
    expect(payload.variants[0].colorHex).toBe('#0B3B24')
    expect(payload.variants[0].size).toBe('Tamanho Único')
    expect(payload.images).toEqual(['https://example.com/foto.jpg'])
  })

  it('rejeita envio sem fotos ou sem tamanhos selecionados', () => {
    const { formData, fitMeta, colors } = createInitialProductState([
      { id: 'cat-1', name: 'Vestidos' },
    ])
    const base: ProductFormState = {
      ...formData,
      name: 'Peça Teste',
      slug: 'peca-teste',
      description: 'Descrição teste',
    }

    expect(() =>
      validateAndBuildProductPayload({ formData: base, fitMeta, colors, queueUrls: [] }),
    ).toThrow(/foto/)

    expect(() =>
      validateAndBuildProductPayload({
        formData: { ...base, images: ['https://example.com/1.jpg'] },
        fitMeta,
        colors,
        queueUrls: [],
      }),
    ).toThrow(/tamanho/)
  })
})
