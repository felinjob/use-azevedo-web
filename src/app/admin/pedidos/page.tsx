import prisma from '@/lib/prisma'
import AutoRefresh from '@/components/admin/AutoRefresh'
import AdminOrdersClient from '@/components/admin/AdminOrdersClient'
import type { AdminOrderListItem } from '@/components/admin/AdminOrdersTable'
import { formatDate } from '@/lib/formatters'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      customer: true,
      shippingAddress: true,
      items: {
        include: {
          product: true,
        },
      },
      payment: true,
    },
  })

  const stats = {
    totalOrders: orders.length,
    inProduction: orders.filter(
      (o) =>
        o.status === 'IN_PRODUCTION' ||
        o.items.some((i) => i.product.availability === 'MADE_TO_ORDER' && o.status === 'PAID')
    ).length,
    waitingDispatch: orders.filter(
      (o) => o.status === 'PAID' && o.items.every((i) => i.product.availability === 'READY_TO_SHIP')
    ).length,
    totalRevenue: orders
      .filter((o) => o.status !== 'PENDING' && o.status !== 'CANCELED')
      .reduce((acc, curr) => acc + Number(curr.total), 0),
  }

  const serializedOrders: AdminOrderListItem[] = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    createdAtLabel: formatDate(order.createdAt),
    status: order.status,
    shippingType: order.shippingType,
    trackingCode: order.trackingCode,
    total: Number(order.total),
    paymentMethod: order.payment?.method === 'PIX' ? 'PIX' : 'Cartão',
    hasMadeToOrder: order.items.some((i) => i.product.availability === 'MADE_TO_ORDER'),
    serialized: {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      shippingType: order.shippingType,
      trackingCode: order.trackingCode,
      motoboyNotes: order.motoboyNotes,
      subtotal: Number(order.subtotal),
      shippingCost: Number(order.shippingCost),
      discount: Number(order.discount),
      total: Number(order.total),
      customer: {
        name: order.customer.name,
        email: order.customer.email,
        phone: order.customer.phone,
        cpf: order.customer.cpf,
      },
      address: order.shippingAddress
        ? {
            street: order.shippingAddress.street,
            number: order.shippingAddress.number,
            complement: order.shippingAddress.complement,
            neighborhood: order.shippingAddress.neighborhood,
            city: order.shippingAddress.city,
            state: order.shippingAddress.state,
            zipCode: order.shippingAddress.zipCode,
          }
        : null,
      items: order.items.map((i) => ({
        id: i.id,
        productName: i.productName,
        variantSize: i.variantSize,
        variantColor: i.variantColor,
        quantity: i.quantity,
        unitPrice: Number(i.unitPrice),
        totalPrice: Number(i.totalPrice),
        isMadeToOrder: i.product.availability === 'MADE_TO_ORDER',
      })),
    },
  }))

  return (
    <>
      <AutoRefresh intervalMs={30000} />
      <AdminOrdersClient initialOrders={serializedOrders} stats={stats} />
    </>
  )
}
