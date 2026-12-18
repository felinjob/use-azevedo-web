'use server'

import prisma from '@/lib/prisma'
import { formatCurrency } from '@/lib/formatters'
import { checkRateLimit, getActionClientIdentifier } from '@/lib/security/rate-limit'

const MAX_COUPON_CODE_LENGTH = 64
const VALIDATE_COUPON_RATE_LIMIT = { limit: 20, windowMs: 60_000 } as const

/**
 * Valida um código de cupom de desconto contra o banco de dados.
 *
 * Checagens realizadas em ordem:
 * 1. Rate limiting por IP (quando em requisição HTTP real) e sanitização do código.
 * 2. Existência do cupom (case-insensitive, trimmed).
 * 3. Status ativo (`isActive`).
 * 4. Data de expiração (`expiresAt`).
 * 5. Limite de usos (`maxUses` vs `usageCount`).
 * 6. Valor mínimo do pedido (`minOrderValue`).
 *
 * Cálculo do desconto:
 * - PERCENTAGE: `subtotal * (discountValue / 100)`
 * - FIXED: `min(subtotal, discountValue)` (nunca excede o subtotal).
 *
 * @param code - Código do cupom informado pelo usuário.
 * @param subtotal - Valor subtotal do pedido para validação de mínimo e cálculo.
 * @returns Objeto com `valid`, `discountAmount`, `code`, `type`, `value` e `id`.
 */
export async function validateCoupon(code: string, subtotal: number) {
  try {
    const clientId = await getActionClientIdentifier()
    if (clientId) {
      const rateLimit = checkRateLimit(`validate-coupon:${clientId}`, VALIDATE_COUPON_RATE_LIMIT)
      if (!rateLimit.allowed) {
        return {
          valid: false,
          error: 'Muitas tentativas. Aguarde um instante e tente novamente.',
        }
      }
    }

    if (typeof code !== 'string') {
      return { valid: false, error: 'Cupom inválido ou inexistente.' }
    }

    const couponCode = code.trim().toUpperCase()
    if (!couponCode || couponCode.length > MAX_COUPON_CODE_LENGTH) {
      return { valid: false, error: 'Cupom inválido ou inexistente.' }
    }

    if (typeof subtotal !== 'number' || !Number.isFinite(subtotal) || subtotal < 0) {
      return { valid: false, error: 'Cupom inválido ou inexistente.' }
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: couponCode },
    })

    if (!coupon) {
      return { valid: false, error: 'Cupom inválido ou inexistente.' }
    }

    if (!coupon.isActive) {
      return { valid: false, error: 'Este cupom não está mais ativo.' }
    }

    if (coupon.expiresAt && new Date() > coupon.expiresAt) {
      return { valid: false, error: 'Este cupom já expirou.' }
    }

    if (coupon.maxUses && coupon.usageCount >= coupon.maxUses) {
      return { valid: false, error: 'Este cupom atingiu o limite de usos.' }
    }

    const minOrderValue = coupon.minOrderValue ? Number(coupon.minOrderValue) : 0
    if (minOrderValue > 0 && subtotal < minOrderValue) {
      return {
        valid: false,
        error: `O valor mínimo para este cupom é ${formatCurrency(minOrderValue)}.`,
      }
    }

    const discountValue = Number(coupon.discountValue)
    let discountAmount = 0

    if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = (subtotal * discountValue) / 100
    } else if (coupon.discountType === 'FIXED') {
      discountAmount = Math.min(subtotal, discountValue)
    }

    return {
      valid: true,
      discountAmount,
      code: coupon.code,
      type: coupon.discountType,
      value: discountValue,
      id: coupon.id,
    }
  } catch {
    return { valid: false, error: 'Erro ao validar cupom.' }
  }
}
