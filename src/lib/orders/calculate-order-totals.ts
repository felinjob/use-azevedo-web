import { sanitizeDigits } from '@/lib/formatters'
import { calculateShippingOptions, type ShippingOption } from '@/lib/shipping'
import type { CartItem } from '@/lib/store/cart'

export type OrderShippingType = 'CORREIOS' | 'MOTOBOY_RJ' | 'PICKUP'
export type ShippingMethodId = ShippingOption['id']
export type PriceLike = number | string | { toString(): string }
export type OrderCartItemInput = Pick<CartItem, 'variantId' | 'quantity'>

export interface DbProductInfo {
  id: string
  name: string
  price: PriceLike
  active: boolean
  availability: 'READY_TO_SHIP' | 'MADE_TO_ORDER'
  productionTimeDays?: number | null
}

export interface DbVariantWithProduct {
  id: string
  productId: string
  size: string
  color: string
  stockQuantity: number
  product: DbProductInfo
}

export interface ValidatedOrderItem {
  productId: string
  variantId: string
  productName: string
  variantSize: string
  variantColor: string
  unitPrice: number
  quantity: number
  totalPrice: number
  productionTimeDays: number
  isMadeToOrder: boolean
}

export interface ValidatedShipping {
  shippingCost: number
  estimatedDays: number
  shippingType: OrderShippingType
  selectedOption: ShippingOption
}

export type ValidateOrderItemsResult =
  | { ok: true; items: ValidatedOrderItem[]; subtotal: number }
  | { ok: false; error: string }

export type ResolveOrderShippingResult =
  | { ok: true; shipping: ValidatedShipping; cleanZip: string }
  | { ok: false; error: string }

export type CalculateOrderPricingResult =
  | {
      ok: true
      items: ValidatedOrderItem[]
      subtotal: number
      shipping: ValidatedShipping
      cleanZip: string
    }
  | { ok: false; error: string }

export function mapShippingMethodToType(method: ShippingMethodId): OrderShippingType {
  if (method === 'MOTOBOY_RJ') return 'MOTOBOY_RJ'
  if (method === 'PICKUP') return 'PICKUP'
  return 'CORREIOS'
}

export function validateAndPriceOrderItems(
  cartItems: readonly OrderCartItemInput[],
  variantMap: ReadonlyMap<string, DbVariantWithProduct>
): ValidateOrderItemsResult {
  const validatedItems: ValidatedOrderItem[] = []

  for (const item of cartItems) {
    const dbVariant = variantMap.get(item.variantId)
    if (!dbVariant) {
      return { ok: false, error: 'Peça não encontrada no catálogo ou variante descontinuada.' }
    }

    if (!dbVariant.product.active) {
      return {
        ok: false,
        error: `A peça "${dbVariant.product.name}" não está mais disponível para venda.`,
      }
    }

    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1))

    if (dbVariant.product.availability === 'READY_TO_SHIP' && dbVariant.stockQuantity < quantity) {
      return {
        ok: false,
        error: `A peça "${dbVariant.product.name}" (Tam ${dbVariant.size}) possui apenas ${dbVariant.stockQuantity} unidade(s) disponível(is) em estoque.`,
      }
    }

    const realUnitPrice = Number(dbVariant.product.price)
    validatedItems.push({
      productId: dbVariant.productId,
      variantId: dbVariant.id,
      productName: dbVariant.product.name,
      variantSize: dbVariant.size,
      variantColor: dbVariant.color,
      unitPrice: realUnitPrice,
      quantity,
      totalPrice: realUnitPrice * quantity,
      productionTimeDays: dbVariant.product.productionTimeDays || 0,
      isMadeToOrder: dbVariant.product.availability === 'MADE_TO_ORDER',
    })
  }

  const subtotal = validatedItems.reduce((acc, item) => acc + item.totalPrice, 0)
  return { ok: true, items: validatedItems, subtotal }
}

export function resolveOrderShipping(params: {
  zipCode: string
  state: string
  shippingMethod: ShippingMethodId
  validatedItems: readonly ValidatedOrderItem[]
  subtotal: number
}): ResolveOrderShippingResult {
  const cleanZip = sanitizeDigits(params.zipCode)
  const hasMadeToOrder = params.validatedItems.some((item) => item.isMadeToOrder)
  const maxProductionDays = params.validatedItems.reduce(
    (max, item) => Math.max(max, item.productionTimeDays),
    0
  )

  const serverShippingOptions = calculateShippingOptions(
    cleanZip,
    params.state,
    hasMadeToOrder,
    maxProductionDays,
    params.subtotal,
    'PIX'
  )

  const selectedOption = serverShippingOptions.find((opt) => opt.id === params.shippingMethod)
  if (!selectedOption) {
    return {
      ok: false,
      error: 'A modalidade de entrega selecionada não é válida para este CEP.',
    }
  }

  return {
    ok: true,
    cleanZip,
    shipping: {
      shippingCost: selectedOption.price,
      estimatedDays: selectedOption.estimatedDays,
      shippingType: mapShippingMethodToType(params.shippingMethod),
      selectedOption,
    },
  }
}

export function calculateFinalOrderTotal(
  subtotal: number,
  shippingCost: number,
  discount: number
): number {
  return Math.max(0, subtotal + shippingCost - discount)
}

export function calculateOrderPricing(params: {
  cartItems: readonly OrderCartItemInput[]
  dbVariants: readonly DbVariantWithProduct[]
  zipCode: string
  state: string
  shippingMethod: ShippingMethodId
}): CalculateOrderPricingResult {
  const variantMap = new Map(params.dbVariants.map((variant) => [variant.id, variant]))
  const itemsResult = validateAndPriceOrderItems(params.cartItems, variantMap)
  if (!itemsResult.ok) return itemsResult

  const shippingResult = resolveOrderShipping({
    zipCode: params.zipCode,
    state: params.state,
    shippingMethod: params.shippingMethod,
    validatedItems: itemsResult.items,
    subtotal: itemsResult.subtotal,
  })
  if (!shippingResult.ok) return shippingResult

  return {
    ok: true,
    items: itemsResult.items,
    subtotal: itemsResult.subtotal,
    shipping: shippingResult.shipping,
    cleanZip: shippingResult.cleanZip,
  }
}
