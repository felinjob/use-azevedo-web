import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetRateLimitStore } from '@/lib/security/rate-limit'

const prismaMock = vi.hoisted(() => ({
  order: {
    findUnique: vi.fn(),
  },
}))

vi.mock('@/lib/prisma', () => ({
  default: prismaMock,
}))

import { GET } from '@/app/api/orders/[orderNumber]/status/route'

function buildRequest(ip = '203.0.113.5'): Request {
  return new Request('https://useazevedo.com.br/api/orders/UA-ABCD1234/status', {
    method: 'GET',
    headers: { 'x-forwarded-for': ip },
  })
}

describe('GET /api/orders/[orderNumber]/status (S6.2)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    resetRateLimitStore()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('retorna 200 sem PII, usa select estrito e preserva receiptUrl confiável da InfinitePay', async () => {
    prismaMock.order.findUnique.mockResolvedValue({
      status: 'PAID',
      payment: {
        status: 'APPROVED',
        method: 'PIX',
        metadata: {
          receipt_url: 'https://recibo.infinitepay.io/comprovante/abc123',
          internal_token: 'segredo-nao-expor',
        },
      },
    })

    const response = await GET(buildRequest(), {
      params: Promise.resolve({ orderNumber: 'ua-abcd1234' }),
    })
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(prismaMock.order.findUnique).toHaveBeenCalledWith({
      where: { orderNumber: 'UA-ABCD1234' },
      select: {
        status: true,
        payment: {
          select: {
            status: true,
            method: true,
            metadata: true,
          },
        },
      },
    })
    expect(body).toEqual({
      status: 'PAID',
      payment: {
        status: 'APPROVED',
        method: 'PIX',
        receiptUrl: 'https://recibo.infinitepay.io/comprovante/abc123',
      },
    })
    expect(JSON.stringify(body)).not.toContain('internal_token')
    expect(body.customer).toBeUndefined()
    expect(body.shippingAddress).toBeUndefined()
  })

  it('rejeita receiptUrl malicioso ou fora do domínio HTTPS da InfinitePay', async () => {
    const maliciousUrls = [
      'https://evil.com/phish',
      'https://evil-infinitepay.io/phish',
      'https://infinitepay.io.attacker.com/phish',
      'http://recibo.infinitepay.io/insecure',
      'javascript:alert(1)',
      'https://user:pass@recibo.infinitepay.io/r/1',
    ]

    for (const [index, maliciousUrl] of maliciousUrls.entries()) {
      prismaMock.order.findUnique.mockResolvedValueOnce({
        status: 'PAID',
        payment: {
          status: 'APPROVED',
          method: 'CREDIT_CARD',
          metadata: { receipt_url: maliciousUrl },
        },
      })

      const response = await GET(buildRequest(`198.51.100.${index + 1}`), {
        params: Promise.resolve({ orderNumber: 'UA-ABCD1234' }),
      })
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.payment.receiptUrl).toBeUndefined()
    }
  })

  it('retorna 400 para orderNumber em formato inválido sem consultar o banco', async () => {
    const invalidNumbers = ['invalid', 'UA-12', 'UA-12345678901234567', '../../etc/passwd', 'UA-AB$%']

    for (const invalidOrderNumber of invalidNumbers) {
      const response = await GET(buildRequest(), {
        params: Promise.resolve({ orderNumber: invalidOrderNumber }),
      })
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.error).toBe('Número de pedido inválido.')
    }

    expect(prismaMock.order.findUnique).not.toHaveBeenCalled()
  })

  it('retorna 404 quando o pedido não existe', async () => {
    prismaMock.order.findUnique.mockResolvedValue(null)

    const response = await GET(buildRequest(), {
      params: Promise.resolve({ orderNumber: 'UA-9999AAAA' }),
    })
    const body = await response.json()

    expect(response.status).toBe(404)
    expect(body).toEqual({ error: 'Pedido não encontrado' })
  })

  it('retorna 429 com Retry-After ao exceder 30 requisições por minuto do mesmo IP', async () => {
    prismaMock.order.findUnique.mockResolvedValue({
      status: 'PENDING',
      payment: { status: 'PENDING', method: 'PIX', metadata: null },
    })

    for (let i = 0; i < 30; i += 1) {
      const okRes = await GET(buildRequest('203.0.113.99'), {
        params: Promise.resolve({ orderNumber: 'UA-ABCD1234' }),
      })
      expect(okRes.status).toBe(200)
    }

    const blockedRes = await GET(buildRequest('203.0.113.99'), {
      params: Promise.resolve({ orderNumber: 'UA-ABCD1234' }),
    })
    const blockedBody = await blockedRes.json()

    expect(blockedRes.status).toBe(429)
    expect(Number(blockedRes.headers.get('Retry-After'))).toBeGreaterThanOrEqual(1)
    expect(blockedBody.error).toContain('Muitas requisições')
    expect(prismaMock.order.findUnique).toHaveBeenCalledTimes(30)

    const otherIpRes = await GET(buildRequest('203.0.113.100'), {
      params: Promise.resolve({ orderNumber: 'UA-ABCD1234' }),
    })
    expect(otherIpRes.status).toBe(200)
  })

  it('retorna 500 sanitizado sem vazar detalhes internos do Prisma', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    prismaMock.order.findUnique.mockRejectedValue(
      new Error('PrismaClientKnownRequestError: password authentication failed for user postgres')
    )

    const response = await GET(buildRequest(), {
      params: Promise.resolve({ orderNumber: 'UA-ABCD1234' }),
    })
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body).toEqual({ error: 'Erro interno do servidor' })
    expect(JSON.stringify(body)).not.toContain('Prisma')
    expect(JSON.stringify(body)).not.toContain('postgres')
    expect(consoleSpy).toHaveBeenCalled()
  })
})
