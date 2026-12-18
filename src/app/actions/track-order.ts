'use server'

import crypto from 'crypto'
import prisma from '@/lib/prisma'
import { checkRateLimit, getActionClientIdentifier } from '@/lib/security/rate-limit'

const ORDER_NUMBER_REGEX = /^UA-[A-Z0-9]{4,16}$/i
const TRACK_ORDER_RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const
const UNIFORM_NOT_FOUND_ERROR = 'Pedido não encontrado ou CPF divergente.'

function timingSafeDigitsEqual(expected: string, actual: string): boolean {
  const expectedBuffer = Buffer.from(expected, 'utf8')
  const actualBuffer = Buffer.from(actual, 'utf8')
  if (expectedBuffer.length !== actualBuffer.length) return false
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer)
}

export async function trackOrder(orderNumber: string, cpf: string) {
  try {
    const clientId = await getActionClientIdentifier()
    if (clientId) {
      const rateLimit = checkRateLimit(`track-order:${clientId}`, TRACK_ORDER_RATE_LIMIT)
      if (!rateLimit.allowed) {
        return {
          success: false,
          error: 'Muitas tentativas. Aguarde um instante e tente novamente.',
        }
      }
    }

    const normalizedOrderNumber = typeof orderNumber === 'string' ? orderNumber.trim().toUpperCase() : ''
    const cleanCpf = typeof cpf === 'string' ? cpf.replace(/\D/g, '') : ''

    if (!ORDER_NUMBER_REGEX.test(normalizedOrderNumber) || cleanCpf.length !== 11) {
      return { success: false, error: UNIFORM_NOT_FOUND_ERROR }
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: normalizedOrderNumber },
      select: {
        orderNumber: true,
        status: true,
        createdAt: true,
        estimatedDeliveryDate: true,
        shippingType: true,
        trackingCode: true,
        motoboyNotes: true,
        customer: {
          select: {
            cpf: true,
          },
        },
        items: {
          select: {
            productName: true,
            quantity: true,
            product: {
              select: {
                availability: true,
              },
            },
          },
        },
        shippingAddress: {
          select: {
            city: true,
            state: true,
            neighborhood: true,
            street: true,
          },
        },
      },
    })

    const storedCpf = order ? order.customer.cpf.replace(/\D/g, '') : ''
    if (!order || !timingSafeDigitsEqual(storedCpf, cleanCpf)) {
      return { success: false, error: UNIFORM_NOT_FOUND_ERROR }
    }

    return {
      success: true,
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        createdAt: order.createdAt,
        estimatedDeliveryDate: order.estimatedDeliveryDate,
        shippingType: order.shippingType,
        trackingCode: order.trackingCode,
        motoboyNotes: order.motoboyNotes,
        items: order.items.map((item) => ({
          name: item.productName,
          quantity: item.quantity,
          isMadeToOrder: item.product.availability === 'MADE_TO_ORDER',
        })),
        address: order.shippingAddress
          ? {
              city: order.shippingAddress.city,
              state: order.shippingAddress.state,
              neighborhood: order.shippingAddress.neighborhood,
              street: `${order.shippingAddress.street.substring(0, 5)}***`,
            }
          : null,
      },
    }
  } catch (error) {
    console.error('Error tracking order:', error)
    return { success: false, error: 'Erro ao consultar o rastreamento.' }
  }
}
