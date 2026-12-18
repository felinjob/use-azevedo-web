import { AvailabilityType } from '@prisma/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ProductFormInput } from '@/lib/validations/product'

const mocks = vi.hoisted(() => {
  const getUser = vi.fn()
  const revalidatePath = vi.fn()
  const revalidateTag = vi.fn()

  const txMock = {
    product: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    productVariant: {
      deleteMany: vi.fn(),
      updateMany: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
    },
  }

  const prisma = {
    product: {
      update: vi.fn(),
      delete: vi.fn(),
    },
    productVariant: {
      deleteMany: vi.fn(),
    },
    orderItem: {
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  }

  return {
    getUser,
    revalidatePath,
    revalidateTag,
    txMock,
    prisma,
  }
})

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: {
      getUser: mocks.getUser,
    },
  })),
}))

vi.mock('@/lib/prisma', () => ({
  default: mocks.prisma,
}))

vi.mock('next/cache', () => ({
  revalidatePath: mocks.revalidatePath,
  revalidateTag: mocks.revalidateTag,
}))

import {
  createProduct,
  deleteProduct,
  toggleProductActive,
  updateProduct,
} from '@/app/actions/manage-products'

function buildProductFormState(
  overrides: Partial<ProductFormInput> = {}
): ProductFormInput {
  return {
    name: '  Vestido Midi Alfaiataria  ',
    slug: '  Vestido-Midi-Alfaiataria ',
    categoryId: 'cat_1',
    price: 389.9,
    originalPrice: 449.9,
    description: '  Vestido estruturado em linho misto.  ',
    availability: AvailabilityType.READY_TO_SHIP,
    productionTimeDays: 5,
    fabricDetails: '  70% Viscose, 30% Linho  ',
    featured: true,
    active: true,
    images: ['https://use-azevedo.supabase.co/storage/v1/object/public/products/v1.webp'],
    variants: [
      {
        size: '48',
        color: 'Verde Floresta',
        colorHex: '234f36',
        sku: 'ua-vest-ver-48-abc12',
        stockQuantity: 4,
        bustCm: 112,
        waistCm: 96,
        hipCm: 120,
        lengthCm: 115,
      },
    ],
    ...overrides,
  }
}

function buildDbProduct(overrides: Record<string, unknown> = {}) {
  return {
    id: 'prod_1',
    name: 'Vestido Midi Alfaiataria',
    slug: 'vestido-midi-alfaiataria',
    description: 'Vestido estruturado em linho misto.',
    price: 389.9,
    originalPrice: 449.9,
    availability: AvailabilityType.READY_TO_SHIP,
    productionTimeDays: 0,
    fabricDetails: '70% Viscose, 30% Linho',
    featured: true,
    active: true,
    images: ['https://use-azevedo.supabase.co/storage/v1/object/public/products/v1.webp'],
    categoryId: 'cat_1',
    variants: [
      {
        id: 'var_1',
        productId: 'prod_1',
        size: '48',
        color: 'Verde Floresta',
        colorHex: '#234F36',
        sku: 'UA-VEST-VER-48-ABC12',
        stockQuantity: 4,
        bustCm: 112,
        waistCm: 96,
        hipCm: 120,
        lengthCm: 115,
      },
    ],
    ...overrides,
  }
}

describe('manage-products Server Actions (S3.1 — caracterização Admin)', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mocks.getUser.mockResolvedValue({
      data: { user: { id: 'admin-1', email: 'admin@useazevedo.com.br' } },
    })

    mocks.txMock.product.findUnique.mockResolvedValue(buildDbProduct())
    mocks.txMock.product.create.mockResolvedValue(buildDbProduct())
    mocks.txMock.product.update.mockResolvedValue(buildDbProduct())
    mocks.txMock.productVariant.deleteMany.mockResolvedValue({ count: 0 })
    mocks.txMock.productVariant.updateMany.mockResolvedValue({ count: 0 })
    mocks.txMock.productVariant.update.mockResolvedValue({ id: 'var_1' })
    mocks.txMock.productVariant.create.mockResolvedValue({ id: 'var_2' })

    mocks.prisma.product.update.mockResolvedValue(buildDbProduct({ active: false }))
    mocks.prisma.product.delete.mockResolvedValue(buildDbProduct())
    mocks.prisma.productVariant.deleteMany.mockResolvedValue({ count: 1 })
    mocks.prisma.orderItem.count.mockResolvedValue(0)

    mocks.prisma.$transaction.mockImplementation(async (arg: unknown) => {
      if (typeof arg === 'function') {
        return (arg as (tx: typeof mocks.txMock) => Promise<unknown>)(mocks.txMock)
      }
      if (Array.isArray(arg)) {
        return Promise.all(arg)
      }
      return arg
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('autenticação via supabase.auth.getUser()', () => {
    beforeEach(() => {
      mocks.getUser.mockResolvedValue({ data: { user: null } })
    })

    it('bloqueia createProduct quando não há usuário autenticado', async () => {
      const res = await createProduct(buildProductFormState())

      expect(res).toEqual({
        success: false,
        error: 'Não autorizado: Acesso restrito a administradores.',
      })
      expect(mocks.prisma.$transaction).not.toHaveBeenCalled()
    })

    it('bloqueia updateProduct quando não há usuário autenticado', async () => {
      const res = await updateProduct('prod_1', buildProductFormState())

      expect(res).toEqual({
        success: false,
        error: 'Não autorizado: Acesso restrito a administradores.',
      })
      expect(mocks.prisma.$transaction).not.toHaveBeenCalled()
    })

    it('bloqueia toggleProductActive quando não há usuário autenticado', async () => {
      const res = await toggleProductActive('prod_1', true)

      expect(res).toEqual({
        success: false,
        error: 'Não autorizado: Acesso restrito a administradores.',
      })
      expect(mocks.prisma.product.update).not.toHaveBeenCalled()
    })

    it('bloqueia deleteProduct quando não há usuário autenticado', async () => {
      const res = await deleteProduct('prod_1')

      expect(res).toEqual({
        success: false,
        error: 'Não autorizado: Acesso restrito a administradores.',
      })
      expect(mocks.prisma.orderItem.count).not.toHaveBeenCalled()
    })
  })

  describe('createProduct', () => {
    it('cria produto e variantes em transação normalizando slug, hex, SKU e prazo de produção', async () => {
      const form = buildProductFormState({
        availability: AvailabilityType.MADE_TO_ORDER,
        productionTimeDays: 0,
        variants: [
          {
            size: '48',
            color: 'Verde Floresta',
            colorHex: '234f36',
            sku: 'ua-dup-01',
            stockQuantity: 4,
            bustCm: 112,
            waistCm: 96,
            hipCm: 120,
            lengthCm: 115,
          },
          {
            size: '50',
            color: 'Verde Floresta',
            colorHex: 'invalid-hex',
            sku: 'ua-dup-01', // colisão dentro do mesmo payload deve gerar SKU único
            stockQuantity: -3,
            bustCm: null,
            waistCm: null,
            hipCm: null,
            lengthCm: null,
          },
        ],
      })

      const res = await createProduct(form)

      expect(res.success).toBe(true)
      expect(res.productId).toBe('prod_1')

      const createCall = mocks.txMock.product.create.mock.calls[0][0]
      expect(createCall.data.name).toBe('Vestido Midi Alfaiataria')
      expect(createCall.data.slug).toBe('vestido-midi-alfaiataria')
      expect(createCall.data.productionTimeDays).toBe(7)

      const createdVariants = createCall.data.variants.create
      expect(createdVariants).toHaveLength(2)
      expect(createdVariants[0]).toMatchObject({
        colorHex: '#234F36',
        sku: 'UA-DUP-01',
        stockQuantity: 4,
      })
      expect(createdVariants[1]).toMatchObject({
        colorHex: '#141414',
        stockQuantity: 0,
      })
      expect(createdVariants[1].sku).toMatch(/^UA-VESTI-VER-50-[A-Z0-9]+$/)
      expect(createdVariants[1].sku).not.toBe(createdVariants[0].sku)

      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos/prod_1/editar')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/produto/vestido-midi-alfaiataria')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout')
      expect(res.product).toMatchObject({
        id: 'prod_1',
        slug: 'vestido-midi-alfaiataria',
        price: 389.9,
      })
    })

    it('rejeita payload inválido via Zod antes de abrir transação Prisma', async () => {
      const res = await createProduct(
        buildProductFormState({
          name: '   ',
        })
      )

      expect(res.success).toBe(false)
      expect(res.error).toBe('Informe o nome da peça.')
      expect(mocks.prisma.$transaction).not.toHaveBeenCalled()
      expect(mocks.revalidatePath).not.toHaveBeenCalled()
    })

    it('trata colisão Prisma P2002 em SKU retornando mensagem amigável', async () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      mocks.txMock.product.create.mockRejectedValue({
        code: 'P2002',
        meta: { target: ['sku'] },
      })

      const res = await createProduct(buildProductFormState())

      expect(res).toEqual({
        success: false,
        error:
          'Um código SKU gerado coincidiu com outro existente. Clique em salvar novamente.',
      })
      expect(mocks.revalidatePath).not.toHaveBeenCalled()
      expect(errorSpy).toHaveBeenCalled()
    })

    it('trata colisão Prisma P2002 em slug retornando mensagem amigável', async () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      mocks.txMock.product.create.mockRejectedValue({
        code: 'P2002',
        meta: { target: ['slug'] },
      })

      const res = await createProduct(buildProductFormState())

      expect(res).toEqual({
        success: false,
        error: 'Já existe uma peça cadastrada com essa URL (Slug).',
      })
      expect(errorSpy).toHaveBeenCalled()
    })
  })

  describe('updateProduct', () => {
    it('exclui fisicamente variantes removidas sem OrderItem, arquiva variantes com OrderItem e faz upsert das ativas', async () => {
      const form = buildProductFormState({
        variants: [
          {
            id: 'var_existing',
            size: '48',
            color: 'Preto',
            colorHex: '#141414',
            sku: 'UA-VEST-PRE-48-001',
            stockQuantity: 8,
            bustCm: 112,
            waistCm: 96,
            hipCm: 120,
            lengthCm: 115,
          },
          {
            size: '52',
            color: 'Off White',
            colorHex: '#FAF8F5',
            sku: '',
            stockQuantity: 3,
            bustCm: 122,
            waistCm: 106,
            hipCm: 130,
            lengthCm: 118,
          },
        ],
      })

      const res = await updateProduct('prod_1', form)

      expect(res.success).toBe(true)

      expect(mocks.txMock.productVariant.deleteMany).toHaveBeenCalledWith({
        where: {
          productId: 'prod_1',
          id: { notIn: ['var_existing'] },
          orderItems: { none: {} },
        },
      })

      expect(mocks.txMock.productVariant.updateMany).toHaveBeenCalledWith({
        where: {
          productId: 'prod_1',
          id: { notIn: ['var_existing'] },
        },
        data: {
          color: '',
          colorHex: '',
          stockQuantity: 0,
        },
      })

      expect(mocks.txMock.productVariant.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'var_existing' },
          data: expect.objectContaining({
            size: '48',
            color: 'Preto',
            sku: 'UA-VEST-PRE-48-001',
            stockQuantity: 8,
          }),
        })
      )

      expect(mocks.txMock.productVariant.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            productId: 'prod_1',
            size: '52',
            color: 'Off White',
            stockQuantity: 3,
          }),
        })
      )

      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos/prod_1/editar')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/produto/vestido-midi-alfaiataria')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout')
      expect(res.product).toMatchObject({
        id: 'prod_1',
        slug: 'vestido-midi-alfaiataria',
      })
    })

    it('revalida tanto o slug antigo quanto o novo quando a URL do produto muda e retorna registro atualizado', async () => {
      mocks.txMock.product.findUnique
        .mockResolvedValueOnce({ slug: 'vestido-antigo' })
        .mockResolvedValueOnce(buildDbProduct({ slug: 'vestido-novo-slug' }))
      mocks.txMock.product.update.mockResolvedValue(
        buildDbProduct({ slug: 'vestido-novo-slug' })
      )

      const res = await updateProduct(
        'prod_1',
        buildProductFormState({ slug: 'vestido-novo-slug' })
      )

      expect(res.success).toBe(true)
      expect(res.product).toMatchObject({
        id: 'prod_1',
        slug: 'vestido-novo-slug',
      })
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos/prod_1/editar')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/produto/vestido-antigo')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/produto/vestido-novo-slug')
    })

    it('trata colisão Prisma P2002 em SKU durante atualização', async () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      mocks.txMock.productVariant.update.mockRejectedValue({
        code: 'P2002',
        meta: { target: ['sku'] },
      })

      const form = buildProductFormState({
        variants: [
          {
            id: 'var_existing',
            size: '48',
            color: 'Preto',
            colorHex: '#141414',
            sku: 'UA-EXISTENTE',
            stockQuantity: 5,
            bustCm: null,
            waistCm: null,
            hipCm: null,
            lengthCm: null,
          },
        ],
      })

      const res = await updateProduct('prod_1', form)

      expect(res).toEqual({
        success: false,
        error:
          'O código SKU informado já pertence a outra variante. Tente salvar novamente.',
      })
      expect(errorSpy).toHaveBeenCalled()
    })
  })

  describe('toggleProductActive', () => {
    it('inverte o status active e revalida rotas admin e loja', async () => {
      const res = await toggleProductActive('prod_1', true)

      expect(res.success).toBe(true)
      expect(mocks.prisma.product.update).toHaveBeenCalledWith({
        where: { id: 'prod_1' },
        data: { active: false },
      })
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos/prod_1/editar')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/produto/vestido-midi-alfaiataria')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout')
      expect(res.product).toMatchObject({
        id: 'prod_1',
        active: false,
      })
    })
  })

  describe('deleteProduct', () => {
    it('arquiva logicamente (active: false, featured: false) quando existem OrderItem vinculados', async () => {
      mocks.prisma.orderItem.count.mockResolvedValue(3)

      const res = await deleteProduct('prod_1')

      expect(res.success).toBe(true)
      expect(res.archived).toBe(true)
      expect(mocks.prisma.product.update).toHaveBeenCalledWith({
        where: { id: 'prod_1' },
        data: { active: false, featured: false },
      })
      expect(mocks.prisma.productVariant.deleteMany).not.toHaveBeenCalled()
      expect(mocks.prisma.product.delete).not.toHaveBeenCalled()
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos/prod_1/editar')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/produto/vestido-midi-alfaiataria')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout')
      expect(res.product).toMatchObject({
        id: 'prod_1',
        active: false,
      })
    })

    it('exclui fisicamente variantes e produto em transação quando não há OrderItem vinculado', async () => {
      mocks.prisma.orderItem.count.mockResolvedValue(0)

      const res = await deleteProduct('prod_1')

      expect(res.success).toBe(true)
      expect(res.archived).toBe(false)
      expect(mocks.prisma.productVariant.deleteMany).toHaveBeenCalledWith({
        where: { productId: 'prod_1' },
      })
      expect(mocks.prisma.product.delete).toHaveBeenCalledWith({
        where: { id: 'prod_1' },
      })
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/produtos/prod_1/editar')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/produto/vestido-midi-alfaiataria')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/')
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout')
      expect(res.product).toMatchObject({
        id: 'prod_1',
        slug: 'vestido-midi-alfaiataria',
      })
    })
  })

  describe('invalidação imediata por tags (S6.3 — revalidateTag Next.js 16)', () => {
    it('chama revalidateTag para products e product:<slug> com { expire: 0 } em createProduct', async () => {
      const res = await createProduct(buildProductFormState())

      expect(res.success).toBe(true)
      expect(mocks.revalidateTag).toHaveBeenCalledWith('products', { expire: 0 })
      expect(mocks.revalidateTag).toHaveBeenCalledWith(
        'product:vestido-midi-alfaiataria',
        { expire: 0 }
      )
    })

    it('chama revalidateTag para products, slug antigo e slug novo em updateProduct', async () => {
      mocks.txMock.product.findUnique
        .mockResolvedValueOnce({ slug: 'vestido-antigo' })
        .mockResolvedValueOnce(buildDbProduct({ slug: 'vestido-novo-slug' }))
      mocks.txMock.product.update.mockResolvedValue(
        buildDbProduct({ slug: 'vestido-novo-slug' })
      )

      const res = await updateProduct(
        'prod_1',
        buildProductFormState({ slug: 'vestido-novo-slug' })
      )

      expect(res.success).toBe(true)
      expect(mocks.revalidateTag).toHaveBeenCalledWith('products', { expire: 0 })
      expect(mocks.revalidateTag).toHaveBeenCalledWith('product:vestido-antigo', {
        expire: 0,
      })
      expect(mocks.revalidateTag).toHaveBeenCalledWith('product:vestido-novo-slug', {
        expire: 0,
      })
    })

    it('chama revalidateTag para products e product:<slug> em toggleProductActive', async () => {
      const res = await toggleProductActive('prod_1', true)

      expect(res.success).toBe(true)
      expect(mocks.revalidateTag).toHaveBeenCalledWith('products', { expire: 0 })
      expect(mocks.revalidateTag).toHaveBeenCalledWith(
        'product:vestido-midi-alfaiataria',
        { expire: 0 }
      )
    })

    it('chama revalidateTag para products e product:<slug> em deleteProduct (arquivado e excluído)', async () => {
      mocks.prisma.orderItem.count.mockResolvedValueOnce(2)
      const archivedRes = await deleteProduct('prod_1')

      expect(archivedRes.success).toBe(true)
      expect(mocks.revalidateTag).toHaveBeenCalledWith('products', { expire: 0 })
      expect(mocks.revalidateTag).toHaveBeenCalledWith(
        'product:vestido-midi-alfaiataria',
        { expire: 0 }
      )

      vi.clearAllMocks()
      mocks.getUser.mockResolvedValue({
        data: { user: { id: 'admin-1', email: 'admin@useazevedo.com.br' } },
      })
      mocks.prisma.orderItem.count.mockResolvedValueOnce(0)
      mocks.prisma.product.delete.mockResolvedValueOnce(buildDbProduct())

      const deletedRes = await deleteProduct('prod_1')

      expect(deletedRes.success).toBe(true)
      expect(mocks.revalidateTag).toHaveBeenCalledWith('products', { expire: 0 })
      expect(mocks.revalidateTag).toHaveBeenCalledWith(
        'product:vestido-midi-alfaiataria',
        { expire: 0 }
      )
    })

    it('não chama revalidateTag quando payload é rejeitado pela validação Zod', async () => {
      const res = await createProduct(buildProductFormState({ name: '   ' }))

      expect(res.success).toBe(false)
      expect(mocks.revalidateTag).not.toHaveBeenCalled()
    })
  })
})
