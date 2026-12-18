'use server'

import crypto from 'crypto'
import { PaymentMethod } from '@prisma/client'
import prisma from '@/lib/prisma'
import { validateCoupon } from '@/app/actions/validate-coupon'
import { sanitizeDigits } from '@/lib/formatters'
import { checkRateLimit, getActionClientIdentifier } from '@/lib/security/rate-limit'
import {
  calculateFinalOrderTotal,
  calculateOrderPricing,
} from '@/lib/orders/calculate-order-totals'
import {
  buildInfinitePayPayload,
  compensateFailedOrderLink,
  createInfinitePayCheckoutLink,
} from '@/lib/payments/infinitepay-client'
import type { CartItem } from '@/lib/store/cart'
import type { CheckoutFormData } from '@/lib/validations/checkout'

interface CreateOrderInput {
  formData: CheckoutFormData
  cartItems: CartItem[]
  couponCode?: string
}

const MAX_CART_ITEMS = 50
const MAX_ITEM_QUANTITY = 99
const CREATE_ORDER_RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const

class OrderDomainError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'OrderDomainError'
  }
}

function generateOrderNumber(): string {
  const randomStr = crypto.randomBytes(4).toString('hex').toUpperCase()
  return `UA-${randomStr}`
}

function hasValidCartItems(cartItems: CartItem[]): boolean {
  return cartItems.every(
    (item) =>
      typeof item?.variantId === 'string' &&
      item.variantId.trim().length > 0 &&
      Number.isInteger(item.quantity) &&
      item.quantity >= 1 &&
      item.quantity <= MAX_ITEM_QUANTITY
  )
}

/**
 * Orquestra a criação segura e resiliente de pedidos:
 * - Rate limiting por IP e validação estrita da sacola na borda.
 * - Preços, estoque e frete autoritativos calculados em `calculate-order-totals`.
 * - Persistência atômica de cliente, endereço, cupom, pedido e itens em `prisma.$transaction`.
 * - Geração do link InfinitePay e compensação explícita estritamente FORA da transação.
 */
export async function createOrder({ formData, cartItems, couponCode }: CreateOrderInput) {
  try {
    const clientId = await getActionClientIdentifier()
    if (clientId) {
      const rateLimit = checkRateLimit(`create-order:${clientId}`, CREATE_ORDER_RATE_LIMIT)
      if (!rateLimit.allowed) {
        return {
          success: false,
          error: 'Muitas tentativas de pedido. Aguarde um instante e tente novamente.',
        }
      }
    }

    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return { success: false, error: 'Sua sacola está vazia.' }
    }

    if (cartItems.length > MAX_CART_ITEMS) {
      return {
        success: false,
        error: `Limite máximo de ${MAX_CART_ITEMS} itens por pedido excedido.`,
      }
    }

    if (!hasValidCartItems(cartItems)) {
      return {
        success: false,
        error: 'Item inválido na sacola. Revise as quantidades e tente novamente.',
      }
    }

    const variantIds = cartItems.map((item) => item.variantId)
    const dbVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: true },
    })

    const pricing = calculateOrderPricing({
      cartItems,
      dbVariants,
      zipCode: formData.address.zipCode,
      state: formData.address.state,
      shippingMethod: formData.shipping.method,
    })

    if (!pricing.ok) {
      return { success: false, error: pricing.error }
    }

    const { items: validatedItems, subtotal, shipping, cleanZip } = pricing
    const { shippingCost, estimatedDays, shippingType } = shipping

    let discount = 0
    let validatedCoupon: { id: string; code: string; amount: number } | null = null

    if (couponCode) {
      const couponRes = await validateCoupon(couponCode, subtotal)
      if (couponRes.valid) {
        discount = couponRes.discountAmount!
        validatedCoupon = {
          id: couponRes.id!,
          code: couponRes.code!,
          amount: couponRes.discountAmount!,
        }
      } else {
        return { success: false, error: couponRes.error }
      }
    }

    const total = calculateFinalOrderTotal(subtotal, shippingCost, discount)
    const cleanCpf = sanitizeDigits(formData.customer.cpf)
    const cleanPhone = sanitizeDigits(formData.customer.phone)
    const customerName = formData.customer.name.trim()
    const customerEmail = formData.customer.email.toLowerCase().trim()
    const orderNumber = generateOrderNumber()

    // Transação atômica no PostgreSQL (apenas operações de banco, zero fetch externo)
    const { order } = await prisma.$transaction(async (tx) => {
      let cust = await tx.customer.findUnique({ where: { cpf: cleanCpf } })

      if (!cust) {
        cust = await tx.customer.findUnique({ where: { email: customerEmail } })
        cust = cust
          ? await tx.customer.update({
              where: { email: cust.email },
              data: { cpf: cleanCpf, name: customerName, phone: cleanPhone },
            })
          : await tx.customer.create({
              data: { cpf: cleanCpf, name: customerName, email: customerEmail, phone: cleanPhone },
            })
      } else {
        cust = await tx.customer.update({
          where: { cpf: cleanCpf },
          data: { name: customerName, email: customerEmail, phone: cleanPhone },
        })
      }

      const address = await tx.address.create({
        data: {
          customerId: cust.id,
          recipientName: customerName,
          street: formData.address.street.trim(),
          number: formData.address.number.trim(),
          complement: formData.address.complement?.trim() || null,
          neighborhood: formData.address.neighborhood.trim(),
          city: formData.address.city.trim(),
          state: formData.address.state.trim().toUpperCase(),
          zipCode: cleanZip,
          isDefault: true,
        },
      })

      if (validatedCoupon?.id) {
        const freshCoupon = await tx.coupon.findUnique({ where: { id: validatedCoupon.id } })
        if (
          !freshCoupon ||
          !freshCoupon.isActive ||
          (freshCoupon.maxUses && freshCoupon.usageCount >= freshCoupon.maxUses)
        ) {
          throw new OrderDomainError('O cupom atingiu o limite de usos ou foi desativado.')
        }
        await tx.coupon.update({
          where: { id: validatedCoupon.id },
          data: { usageCount: { increment: 1 } },
        })
      }

      const estimatedDeliveryDate = new Date()
      estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + estimatedDays)

      const ord = await tx.order.create({
        data: {
          orderNumber,
          customerId: cust.id,
          shippingAddressId: address.id,
          subtotal,
          shippingCost,
          discount,
          total,
          couponId: validatedCoupon?.id || null,
          shippingType,
          motoboyNotes: formData.shipping.motoboyNotes?.trim() || null,
          estimatedDeliveryDate,
        },
      })

      for (const item of validatedItems) {
        await tx.orderItem.create({
          data: {
            orderId: ord.id,
            productId: item.productId,
            variantId: item.variantId,
            productName: item.productName,
            variantSize: item.variantSize,
            variantColor: item.variantColor,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            totalPrice: item.totalPrice,
          },
        })
      }

      return { order: ord, customer: cust }
    })

    // Chamada externa à InfinitePay estritamente FORA da transação
    const payload = buildInfinitePayPayload({
      orderNumber,
      items: validatedItems,
      shippingCost,
      shippingType,
      discount,
      couponCode: validatedCoupon?.code,
      customer: {
        name: formData.customer.name,
        email: formData.customer.email,
        phone: cleanPhone,
      },
    })

    let paymentUrl = ''

    try {
      paymentUrl = await createInfinitePayCheckoutLink(payload)
    } catch (gatewayError: unknown) {
      console.error('[GATEWAY LINK ERROR]:', gatewayError)
      await compensateFailedOrderLink({
        orderId: order.id,
        couponId: validatedCoupon?.id,
      })

      return {
        success: false,
        error:
          'Não foi possível gerar o link seguro de pagamento da InfinitePay. Tente novamente em instantes.',
      }
    }

    await prisma.payment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id,
        method: PaymentMethod.PIX,
        status: 'PENDING',
        paymentUrl,
      },
      update: {
        paymentUrl,
      },
    })

    return {
      success: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
      redirectUrl: paymentUrl,
    }
  } catch (error: unknown) {
    if (error instanceof OrderDomainError) {
      return {
        success: false,
        error: error.message,
      }
    }

    console.error('Error creating order:', error)
    return {
      success: false,
      error: 'Ocorreu um erro ao processar o seu pedido. Tente novamente.',
    }
  }
}
