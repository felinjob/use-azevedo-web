import crypto from 'node:crypto'
import { NextRequest } from 'next/server'
import { PaymentMethod } from '@prisma/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const prismaMocks = vi.hoisted(() => {
  const txMock = {
    order: {
      updateMany: vi.fn(),
    },
    payment: {
      upsert: vi.fn(),
    },
    productVariant: {
      update: vi.fn(),
    },
  }

  const prisma = {
    order: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(),
  }

  const revalidateTag = vi.fn()

  return { prisma, txMock, revalidateTag }
})

vi.mock('@/lib/prisma', () => ({
  default: prismaMocks.prisma,
}))

vi.mock('next/cache', () => ({
  revalidateTag: prismaMocks.revalidateTag,
}))

import { POST } from '@/app/api/webhooks/infinitepay/route'

const TEST_WEBHOOK_KEY = 'use-azevedo-vitest-hmac-key'
const WEBHOOK_URL = 'http://localhost:3000/api/webhooks/infinitepay'

function signPayload(rawBody: string, secret: string = TEST_WEBHOOK_KEY): string {
  return crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
}

function buildWebhookRequest(
  rawBody: string,
  headers: Record<string, string> = {}
): NextRequest {
  return new NextRequest(WEBHOOK_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...headers,
    },
    body: rawBody,
  })
}

describe('POST /api/webhooks/infinitepay (S0.4 — caracterização HMAC P0)', () => {
  const originalSecret = process.env.INFINITEPAY_WEBHOOK_SECRET

  beforeEach(() => {
    vi.clearAllMocks()
    process.env.INFINITEPAY_WEBHOOK_SECRET = TEST_WEBHOOK_KEY
    prismaMocks.txMock.order.updateMany.mockResolvedValue({ count: 1 })
    prismaMocks.txMock.payment.upsert.mockResolvedValue({ id: 'pay_1', status: 'APPROVED' })
    prismaMocks.txMock.productVariant.update.mockResolvedValue({ id: 'var_1' })
    prismaMocks.prisma.$transaction.mockImplementation(
      async (cb: (tx: typeof prismaMocks.txMock) => Promise<unknown>) => cb(prismaMocks.txMock)
    )
  })

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.INFINITEPAY_WEBHOOK_SECRET
    } else {
      process.env.INFINITEPAY_WEBHOOK_SECRET = originalSecret
    }
    vi.restoreAllMocks()
  })

  it('retorna 500 quando INFINITEPAY_WEBHOOK_SECRET não está configurado', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    delete process.env.INFINITEPAY_WEBHOOK_SECRET

    const rawBody = JSON.stringify({ order_nsu: 'UA-12345678' })
    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signPayload(rawBody) })
    )

    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ error: 'Internal Server Error' })
    expect(prismaMocks.prisma.order.findUnique).not.toHaveBeenCalled()
    expect(errorSpy).toHaveBeenCalled()
  })

  it('rejeita com 401 quando o header de assinatura está ausente', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const rawBody = JSON.stringify({ order_nsu: 'UA-12345678' })

    const res = await POST(buildWebhookRequest(rawBody))

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: 'Unauthorized: Missing signature' })
    expect(prismaMocks.prisma.order.findUnique).not.toHaveBeenCalled()
    expect(warnSpy).toHaveBeenCalled()
  })

  it('rejeita com 401 quando a assinatura HMAC-SHA256 tem mesmo tamanho mas é inválida (spoofing)', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const rawBody = JSON.stringify({ order_nsu: 'UA-12345678' })
    const wrongSignature = signPayload(rawBody, 'wrong-secret-key')

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': wrongSignature })
    )

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: 'Unauthorized: Invalid signature' })
    expect(prismaMocks.prisma.order.findUnique).not.toHaveBeenCalled()
    expect(warnSpy).toHaveBeenCalled()
  })

  it('rejeita com 401 (sem estourar RangeError 500) quando o tamanho do header diverge do digest SHA-256', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const rawBody = JSON.stringify({ order_nsu: 'UA-12345678' })

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': 'short-invalid-sig' })
    )

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: 'Unauthorized: Invalid signature' })
    expect(prismaMocks.prisma.order.findUnique).not.toHaveBeenCalled()
    expect(warnSpy).toHaveBeenCalled()
  })

  it('retorna 400 quando a assinatura é válida mas falta order_nsu no payload', async () => {
    const rawBody = JSON.stringify({ transaction_nsu: 'TX-999', capture_method: 'pix' })
    const signature = signPayload(rawBody)

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signature })
    )

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Missing order_nsu' })
    expect(prismaMocks.prisma.order.findUnique).not.toHaveBeenCalled()
  })

  it('aceita header alternativo x-signature e retorna 200 sem transação quando o pedido não existe', async () => {
    prismaMocks.prisma.order.findUnique.mockResolvedValue(null)
    const rawBody = JSON.stringify({
      order_nsu: 'UA-INEXISTENTE',
      transaction_nsu: 'TX-404',
      capture_method: 'pix',
    })

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-signature': signPayload(rawBody) })
    )

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ received: true })
    expect(prismaMocks.prisma.$transaction).not.toHaveBeenCalled()
  })

  it('aprova pedido PENDING pago via PIX, persiste Payment e decrementa estoque na transação', async () => {
    const payload = {
      order_nsu: 'UA-ABCD1234',
      transaction_nsu: 'IP-TX-001',
      capture_method: 'pix',
    }
    const rawBody = JSON.stringify(payload)

    prismaMocks.prisma.order.findUnique.mockResolvedValue({
      id: 'ord_1',
      orderNumber: 'UA-ABCD1234',
      status: 'PENDING',
      payment: null,
      items: [
        { id: 'oi_1', variantId: 'var_1', quantity: 2, product: { availability: 'READY_TO_SHIP' } },
        { id: 'oi_2', variantId: 'var_2', quantity: 1, product: { availability: 'READY_TO_SHIP' } },
      ],
    })

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signPayload(rawBody) })
    )

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ received: true })
    expect(prismaMocks.prisma.$transaction).toHaveBeenCalledTimes(1)
    expect(prismaMocks.txMock.order.updateMany).toHaveBeenCalledWith({
      where: { id: 'ord_1', status: { not: 'PAID' } },
      data: { status: 'PAID' },
    })
    expect(prismaMocks.txMock.payment.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { orderId: 'ord_1' },
        update: expect.objectContaining({
          status: 'APPROVED',
          method: PaymentMethod.PIX,
          gatewayTransactionId: 'IP-TX-001',
          metadata: payload,
        }),
        create: expect.objectContaining({
          orderId: 'ord_1',
          status: 'APPROVED',
          method: PaymentMethod.PIX,
          gatewayTransactionId: 'IP-TX-001',
          metadata: payload,
        }),
      })
    )
    expect(prismaMocks.txMock.productVariant.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'var_1' },
      data: { stockQuantity: { decrement: 2 } },
    })
    expect(prismaMocks.txMock.productVariant.update).toHaveBeenNthCalledWith(2, {
      where: { id: 'var_2' },
      data: { stockQuantity: { decrement: 1 } },
    })
  })

  it('mapeia capture_method diferente de pix para PaymentMethod.CREDIT_CARD', async () => {
    const payload = {
      order_nsu: 'UA-CARD5678',
      transaction_nsu: 'IP-TX-002',
      capture_method: 'credit_card',
    }
    const rawBody = JSON.stringify(payload)

    prismaMocks.prisma.order.findUnique.mockResolvedValue({
      id: 'ord_2',
      orderNumber: 'UA-CARD5678',
      status: 'PENDING',
      payment: null,
      items: [
        { id: 'oi_3', variantId: 'var_3', quantity: 1, product: { availability: 'READY_TO_SHIP' } },
      ],
    })

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signPayload(rawBody) })
    )

    expect(res.status).toBe(200)
    expect(prismaMocks.txMock.payment.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          method: PaymentMethod.CREDIT_CARD,
        }),
      })
    )
  })

  it('não reprocessa pedido que já se encontra com status PAID', async () => {
    const rawBody = JSON.stringify({
      order_nsu: 'UA-PAID9999',
      transaction_nsu: 'IP-TX-003',
      capture_method: 'pix',
    })

    prismaMocks.prisma.order.findUnique.mockResolvedValue({
      id: 'ord_paid',
      orderNumber: 'UA-PAID9999',
      status: 'PAID',
      payment: { id: 'pay_paid', status: 'APPROVED' },
      items: [{ id: 'oi_paid', variantId: 'var_paid', quantity: 1 }],
    })

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signPayload(rawBody) })
    )

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ received: true })
    expect(prismaMocks.prisma.$transaction).not.toHaveBeenCalled()
    expect(prismaMocks.txMock.productVariant.update).not.toHaveBeenCalled()
  })

  it('[S0.5] garante idempotência atômica dentro da $transaction sob entregas concorrentes duplicadas do webhook', async () => {
    const payload = {
      order_nsu: 'UA-RACE0001',
      transaction_nsu: 'IP-TX-RACE',
      capture_method: 'pix',
    }
    const rawBody = JSON.stringify(payload)
    const signature = signPayload(rawBody)

    // Ambas as entregas simultâneas enxergam status PENDING antes do commit
    prismaMocks.prisma.order.findUnique.mockResolvedValue({
      id: 'ord_race',
      orderNumber: 'UA-RACE0001',
      status: 'PENDING',
      payment: null,
      items: [
        { id: 'oi_race', variantId: 'var_race', quantity: 1, product: { availability: 'READY_TO_SHIP' } },
      ],
    })

    // PostgreSQL efetiva apenas o 1º UPDATE condicional (count=1); o concorrente recebe count=0
    prismaMocks.txMock.order.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 })

    const [res1, res2] = await Promise.all([
      POST(buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signature })),
      POST(buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signature })),
    ])

    expect(res1.status).toBe(200)
    expect(res2.status).toBe(200)
    expect(prismaMocks.txMock.order.updateMany).toHaveBeenCalledTimes(2)
    expect(prismaMocks.txMock.order.updateMany).toHaveBeenNthCalledWith(1, {
      where: { id: 'ord_race', status: { not: 'PAID' } },
      data: { status: 'PAID' },
    })
    expect(prismaMocks.txMock.order.updateMany).toHaveBeenNthCalledWith(2, {
      where: { id: 'ord_race', status: { not: 'PAID' } },
      data: { status: 'PAID' },
    })
    // Pagamento e baixa de estoque só podem acontecer exatamente 1 vez
    expect(prismaMocks.txMock.payment.upsert).toHaveBeenCalledTimes(1)
    expect(prismaMocks.txMock.productVariant.update).toHaveBeenCalledTimes(1)
    expect(prismaMocks.txMock.productVariant.update).toHaveBeenCalledWith({
      where: { id: 'var_race' },
      data: { stockQuantity: { decrement: 1 } },
    })
  })

  it('[S0.6] não decrementa stockQuantity físico para itens MADE_TO_ORDER, baixando apenas READY_TO_SHIP', async () => {
    const payload = {
      order_nsu: 'UA-MIXED001',
      transaction_nsu: 'IP-TX-MIXED',
      capture_method: 'pix',
    }
    const rawBody = JSON.stringify(payload)

    prismaMocks.prisma.order.findUnique.mockResolvedValue({
      id: 'ord_mixed',
      orderNumber: 'UA-MIXED001',
      status: 'PENDING',
      payment: null,
      items: [
        { id: 'oi_rts', variantId: 'var_rts', quantity: 2, product: { availability: 'READY_TO_SHIP' } },
        { id: 'oi_mto', variantId: 'var_mto', quantity: 3, product: { availability: 'MADE_TO_ORDER' } },
      ],
    })

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signPayload(rawBody) })
    )

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ received: true })
    expect(prismaMocks.txMock.productVariant.update).toHaveBeenCalledTimes(1)
    expect(prismaMocks.txMock.productVariant.update).toHaveBeenCalledWith({
      where: { id: 'var_rts' },
      data: { stockQuantity: { decrement: 2 } },
    })
  })

  it('[S6.5] chama revalidateTag("products", { expire: 0 }) após confirmação atômica do pagamento', async () => {
    const payload = {
      order_nsu: 'UA-CACHE001',
      transaction_nsu: 'IP-TX-CACHE',
      capture_method: 'pix',
    }
    const rawBody = JSON.stringify(payload)

    prismaMocks.prisma.order.findUnique.mockResolvedValue({
      id: 'ord_cache',
      orderNumber: 'UA-CACHE001',
      status: 'PENDING',
      payment: null,
      items: [
        { id: 'oi_1', variantId: 'var_1', quantity: 1, product: { availability: 'READY_TO_SHIP' } },
      ],
    })
    prismaMocks.txMock.order.updateMany.mockResolvedValue({ count: 1 })

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signPayload(rawBody) })
    )

    expect(res.status).toBe(200)
    expect(prismaMocks.revalidateTag).toHaveBeenCalledTimes(1)
    expect(prismaMocks.revalidateTag).toHaveBeenCalledWith('products', { expire: 0 })
  })

  it('[S6.5] não chama revalidateTag quando entrega duplicada encontra updateMany count === 0', async () => {
    const payload = {
      order_nsu: 'UA-DUP001',
      transaction_nsu: 'IP-TX-DUP',
      capture_method: 'pix',
    }
    const rawBody = JSON.stringify(payload)

    prismaMocks.prisma.order.findUnique.mockResolvedValue({
      id: 'ord_dup',
      orderNumber: 'UA-DUP001',
      status: 'PENDING',
      payment: null,
      items: [
        { id: 'oi_dup', variantId: 'var_dup', quantity: 1, product: { availability: 'READY_TO_SHIP' } },
      ],
    })
    prismaMocks.txMock.order.updateMany.mockResolvedValue({ count: 0 })

    const res = await POST(
      buildWebhookRequest(rawBody, { 'x-infinitepay-signature': signPayload(rawBody) })
    )

    expect(res.status).toBe(200)
    expect(prismaMocks.revalidateTag).not.toHaveBeenCalled()
  })
})
