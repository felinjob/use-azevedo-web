import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { checkRateLimit, getClientIdentifier } from '@/lib/security/rate-limit'

export const dynamic = 'force-dynamic'

const ORDER_NUMBER_REGEX = /^UA-[A-Z0-9]{4,16}$/i
const ORDER_STATUS_RATE_LIMIT = { limit: 30, windowMs: 60_000 } as const

function sanitizeInfinitePayReceiptUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:') return undefined
    if (parsed.username !== '' || parsed.password !== '') return undefined

    const hostname = parsed.hostname.toLowerCase()
    if (hostname !== 'infinitepay.io' && !hostname.endsWith('.infinitepay.io')) {
      return undefined
    }

    return parsed.toString()
  } catch {
    return undefined
  }
}

function extractSafeReceiptUrl(metadata: unknown): string | undefined {
  if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) {
    return undefined
  }

  const record = metadata as Record<string, unknown>
  return sanitizeInfinitePayReceiptUrl(record.receipt_url)
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const clientId = getClientIdentifier(request.headers) ?? 'unknown'
    const rateLimit = checkRateLimit(`order-status:${clientId}`, ORDER_STATUS_RATE_LIMIT)

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Muitas requisições. Aguarde um instante e tente novamente.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
        }
      )
    }

    const { orderNumber } = await params
    const normalizedOrderNumber = typeof orderNumber === 'string' ? orderNumber.trim() : ''

    if (!ORDER_NUMBER_REGEX.test(normalizedOrderNumber)) {
      return NextResponse.json({ error: 'Número de pedido inválido.' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: normalizedOrderNumber.toUpperCase() },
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

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    const receiptUrl = extractSafeReceiptUrl(order.payment?.metadata)

    return NextResponse.json({
      status: order.status,
      payment: {
        status: order.payment?.status,
        method: order.payment?.method,
        receiptUrl,
      },
    })
  } catch (error) {
    console.error('Error fetching order status:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}
