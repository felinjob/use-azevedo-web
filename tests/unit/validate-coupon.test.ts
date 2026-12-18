import { beforeEach, describe, expect, it, vi } from 'vitest'

const prismaMock = vi.hoisted(() => ({
  coupon: {
    findUnique: vi.fn(),
  },
}))

vi.mock('@/lib/prisma', () => ({
  default: prismaMock,
}))

import { validateCoupon } from '@/app/actions/validate-coupon'

describe('validateCoupon', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('normaliza espaços e caixa alta antes de consultar o banco', async () => {
    prismaMock.coupon.findUnique.mockResolvedValue({
      id: 'cpn_1',
      code: 'BEMVINDA10',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderValue: null,
      maxUses: 100,
      usageCount: 3,
      expiresAt: null,
      isActive: true,
    })

    const result = await validateCoupon('  bemvinda10  ', 300)

    expect(prismaMock.coupon.findUnique).toHaveBeenCalledWith({
      where: { code: 'BEMVINDA10' },
    })
    expect(result).toEqual({
      valid: true,
      discountAmount: 30,
      code: 'BEMVINDA10',
      type: 'PERCENTAGE',
      value: 10,
      id: 'cpn_1',
    })
  })

  it('rejeita cupom inexistente, inativo, expirado ou esgotado', async () => {
    prismaMock.coupon.findUnique.mockResolvedValueOnce(null)
    expect(await validateCoupon('NAOEXISTE', 200)).toEqual({
      valid: false,
      error: 'Cupom inválido ou inexistente.',
    })

    prismaMock.coupon.findUnique.mockResolvedValueOnce({
      id: 'cpn_2',
      code: 'INATIVO',
      discountType: 'FIXED',
      discountValue: 20,
      minOrderValue: null,
      maxUses: null,
      usageCount: 0,
      expiresAt: null,
      isActive: false,
    })
    expect(await validateCoupon('INATIVO', 200)).toEqual({
      valid: false,
      error: 'Este cupom não está mais ativo.',
    })

    prismaMock.coupon.findUnique.mockResolvedValueOnce({
      id: 'cpn_3',
      code: 'EXPIRADO',
      discountType: 'FIXED',
      discountValue: 20,
      minOrderValue: null,
      maxUses: null,
      usageCount: 0,
      expiresAt: new Date(Date.now() - 60_000),
      isActive: true,
    })
    expect(await validateCoupon('EXPIRADO', 200)).toEqual({
      valid: false,
      error: 'Este cupom já expirou.',
    })

    prismaMock.coupon.findUnique.mockResolvedValueOnce({
      id: 'cpn_4',
      code: 'ESGOTADO',
      discountType: 'FIXED',
      discountValue: 20,
      minOrderValue: null,
      maxUses: 5,
      usageCount: 5,
      expiresAt: null,
      isActive: true,
    })
    expect(await validateCoupon('ESGOTADO', 200)).toEqual({
      valid: false,
      error: 'Este cupom atingiu o limite de usos.',
    })
  })

  it('rejeita pedido abaixo do valor mínimo configurado no cupom', async () => {
    prismaMock.coupon.findUnique.mockResolvedValue({
      id: 'cpn_5',
      code: 'MIN300',
      discountType: 'FIXED',
      discountValue: 40,
      minOrderValue: 300,
      maxUses: null,
      usageCount: 0,
      expiresAt: null,
      isActive: true,
    })

    const result = await validateCoupon('MIN300', 250)

    expect(result.valid).toBe(false)
    expect(result.error).toContain('300,00')
  })

  it('limita o desconto FIXED ao valor do subtotal para nunca gerar total negativo', async () => {
    prismaMock.coupon.findUnique.mockResolvedValue({
      id: 'cpn_6',
      code: 'FIXO150',
      discountType: 'FIXED',
      discountValue: 150,
      minOrderValue: null,
      maxUses: null,
      usageCount: 0,
      expiresAt: null,
      isActive: true,
    })

    const result = await validateCoupon('FIXO150', 110)

    expect(result).toEqual({
      valid: true,
      discountAmount: 110,
      code: 'FIXO150',
      type: 'FIXED',
      value: 150,
      id: 'cpn_6',
    })
  })

  it('retorna erro controlado em exceção inesperada do Prisma', async () => {
    prismaMock.coupon.findUnique.mockRejectedValue(new Error('DB connection lost'))

    const result = await validateCoupon('QUALQUER', 200)

    expect(result).toEqual({
      valid: false,
      error: 'Erro ao validar cupom.',
    })
  })
})
