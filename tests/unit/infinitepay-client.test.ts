import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  buildInfinitePayPayload,
  compensateFailedOrderLink,
  createInfinitePayCheckoutLink,
  type InfinitePayCompensationClient,
} from '@/lib/payments/infinitepay-client'

describe('infinitepay-client', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('buildInfinitePayPayload', () => {
    it('monta itens, frete positivo e desconto negativo em centavos com URLs e telefone +55', () => {
      const payload = buildInfinitePayPayload({
        orderNumber: 'UA-1234ABCD',
        items: [
          {
            productName: 'Vestido Linho Alfaiataria',
            variantSize: '48',
            unitPrice: 249.9,
            quantity: 2,
          },
        ],
        shippingCost: 42.5,
        shippingType: 'CORREIOS',
        discount: 50,
        couponCode: 'VIP50',
        customer: {
          name: ' Maria Azevedo ',
          email: ' MARIA@EXEMPLO.COM ',
          phone: '(21) 99999-8888',
        },
        baseUrl: 'https://useazevedo.vercel.app',
        handle: 'useazevedo',
      })

      expect(payload).toEqual({
        handle: 'useazevedo',
        order_nsu: 'UA-1234ABCD',
        redirect_url: 'https://useazevedo.vercel.app/pedido/UA-1234ABCD',
        webhook_url: 'https://useazevedo.vercel.app/api/webhooks/infinitepay',
        items: [
          {
            description: 'Vestido Linho Alfaiataria - Tam 48',
            price: 24990,
            quantity: 2,
          },
          {
            description: 'Frete (CORREIOS)',
            price: 4250,
            quantity: 1,
          },
          {
            description: 'Desconto (Cupom: VIP50)',
            price: -5000,
            quantity: 1,
          },
        ],
        customer: {
          name: 'Maria Azevedo',
          email: 'maria@exemplo.com',
          phone_number: '+5521999998888',
        },
      })
    })

    it('omite linhas de frete e desconto quando iguais a zero', () => {
      const payload = buildInfinitePayPayload({
        orderNumber: 'UA-FREE0001',
        items: [
          {
            productName: 'Blazer Alfaiataria',
            variantSize: '46',
            unitPrice: 300,
            quantity: 1,
          },
        ],
        shippingCost: 0,
        shippingType: 'PICKUP',
        discount: 0,
        customer: {
          name: 'Ana Silva',
          email: 'ana@exemplo.com',
          phone: '5521988887777',
        },
        baseUrl: 'http://localhost:3000',
        handle: 'useazevedo',
      })

      expect(payload.items).toEqual([
        {
          description: 'Blazer Alfaiataria - Tam 46',
          price: 30000,
          quantity: 1,
        },
      ])
      expect(payload.customer.phone_number).toBe('+5521988887777')
    })

    it('usa rótulos padrão quando shippingType ou couponCode não são informados', () => {
      const payload = buildInfinitePayPayload({
        orderNumber: 'UA-FALLBACK',
        items: [
          {
            productName: 'Saia Midi',
            variantSize: '50',
            unitPrice: 180,
            quantity: 1,
          },
        ],
        shippingCost: 20,
        discount: 10,
        customer: {
          name: 'Carla',
          email: 'carla@exemplo.com',
          phone: '21977776666',
        },
        baseUrl: 'http://localhost:3000',
        handle: 'useazevedo',
      })

      expect(payload.items[1]).toEqual({
        description: 'Frete (Entrega)',
        price: 2000,
        quantity: 1,
      })
      expect(payload.items[2]).toEqual({
        description: 'Desconto (Cupom: OFF)',
        price: -1000,
        quantity: 1,
      })
    })
  })

  describe('createInfinitePayCheckoutLink', () => {
    const samplePayload = buildInfinitePayPayload({
      orderNumber: 'UA-TESTLINK',
      items: [
        { productName: 'Vestido', variantSize: '48', unitPrice: 200, quantity: 1 },
      ],
      shippingCost: 0,
      discount: 0,
      customer: { name: 'Maria', email: 'maria@exemplo.com', phone: '21999998888' },
      baseUrl: 'http://localhost:3000',
      handle: 'useazevedo',
    })

    it('envia POST para /links e retorna a url de pagamento', async () => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ url: 'https://checkout.infinitepay.io/link/ok' }), {
          status: 200,
        })
      )

      const url = await createInfinitePayCheckoutLink(samplePayload, {
        apiUrl: 'https://api.checkout.infinitepay.io',
      })

      expect(url).toBe('https://checkout.infinitepay.io/link/ok')
      expect(fetchSpy).toHaveBeenCalledWith(
        'https://api.checkout.infinitepay.io/links',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(samplePayload),
        })
      )
    })

    it('lança erro quando gateway responde com status HTTP de falha', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response('service unavailable', { status: 503 })
      )

      await expect(
        createInfinitePayCheckoutLink(samplePayload, {
          apiUrl: 'https://api.checkout.infinitepay.io',
        })
      ).rejects.toThrow('Falha no gateway InfinitePay (503)')
    })

    it('lança erro quando resposta 200 não contém url válida', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
      )

      await expect(
        createInfinitePayCheckoutLink(samplePayload, {
          apiUrl: 'https://api.checkout.infinitepay.io',
        })
      ).rejects.toThrow('Resposta inválida da InfinitePay.')
    })
  })

  describe('compensateFailedOrderLink', () => {
    it('estorna cupom e cancela pedido quando couponId está presente', async () => {
      const dbMock: InfinitePayCompensationClient = {
        coupon: { update: vi.fn().mockResolvedValue({ id: 'cpn_1' }) },
        order: { update: vi.fn().mockResolvedValue({ id: 'ord_1', status: 'CANCELED' }) },
      }

      await compensateFailedOrderLink({ orderId: 'ord_1', couponId: 'cpn_1' }, dbMock)

      expect(dbMock.coupon.update).toHaveBeenCalledWith({
        where: { id: 'cpn_1' },
        data: { usageCount: { decrement: 1 } },
      })
      expect(dbMock.order.update).toHaveBeenCalledWith({
        where: { id: 'ord_1' },
        data: { status: 'CANCELED' },
      })
    })

    it('cancela apenas o pedido quando não há cupom', async () => {
      const dbMock: InfinitePayCompensationClient = {
        coupon: { update: vi.fn().mockResolvedValue(undefined) },
        order: { update: vi.fn().mockResolvedValue({ id: 'ord_2', status: 'CANCELED' }) },
      }

      await compensateFailedOrderLink({ orderId: 'ord_2' }, dbMock)

      expect(dbMock.coupon.update).not.toHaveBeenCalled()
      expect(dbMock.order.update).toHaveBeenCalledWith({
        where: { id: 'ord_2' },
        data: { status: 'CANCELED' },
      })
    })

    it('absorve erros de banco na compensação para não mascarar o retorno ao cliente', async () => {
      const dbMock: InfinitePayCompensationClient = {
        coupon: { update: vi.fn().mockRejectedValue(new Error('db coupon err')) },
        order: { update: vi.fn().mockRejectedValue(new Error('db order err')) },
      }

      await expect(
        compensateFailedOrderLink({ orderId: 'ord_3', couponId: 'cpn_3' }, dbMock)
      ).resolves.toBeUndefined()

      expect(dbMock.coupon.update).toHaveBeenCalledTimes(1)
      expect(dbMock.order.update).toHaveBeenCalledTimes(1)
    })
  })
})
