import prisma from '@/lib/prisma'
import { formatPhoneInternational } from '@/lib/formatters'
import { getBaseUrl } from '@/lib/utils'
import type { OrderShippingType, ValidatedOrderItem } from '@/lib/orders/calculate-order-totals'

export interface InfinitePayLineItem {
  description: string
  price: number
  quantity: number
}

export interface InfinitePayCustomer {
  name: string
  email: string
  phone_number: string
}

export interface InfinitePayLinkPayload {
  handle: string
  order_nsu: string
  redirect_url: string
  webhook_url: string
  items: InfinitePayLineItem[]
  customer: InfinitePayCustomer
}

export interface BuildInfinitePayPayloadInput {
  orderNumber: string
  items: readonly Pick<ValidatedOrderItem, 'productName' | 'variantSize' | 'unitPrice' | 'quantity'>[]
  shippingCost: number
  shippingType?: OrderShippingType
  discount: number
  couponCode?: string | null
  customer: {
    name: string
    email: string
    phone: string
  }
  baseUrl?: string
  handle?: string
}

export interface InfinitePayCompensationClient {
  coupon: {
    update: (args: {
      where: { id: string }
      data: { usageCount: { decrement: number } }
    }) => Promise<unknown>
  }
  order: {
    update: (args: {
      where: { id: string }
      data: { status: 'CANCELED' }
    }) => Promise<unknown>
  }
}

export function buildInfinitePayPayload(
  input: BuildInfinitePayPayloadInput
): InfinitePayLinkPayload {
  const ipItems: InfinitePayLineItem[] = input.items.map((item) => ({
    description: `${item.productName} - Tam ${item.variantSize}`,
    price: Math.round(Number(item.unitPrice) * 100),
    quantity: item.quantity,
  }))

  if (input.shippingCost > 0) {
    ipItems.push({
      description: `Frete (${input.shippingType || 'Entrega'})`,
      price: Math.round(Number(input.shippingCost) * 100),
      quantity: 1,
    })
  }

  if (input.discount > 0) {
    ipItems.push({
      description: `Desconto (Cupom: ${input.couponCode || 'OFF'})`,
      price: -Math.round(Number(input.discount) * 100),
      quantity: 1,
    })
  }

  const baseUrl = input.baseUrl ?? getBaseUrl()
  const handle = input.handle ?? (process.env.INFINITEPAY_HANDLE || 'useazevedo')

  return {
    handle,
    order_nsu: input.orderNumber,
    redirect_url: `${baseUrl}/pedido/${input.orderNumber}`,
    webhook_url: `${baseUrl}/api/webhooks/infinitepay`,
    items: ipItems,
    customer: {
      name: input.customer.name.trim(),
      email: input.customer.email.toLowerCase().trim(),
      phone_number: formatPhoneInternational(input.customer.phone),
    },
  }
}

export async function createInfinitePayCheckoutLink(
  payload: InfinitePayLinkPayload,
  options?: { apiUrl?: string }
): Promise<string> {
  const apiUrl =
    options?.apiUrl ??
    (process.env.INFINITEPAY_API_URL || 'https://api.checkout.infinitepay.io')

  const ipResponse = await fetch(`${apiUrl}/links`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!ipResponse.ok) {
    const errorText = await ipResponse.text().catch(() => 'Unknown Error')
    console.error('[INFINITEPAY CHECKOUT FAILED]:', ipResponse.status, errorText)
    throw new Error(`Falha no gateway InfinitePay (${ipResponse.status})`)
  }

  const data = (await ipResponse.json()) as { url?: unknown }
  if (typeof data.url !== 'string' || !data.url) {
    console.error('[INFINITEPAY ERROR]: Nenhum URL retornado', data)
    throw new Error('Resposta inválida da InfinitePay.')
  }

  return data.url
}

export async function compensateFailedOrderLink(
  params: { orderId: string; couponId?: string | null },
  db: InfinitePayCompensationClient = prisma
): Promise<void> {
  if (params.couponId) {
    await db.coupon
      .update({
        where: { id: params.couponId },
        data: { usageCount: { decrement: 1 } },
      })
      .catch(() => {})
  }

  await db.order
    .update({
      where: { id: params.orderId },
      data: { status: 'CANCELED' },
    })
    .catch(() => {})
}
