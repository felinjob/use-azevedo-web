import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CheckoutFormData } from '@/lib/validations/checkout'
import type { CartItem } from '@/lib/store/cart'

const prismaMocks = vi.hoisted(() => {
  const txMock = {
    customer: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    address: {
      create: vi.fn(),
    },
    coupon: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    order: {
      create: vi.fn(),
    },
    orderItem: {
      create: vi.fn(),
    },
  }

  const prisma = {
    productVariant: {
      findMany: vi.fn(),
    },
    coupon: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    order: {
      update: vi.fn(),
    },
    payment: {
      upsert: vi.fn(),
    },
    $transaction: vi.fn(),
  }

  return { prisma, txMock }
})

vi.mock('@/lib/prisma', () => ({
  default: prismaMocks.prisma,
}))

import { createOrder } from '@/app/actions/create-order'

function buildFormData(overrides: Partial<CheckoutFormData> = {}): CheckoutFormData {
  return {
    customer: {
      name: 'Maria Azevedo',
      email: 'MARIA@EXEMPLO.COM ',
      phone: '(21) 99999-8888',
      cpf: '123.456.789-09',
    },
    address: {
      zipCode: '01310-100',
      street: 'Av. Paulista',
      number: '1000',
      complement: 'Apto 12',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
    },
    shipping: {
      method: 'CORREIOS_SEDEX',
      price: 0, // Valor propositalmente adulterado pelo cliente
      estimatedDays: 0,
    },
    termsAccepted: true,
    ...overrides,
  }
}

function buildCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    id: 'prod_1-var_1',
    productId: 'prod_1',
    variantId: 'var_1',
    name: 'Vestido Linho Alfaiataria',
    slug: 'vestido-linho-alfaiataria',
    price: 0.01, // Preço propositalmente adulterado pelo cliente
    image: 'https://cdn.supabase.co/products/vestido.jpg',
    size: '48',
    color: 'Verde Floresta',
    availability: 'READY_TO_SHIP',
    productionTimeDays: 0,
    quantity: 2,
    maxStock: 5,
    ...overrides,
  }
}

function buildDbVariant(overrides: Record<string, unknown> = {}) {
  return {
    id: 'var_1',
    productId: 'prod_1',
    size: '48',
    color: 'Verde Floresta',
    stockQuantity: 5,
    product: {
      id: 'prod_1',
      name: 'Vestido Linho Alfaiataria',
      price: 250,
      active: true,
      availability: 'READY_TO_SHIP',
      productionTimeDays: 0,
    },
    ...overrides,
  }
}

describe('createOrder (S0.3 — caracterização P0)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    prismaMocks.txMock.customer.findUnique.mockResolvedValue(null)
    prismaMocks.txMock.customer.create.mockResolvedValue({
      id: 'cust_1',
      cpf: '12345678909',
      email: 'maria@exemplo.com',
      name: 'Maria Azevedo',
      phone: '21999998888',
    })
    prismaMocks.txMock.address.create.mockResolvedValue({ id: 'addr_1' })
    prismaMocks.txMock.order.create.mockImplementation(async ({ data }: { data: { orderNumber: string } }) => ({
      id: 'ord_1',
      orderNumber: data.orderNumber,
    }))
    prismaMocks.txMock.orderItem.create.mockResolvedValue({ id: 'oi_1' })
    prismaMocks.prisma.payment.upsert.mockResolvedValue({ id: 'pay_1' })
    prismaMocks.prisma.order.update.mockResolvedValue({ id: 'ord_1', status: 'CANCELED' })
    prismaMocks.prisma.coupon.update.mockResolvedValue({ id: 'cpn_1' })
    prismaMocks.prisma.$transaction.mockImplementation(
      async (cb: (tx: typeof prismaMocks.txMock) => Promise<unknown>) => cb(prismaMocks.txMock)
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('rejeita sacola vazia sem consultar banco ou gateway', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    const res = await createOrder({
      formData: buildFormData(),
      cartItems: [],
    })

    expect(res).toEqual({ success: false, error: 'Sua sacola está vazia.' })
    expect(prismaMocks.prisma.productVariant.findMany).not.toHaveBeenCalled()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('rejeita variante inexistente, produto inativo e estoque insuficiente em READY_TO_SHIP', async () => {
    prismaMocks.prisma.productVariant.findMany.mockResolvedValueOnce([])
    const missingRes = await createOrder({
      formData: buildFormData(),
      cartItems: [buildCartItem()],
    })
    expect(missingRes.success).toBe(false)
    expect(missingRes.error).toContain('não encontrada')

    prismaMocks.prisma.productVariant.findMany.mockResolvedValueOnce([
      buildDbVariant({
        product: { ...buildDbVariant().product, active: false },
      }),
    ])
    const inactiveRes = await createOrder({
      formData: buildFormData(),
      cartItems: [buildCartItem()],
    })
    expect(inactiveRes.success).toBe(false)
    expect(inactiveRes.error).toContain('não está mais disponível')

    prismaMocks.prisma.productVariant.findMany.mockResolvedValueOnce([
      buildDbVariant({ stockQuantity: 1 }),
    ])
    const stockRes = await createOrder({
      formData: buildFormData(),
      cartItems: [buildCartItem({ quantity: 2 })],
    })
    expect(stockRes.success).toBe(false)
    expect(stockRes.error).toContain('apenas 1 unidade(s)')
  })

  it('permite finalizar peça MADE_TO_ORDER mesmo com stockQuantity = 0', async () => {
    prismaMocks.prisma.productVariant.findMany.mockResolvedValue([
      buildDbVariant({
        stockQuantity: 0,
        product: {
          ...buildDbVariant().product,
          availability: 'MADE_TO_ORDER',
          productionTimeDays: 10,
        },
      }),
    ])
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ url: 'https://checkout.infinitepay.io/link/mto' }), { status: 200 })
    )

    const res = await createOrder({
      formData: buildFormData(),
      cartItems: [buildCartItem({ availability: 'MADE_TO_ORDER', quantity: 1 })],
    })

    expect(res.success).toBe(true)
    expect(res.redirectUrl).toBe('https://checkout.infinitepay.io/link/mto')
  })

  it('rejeita modalidade MOTOBOY_RJ para endereço fora do RJ', async () => {
    prismaMocks.prisma.productVariant.findMany.mockResolvedValue([buildDbVariant()])
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    const res = await createOrder({
      formData: buildFormData({
        shipping: { method: 'MOTOBOY_RJ', price: 0, estimatedDays: 2 },
      }),
      cartItems: [buildCartItem()],
    })

    expect(res).toEqual({
      success: false,
      error: 'A modalidade de entrega selecionada não é válida para este CEP.',
    })
    expect(prismaMocks.prisma.$transaction).not.toHaveBeenCalled()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('ignora preço e frete adulterados do cliente, recalcula no servidor e chama InfinitePay FORA da $transaction', async () => {
    const timeline: string[] = []
    prismaMocks.prisma.productVariant.findMany.mockResolvedValue([buildDbVariant()])
    prismaMocks.prisma.$transaction.mockImplementation(
      async (cb: (tx: typeof prismaMocks.txMock) => Promise<unknown>) => {
        timeline.push('tx:start')
        const result = await cb(prismaMocks.txMock)
        timeline.push('tx:end')
        return result
      }
    )

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      timeline.push('fetch:infinitepay')
      return new Response(
        JSON.stringify({ url: 'https://checkout.infinitepay.io/link/seguro' }),
        { status: 200 }
      )
    })

    const res = await createOrder({
      formData: buildFormData(), // shipping.price = 0 (adulterado) para SEDEX SP
      cartItems: [buildCartItem({ price: 0.01, quantity: 2 })], // price = 0.01 (adulterado)
    })

    expect(res.success).toBe(true)
    expect(res.redirectUrl).toBe('https://checkout.infinitepay.io/link/seguro')

    // Garante que a chamada HTTP externa ocorreu estritamente após o encerramento da $transaction
    expect(timeline).toEqual(['tx:start', 'tx:end', 'fetch:infinitepay'])

    // Garante valores autoritativos gravados no banco (2 x 250 = 500; SEDEX SP = 42.50; total = 542.50)
    expect(prismaMocks.txMock.order.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          subtotal: 500,
          shippingCost: 42.5,
          discount: 0,
          total: 542.5,
          shippingType: 'CORREIOS',
        }),
      })
    )

    // Garante payload InfinitePay em centavos com valores oficiais do servidor
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const [, requestInit] = fetchSpy.mock.calls[0]
    const sentPayload = JSON.parse(String(requestInit?.body))
    expect(sentPayload.items).toEqual([
      { description: 'Vestido Linho Alfaiataria - Tam 48', price: 25000, quantity: 2 },
      { description: 'Frete (CORREIOS)', price: 4250, quantity: 1 },
    ])
    expect(sentPayload.webhook_url).toMatch(/\/api\/webhooks\/infinitepay$/)

    // Garante persistência do paymentUrl retornado
    expect(prismaMocks.prisma.payment.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { orderId: 'ord_1' },
        create: expect.objectContaining({
          paymentUrl: 'https://checkout.infinitepay.io/link/seguro',
          status: 'PENDING',
        }),
      })
    )
  })

  it('valida cupom pelo subtotal oficial, incrementa uso na $transaction e envia desconto negativo à InfinitePay', async () => {
    prismaMocks.prisma.productVariant.findMany.mockResolvedValue([buildDbVariant()])
    const validCoupon = {
      id: 'cpn_vip',
      code: 'VIP10',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderValue: 100,
      maxUses: 10,
      usageCount: 2,
      expiresAt: null,
      isActive: true,
    }
    prismaMocks.prisma.coupon.findUnique.mockResolvedValue(validCoupon)
    prismaMocks.txMock.coupon.findUnique.mockResolvedValue(validCoupon)

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ url: 'https://checkout.infinitepay.io/link/vip' }), { status: 200 })
    )

    const res = await createOrder({
      formData: buildFormData(),
      cartItems: [buildCartItem({ quantity: 2 })],
      couponCode: 'vip10',
    })

    expect(res.success).toBe(true)
    expect(prismaMocks.txMock.coupon.update).toHaveBeenCalledWith({
      where: { id: 'cpn_vip' },
      data: { usageCount: { increment: 1 } },
    })
    expect(prismaMocks.txMock.order.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          subtotal: 500,
          shippingCost: 42.5,
          discount: 50,
          total: 492.5,
          couponId: 'cpn_vip',
        }),
      })
    )

    const [, requestInit] = fetchSpy.mock.calls[0]
    const sentPayload = JSON.parse(String(requestInit?.body))
    expect(sentPayload.items).toContainEqual({
      description: 'Desconto (Cupom: VIP10)',
      price: -5000,
      quantity: 1,
    })
  })

  it('executa rollback compensatório (estorna cupom e cancela pedido) quando a InfinitePay falha com HTTP 500', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    prismaMocks.prisma.productVariant.findMany.mockResolvedValue([buildDbVariant()])
    const validCoupon = {
      id: 'cpn_rb',
      code: 'OFF50',
      discountType: 'FIXED',
      discountValue: 50,
      minOrderValue: null,
      maxUses: 10,
      usageCount: 1,
      expiresAt: null,
      isActive: true,
    }
    prismaMocks.prisma.coupon.findUnique.mockResolvedValue(validCoupon)
    prismaMocks.txMock.coupon.findUnique.mockResolvedValue(validCoupon)

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('gateway unavailable', { status: 500 })
    )

    const res = await createOrder({
      formData: buildFormData(),
      cartItems: [buildCartItem({ quantity: 1 })],
      couponCode: 'OFF50',
    })

    expect(res).toEqual({
      success: false,
      error: 'Não foi possível gerar o link seguro de pagamento da InfinitePay. Tente novamente em instantes.',
    })
    expect(prismaMocks.prisma.coupon.update).toHaveBeenCalledWith({
      where: { id: 'cpn_rb' },
      data: { usageCount: { decrement: 1 } },
    })
    expect(prismaMocks.prisma.order.update).toHaveBeenCalledWith({
      where: { id: 'ord_1' },
      data: { status: 'CANCELED' },
    })
    expect(prismaMocks.prisma.payment.upsert).not.toHaveBeenCalled()
    expect(consoleSpy).toHaveBeenCalled()
  })

  it('executa rollback compensatório quando a InfinitePay retorna 200 sem campo url', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    prismaMocks.prisma.productVariant.findMany.mockResolvedValue([buildDbVariant()])

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
    )

    const res = await createOrder({
      formData: buildFormData(),
      cartItems: [buildCartItem({ quantity: 1 })],
    })

    expect(res.success).toBe(false)
    expect(prismaMocks.prisma.order.update).toHaveBeenCalledWith({
      where: { id: 'ord_1' },
      data: { status: 'CANCELED' },
    })
    expect(prismaMocks.prisma.payment.upsert).not.toHaveBeenCalled()
  })
})
