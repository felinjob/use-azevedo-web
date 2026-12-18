import { OrderStatus, ShippingType } from '@prisma/client'

export type OrderTabKey =
  | 'ALL'
  | 'PENDING'
  | 'PAID'
  | 'IN_PRODUCTION'
  | 'DISPATCH_READY'
  | 'MOTOBOY_RJ'
  | 'DELIVERED'
  | 'CANCELED'

export const ORDER_TABS: Array<{ key: OrderTabKey; label: string }> = [
  { key: 'ALL', label: 'Todos' },
  { key: 'PENDING', label: 'Pendentes' },
  { key: 'PAID', label: 'Pagos' },
  { key: 'IN_PRODUCTION', label: 'Em Confecção' },
  { key: 'DISPATCH_READY', label: 'Pronto / Rota' },
  { key: 'MOTOBOY_RJ', label: 'Motoboy RJ' },
  { key: 'DELIVERED', label: 'Entregues' },
  { key: 'CANCELED', label: 'Cancelados' },
]

export function matchesOrderTab(
  order: { status: OrderStatus; shippingType: ShippingType },
  tab: OrderTabKey
): boolean {
  switch (tab) {
    case 'PENDING':
      return order.status === 'PENDING'
    case 'PAID':
      return order.status === 'PAID'
    case 'IN_PRODUCTION':
      return order.status === 'IN_PRODUCTION'
    case 'DISPATCH_READY':
      return order.status === 'READY_FOR_PICKUP' || order.status === 'DISPATCHED'
    case 'MOTOBOY_RJ':
      return order.shippingType === 'MOTOBOY_RJ'
    case 'DELIVERED':
      return order.status === 'DELIVERED'
    case 'CANCELED':
      return order.status === 'CANCELED'
    case 'ALL':
    default:
      return true
  }
}

export const ORDER_STATUS_BADGES: Record<OrderStatus, { label: string; className: string }> = {
  PENDING: {
    label: 'Pendente',
    className: 'bg-accent-subtle text-on-surface border-accent',
  },
  PAID: {
    label: 'Pago',
    className: 'bg-primary text-on-primary border-primary',
  },
  IN_PRODUCTION: {
    label: 'Em Confecção',
    className: 'bg-surface-subtle text-primary border-primary',
  },
  READY_FOR_PICKUP: {
    label: 'Pronto p/ Retirada',
    className: 'bg-accent-subtle text-on-surface border-hairline',
  },
  DISPATCHED: {
    label: 'Despachado',
    className: 'bg-primary-hover text-on-primary border-primary-hover',
  },
  DELIVERED: {
    label: 'Entregue',
    className: 'bg-surface-subtle text-on-surface border-hairline',
  },
  CANCELED: {
    label: 'Cancelado',
    className: 'bg-error text-on-error border-error',
  },
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendente (Aguardando Pagamento)',
  PAID: 'Pago (Separar / Produzir)',
  IN_PRODUCTION: 'Em Confecção no Ateliê',
  READY_FOR_PICKUP: 'Pronto p/ Retirada',
  DISPATCHED: 'Despachado / Em Rota',
  DELIVERED: 'Entregue à Cliente',
  CANCELED: 'Cancelado',
}

export function getOrderWhatsAppUrl(params: {
  phone: string
  customerName: string
  orderNumber: string
  shippingType: ShippingType
}): string {
  const cleanPhone = params.phone.replace(/\D/g, '')
  const firstName = params.customerName.split(' ')[0]
  const text =
    params.shippingType === 'MOTOBOY_RJ'
      ? `Olá, ${firstName}! Aqui é a Amanda da Use Azevedo. Sobre o seu pedido *${params.orderNumber}* via Motoboy RJ (combinar por fora), podemos alinhar a entrega?`
      : `Olá, ${firstName}! Aqui é a Amanda da Use Azevedo sobre o seu pedido *${params.orderNumber}*.`
  return `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(text)}`
}
