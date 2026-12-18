import { describe, expect, it } from 'vitest'
import {
  calculateFinalOrderTotal,
  calculateOrderPricing,
  mapShippingMethodToType,
  resolveOrderShipping,
  validateAndPriceOrderItems,
  type DbVariantWithProduct,
} from '@/lib/orders/calculate-order-totals'

function makeDbVariant(overrides: Partial<DbVariantWithProduct> = {}): DbVariantWithProduct {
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

describe('calculate-order-totals (camada pura)', () => {
  describe('validateAndPriceOrderItems', () => {
    it('rejeita variante ausente no mapa do banco', () => {
      const result = validateAndPriceOrderItems(
        [{ variantId: 'var_inexistente', quantity: 1 }],
        new Map()
      )

      expect(result).toEqual({
        ok: false,
        error: 'Peça não encontrada no catálogo ou variante descontinuada.',
      })
    })

    it('rejeita produto inativo', () => {
      const variant = makeDbVariant({
        product: { ...makeDbVariant().product, active: false },
      })
      const result = validateAndPriceOrderItems(
        [{ variantId: 'var_1', quantity: 1 }],
        new Map([[variant.id, variant]])
      )

      expect(result).toEqual({
        ok: false,
        error: 'A peça "Vestido Linho Alfaiataria" não está mais disponível para venda.',
      })
    })

    it('rejeita item READY_TO_SHIP quando estoque é menor que a quantidade', () => {
      const variant = makeDbVariant({ stockQuantity: 1 })
      const result = validateAndPriceOrderItems(
        [{ variantId: 'var_1', quantity: 2 }],
        new Map([[variant.id, variant]])
      )

      expect(result).toEqual({
        ok: false,
        error:
          'A peça "Vestido Linho Alfaiataria" (Tam 48) possui apenas 1 unidade(s) disponível(is) em estoque.',
      })
    })

    it('permite MADE_TO_ORDER com stockQuantity = 0', () => {
      const variant = makeDbVariant({
        stockQuantity: 0,
        product: {
          ...makeDbVariant().product,
          availability: 'MADE_TO_ORDER',
          productionTimeDays: 12,
        },
      })

      const result = validateAndPriceOrderItems(
        [{ variantId: 'var_1', quantity: 2 }],
        new Map([[variant.id, variant]])
      )

      expect(result.ok).toBe(true)
      if (result.ok) {
        expect(result.subtotal).toBe(500)
        expect(result.items[0]).toMatchObject({
          unitPrice: 250,
          quantity: 2,
          totalPrice: 500,
          productionTimeDays: 12,
          isMadeToOrder: true,
        })
      }
    })

    it('normaliza quantidades inválidas para >= 1 e converte preço decimal autoritativo do banco', () => {
      const v1 = makeDbVariant({
        id: 'var_1',
        stockQuantity: 10,
        product: {
          ...makeDbVariant().product,
          price: { toString: () => '189.90' },
        },
      })
      const v2 = makeDbVariant({
        id: 'var_2',
        productId: 'prod_2',
        stockQuantity: 10,
        product: {
          ...makeDbVariant().product,
          id: 'prod_2',
          name: 'Calça Alfaiataria',
          price: '100.00',
        },
      })

      const result = validateAndPriceOrderItems(
        [
          { variantId: 'var_1', quantity: 0 },
          { variantId: 'var_2', quantity: 2.9 },
        ],
        new Map([
          [v1.id, v1],
          [v2.id, v2],
        ])
      )

      expect(result.ok).toBe(true)
      if (result.ok) {
        expect(result.items[0].quantity).toBe(1)
        expect(result.items[0].unitPrice).toBe(189.9)
        expect(result.items[1].quantity).toBe(2)
        expect(result.items[1].totalPrice).toBe(200)
        expect(result.subtotal).toBeCloseTo(389.9, 2)
      }
    })
  })

  describe('mapShippingMethodToType', () => {
    it('mapeia corretamente cada modalidade de frete', () => {
      expect(mapShippingMethodToType('CORREIOS_PAC')).toBe('CORREIOS')
      expect(mapShippingMethodToType('CORREIOS_SEDEX')).toBe('CORREIOS')
      expect(mapShippingMethodToType('MOTOBOY_RJ')).toBe('MOTOBOY_RJ')
      expect(mapShippingMethodToType('PICKUP')).toBe('PICKUP')
    })
  })

  describe('resolveOrderShipping', () => {
    it('rejeita MOTOBOY_RJ para CEP fora do RJ', () => {
      const result = resolveOrderShipping({
        zipCode: '01310-100',
        state: 'SP',
        shippingMethod: 'MOTOBOY_RJ',
        validatedItems: [],
        subtotal: 300,
      })

      expect(result).toEqual({
        ok: false,
        error: 'A modalidade de entrega selecionada não é válida para este CEP.',
      })
    })

    it('aceita MOTOBOY_RJ no RJ com custo 0 e CEP sanitizado', () => {
      const result = resolveOrderShipping({
        zipCode: '22041-001',
        state: 'rj',
        shippingMethod: 'MOTOBOY_RJ',
        validatedItems: [],
        subtotal: 150,
      })

      expect(result.ok).toBe(true)
      if (result.ok) {
        expect(result.cleanZip).toBe('22041001')
        expect(result.shipping).toMatchObject({
          shippingCost: 0,
          estimatedDays: 2,
          shippingType: 'MOTOBOY_RJ',
        })
      }
    })

    it('aplica PAC grátis para subtotal >= 199 e cobra PAC abaixo de 199', () => {
      const freePac = resolveOrderShipping({
        zipCode: '01310-100',
        state: 'SP',
        shippingMethod: 'CORREIOS_PAC',
        validatedItems: [],
        subtotal: 199,
      })
      expect(freePac.ok).toBe(true)
      if (freePac.ok) {
        expect(freePac.shipping.shippingCost).toBe(0)
        expect(freePac.shipping.shippingType).toBe('CORREIOS')
      }

      const paidPac = resolveOrderShipping({
        zipCode: '01310-100',
        state: 'SP',
        shippingMethod: 'CORREIOS_PAC',
        validatedItems: [],
        subtotal: 150,
      })
      expect(paidPac.ok).toBe(true)
      if (paidPac.ok) {
        expect(paidPac.shipping.shippingCost).toBe(26.9)
      }
    })

    it('calcula SEDEX diferenciado para RJ vs demais estados e PICKUP gratuito', () => {
      const sedexRj = resolveOrderShipping({
        zipCode: '22041-001',
        state: 'RJ',
        shippingMethod: 'CORREIOS_SEDEX',
        validatedItems: [],
        subtotal: 500,
      })
      expect(sedexRj.ok && sedexRj.shipping.shippingCost).toBe(24.9)

      const sedexSp = resolveOrderShipping({
        zipCode: '01310-100',
        state: 'SP',
        shippingMethod: 'CORREIOS_SEDEX',
        validatedItems: [],
        subtotal: 500,
      })
      expect(sedexSp.ok && sedexSp.shipping.shippingCost).toBe(42.5)

      const pickup = resolveOrderShipping({
        zipCode: '01310-100',
        state: 'SP',
        shippingMethod: 'PICKUP',
        validatedItems: [],
        subtotal: 100,
      })
      expect(pickup.ok).toBe(true)
      if (pickup.ok) {
        expect(pickup.shipping.shippingCost).toBe(0)
        expect(pickup.shipping.estimatedDays).toBe(0)
        expect(pickup.shipping.shippingType).toBe('PICKUP')
      }
    })
  })

  describe('calculateFinalOrderTotal', () => {
    it('soma subtotal e frete subtraindo desconto e nunca fica negativo', () => {
      expect(calculateFinalOrderTotal(500, 42.5, 50)).toBe(492.5)
      expect(calculateFinalOrderTotal(100, 0, 150)).toBe(0)
    })
  })

  describe('calculateOrderPricing', () => {
    it('calcula itens, subtotal, frete e cleanZip em um fluxo integrado', () => {
      const result = calculateOrderPricing({
        cartItems: [{ variantId: 'var_1', quantity: 2 }],
        dbVariants: [makeDbVariant()],
        zipCode: '01310-100',
        state: 'SP',
        shippingMethod: 'CORREIOS_SEDEX',
      })

      expect(result.ok).toBe(true)
      if (result.ok) {
        expect(result.subtotal).toBe(500)
        expect(result.cleanZip).toBe('01310100')
        expect(result.shipping.shippingCost).toBe(42.5)
        expect(result.shipping.shippingType).toBe('CORREIOS')
      }
    })
  })
})
