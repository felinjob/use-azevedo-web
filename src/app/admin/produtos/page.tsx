import prisma from '@/lib/prisma'
import AdminProductsClient from '@/components/admin/AdminProductsClient'
import type { AdminProductListItem } from '@/components/admin/AdminProductsTable'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      images: true,
      availability: true,
      featured: true,
      active: true,
      category: {
        select: { name: true },
      },
      variants: {
        select: {
          size: true,
          color: true,
          colorHex: true,
          stockQuantity: true,
        },
      },
    },
  })

  const serializedProducts: AdminProductListItem[] = products.map((product) => {
    const activeVariants = product.variants.filter((v) => v.color && v.color.trim() !== '')
    const totalStock = activeVariants.reduce((acc, v) => acc + v.stockQuantity, 0)

    const uniqueColorsMap = new Map<string, string>()
    activeVariants.forEach((v) => {
      const cName = v.color.trim()
      if (cName && !uniqueColorsMap.has(cName)) {
        uniqueColorsMap.set(cName, (v.colorHex || '#14231B').trim())
      }
    })

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      imageUrl: product.images[0] ?? null,
      availability: product.availability,
      featured: product.featured,
      active: product.active,
      categoryName: product.category.name,
      totalStock,
      colors: Array.from(uniqueColorsMap.entries()).map(([name, hex]) => ({ name, hex })),
      sizes: Array.from(new Set(activeVariants.map((v) => v.size.trim()))),
    }
  })

  return <AdminProductsClient initialProducts={serializedProducts} />
}
