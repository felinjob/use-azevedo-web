import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Truck, MapPin, Smartphone, RefreshCcw, Clock, AlertTriangle, Repeat, Ban } from 'lucide-react'
import Topbar from '@/components/layout/Topbar'
import OrderClientLogic from './OrderClientLogic'
import OrderStatusClient from './OrderStatusClient'
import { formatCurrency, sanitizeDigits } from '@/lib/formatters'
import { EXCHANGE_POLICY_RULES } from '@/lib/exchange-policy'

const ORDER_NUMBER_REGEX = /^UA-[A-Z0-9]{4,16}$/i

const RULE_ICONS = {
  deadline: Clock,
  exceptions: AlertTriangle,
  'no-double-exchange': Repeat,
  'no-refund': Ban,
} as const

interface OrderSuccessPageProps {
  params: Promise<{ orderNumber: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

function sanitizeInfinitePayReceiptUrl(value: unknown): string | undefined {
  const candidate = Array.isArray(value) ? value[0] : value
  if (typeof candidate !== 'string') return undefined
  const trimmed = candidate.trim()
  if (!trimmed) return undefined
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:' || parsed.username !== '' || parsed.password !== '') return undefined
    const host = parsed.hostname.toLowerCase()
    if (host !== 'infinitepay.io' && !host.endsWith('.infinitepay.io')) return undefined
    return parsed.toString()
  } catch {
    return undefined
  }
}

function maskZipCode(zipCode: string): string {
  const digits = sanitizeDigits(zipCode)
  return digits.length >= 5 ? `${digits.slice(0, 5)}-***` : '*****-***'
}

export default async function OrderSuccessPage({ params, searchParams }: OrderSuccessPageProps) {
  const { orderNumber } = await params
  const normalizedOrderNumber = orderNumber.trim()
  if (!ORDER_NUMBER_REGEX.test(normalizedOrderNumber)) notFound()

  const resolvedSearchParams = await searchParams
  const order = await prisma.order.findUnique({
    where: { orderNumber: normalizedOrderNumber.toUpperCase() },
    select: {
      orderNumber: true,
      status: true,
      subtotal: true,
      shippingCost: true,
      total: true,
      shippingType: true,
      estimatedDeliveryDate: true,
      shippingAddress: { select: { neighborhood: true, city: true, state: true, zipCode: true } },
      payment: { select: { method: true, metadata: true } },
      items: {
        select: {
          id: true,
          productName: true,
          variantSize: true,
          variantColor: true,
          quantity: true,
          totalPrice: true,
          product: { select: { availability: true } },
        },
      },
    },
  })

  if (!order || !order.shippingAddress) notFound()

  const rawMetadata = order.payment?.metadata
  const metadataReceiptUrl =
    typeof rawMetadata === 'object' && rawMetadata !== null && !Array.isArray(rawMetadata)
      ? (rawMetadata as Record<string, unknown>).receipt_url
      : undefined
  const finalReceiptUrl =
    sanitizeInfinitePayReceiptUrl(resolvedSearchParams?.receipt_url) ||
    sanitizeInfinitePayReceiptUrl(metadataReceiptUrl)

  const rawCaptureMethod = Array.isArray(resolvedSearchParams?.capture_method)
    ? resolvedSearchParams.capture_method[0]
    : resolvedSearchParams?.capture_method
  const captureMethod =
    rawCaptureMethod === 'pix' || rawCaptureMethod === 'credit_card'
      ? rawCaptureMethod
      : order.payment?.method === 'PIX' ? 'pix' : 'credit_card'
  const isPix = captureMethod === 'pix'
  const hasMadeToOrder = order.items.some((item) => item.product.availability === 'MADE_TO_ORDER')
  const whatsappNumber = process.env.NEXT_PUBLIC_CONTACT_PHONE || '5521978594358'
  const whatsappMessage = encodeURIComponent(`Olá! Acabei de realizar o pedido ${order.orderNumber}. Gostaria de acompanhar o status!`)
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Topbar />
      <OrderClientLogic />

      <header className="bg-surface border-b border-hairline py-6">
        <div className="container mx-auto px-4 md:px-8 flex items-center justify-center">
          <Link href="/" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
            <span className="text-2xl font-serif text-on-surface tracking-wide hover:opacity-80 transition-opacity">USE AZEVEDO</span>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 md:px-8 py-12 max-w-4xl">
        <div className="text-center mb-10 max-w-2xl mx-auto">
          <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" aria-hidden="true" />
          <h1 className="text-3xl sm:text-4xl font-serif text-on-surface mb-3">Pedido confirmado!</h1>
          <p className="text-sm sm:text-base text-on-surface-muted leading-relaxed mb-3">
            A Use Azevedo agradece de coração pela sua compra! Obrigada por confiar em nosso trabalho e escolher nossa loja. Esperamos que você ame cada detalhe do seu look!
          </p>
          <p className="text-xs sm:text-sm text-on-surface-muted">
            Número do seu pedido: <strong className="text-on-surface font-mono">{order.orderNumber}</strong>
          </p>
        </div>

        <section className="mb-10 bg-surface-subtle border border-hairline rounded-sm p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-hairline">
            <RefreshCcw className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-serif text-on-surface font-medium">Informações Importantes sobre Trocas</h2>
          </div>
          <ul className="space-y-3 text-xs sm:text-sm text-on-surface leading-relaxed">
            {EXCHANGE_POLICY_RULES.map((rule) => {
              const Icon = RULE_ICONS[rule.id]
              return (
                <li key={rule.id} className="flex items-start gap-3">
                  <Icon className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{rule.text}</span>
                </li>
              )
            })}
          </ul>
          <p className="mt-5 pt-4 border-t border-hairline text-xs sm:text-sm font-serif italic text-primary">
            Com carinho, Equipe Use Azevedo Moda Plus Size
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <OrderStatusClient orderNumber={order.orderNumber} initialStatus={order.status} isPix={isPix} finalReceiptUrl={finalReceiptUrl} hasMadeToOrder={hasMadeToOrder} />
            <div className="bg-surface-subtle p-6 border border-hairline rounded-sm">
              <h2 className="text-lg font-bold text-on-surface mb-4 uppercase tracking-widest border-b border-hairline pb-2">Atendimento</h2>
              <p className="text-sm text-on-surface-muted mb-4">Dúvidas sobre o pedido? Fale diretamente com a nossa equipe no WhatsApp.</p>
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="w-full min-h-[48px] bg-primary text-on-primary py-3 px-4 font-bold uppercase tracking-wider hover:bg-primary-hover transition-colors flex items-center justify-center rounded-sm mb-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
                <Smartphone className="w-5 h-5 mr-2" aria-hidden="true" />
                Acompanhar via WhatsApp
              </a>
              <Link href="/" className="w-full min-h-[48px] inline-flex items-center justify-center px-6 py-3 bg-surface border border-primary text-primary hover:bg-primary hover:text-on-primary transition-colors rounded-sm text-sm font-medium tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
                &larr; Voltar para a Loja / Continuar Comprando
              </Link>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-surface-subtle p-6 border border-hairline rounded-sm">
              <h2 className="text-lg font-bold text-on-surface mb-4 uppercase tracking-widest border-b border-hairline pb-2">Entrega</h2>
              <div className="flex items-start gap-3 mb-4">
                <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm text-on-surface-muted leading-relaxed">
                  <p className="font-medium text-on-surface">{order.shippingAddress.neighborhood}</p>
                  <p>{order.shippingAddress.city} - {order.shippingAddress.state}</p>
                  <p className="font-mono">CEP: {maskZipCode(order.shippingAddress.zipCode)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm text-on-surface-muted">
                  <p className="font-medium text-on-surface">
                    {order.shippingType === 'MOTOBOY_RJ' ? 'Motoboy Especial (RJ)' : order.shippingType === 'PICKUP' ? 'Retirada no Local' : 'Correios'}
                  </p>
                  {order.estimatedDeliveryDate && <p>Previsão: até {order.estimatedDeliveryDate.toLocaleDateString('pt-BR')}</p>}
                </div>
              </div>
            </div>

            <div className="bg-surface-subtle p-6 border border-hairline rounded-sm">
              <h2 className="text-lg font-bold text-on-surface mb-4 uppercase tracking-widest border-b border-hairline pb-2">Resumo da Compra</h2>
              <div className="space-y-4 mb-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <div className="flex-1 pr-4">
                      <p className="font-semibold text-on-surface line-clamp-1">{item.productName}</p>
                      <p className="text-xs text-on-surface-muted">Tamanho: {item.variantSize} | Cor: {item.variantColor} | Qtd: {item.quantity}</p>
                    </div>
                    <span className="font-mono font-medium text-on-surface">{formatCurrency(Number(item.totalPrice))}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-hairline pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-on-surface-muted">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatCurrency(Number(order.subtotal))}</span>
                </div>
                <div className="flex justify-between text-on-surface-muted">
                  <span>Frete</span>
                  <span className="font-mono">{order.shippingType === 'MOTOBOY_RJ' ? 'A combinar com a Amanda' : formatCurrency(Number(order.shippingCost))}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-on-surface pt-2">
                  <span>Total</span>
                  <span className="font-mono">{formatCurrency(Number(order.total))}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
