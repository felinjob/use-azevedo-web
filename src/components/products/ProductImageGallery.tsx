'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface ProductImageGalleryProps {
  images: string[]
  productName: string
}

export default function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const validImages = (images || []).filter((img) => {
    const url = typeof img === 'string' ? img : (img as { url?: string })?.url
    return Boolean(
      url &&
        typeof url === 'string' &&
        url.trim().length > 0 &&
        !url.includes('undefined') &&
        !url.includes('null')
    )
  })

  const [selectedImage, setSelectedImage] = useState(validImages[0] || '')
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({
    transform: 'scale(1)',
  })

  const activeImage = validImages.includes(selectedImage)
    ? selectedImage
    : validImages[0] || ''

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(2.2)',
    })
  }

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center center',
      transform: 'scale(1)',
    })
  }

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4">
      {validImages.length > 1 && (
        <div
          className="flex md:flex-col gap-3 overflow-x-auto md:w-24 shrink-0 no-scrollbar p-1 -m-1"
          role="group"
          aria-label={`Miniaturas de ${productName}`}
        >
          {validImages.map((img, idx) => {
            const isActive = activeImage === img
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setSelectedImage(img)}
                aria-label={`Ver imagem ${idx + 1} de ${validImages.length} de ${productName}`}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'relative w-20 h-28 md:w-full md:h-32 shrink-0 border-2 transition-all overflow-hidden rounded-sm cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]',
                  isActive
                    ? 'border-[var(--color-primary)] opacity-100'
                    : 'border-transparent opacity-75 hover:opacity-100'
                )}
              >
                <Image
                  src={img}
                  alt={`${productName} - miniatura ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes="96px"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </button>
            )
          })}
        </div>
      )}

      <div
        className="relative aspect-[3/4] w-full bg-[var(--color-surface-subtle)] overflow-hidden cursor-crosshair group rounded-sm"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {activeImage && (
          <div
            className="absolute inset-0 w-full h-full opacity-100 transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:!transform-none"
            style={zoomStyle}
          >
            <Image
              src={activeImage}
              alt={productName}
              fill
              className="object-cover opacity-100"
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
