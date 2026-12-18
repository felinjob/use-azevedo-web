'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProductImageGalleryProps {
  images: string[]
  productName: string
}

export default function ProductImageGallery({ images, productName }: ProductImageGalleryProps) {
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

  const [selectedIndex, setSelectedIndex] = useState(0)
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({ transform: 'scale(1)' })

  const totalImages = validImages.length
  const activeIndex = totalImages > 0 ? selectedIndex % totalImages : 0
  const activeImage = validImages[activeIndex] || ''

  const goToPrev = () => {
    if (totalImages <= 1) return
    setSelectedIndex((prev) => (prev - 1 + totalImages) % totalImages)
  }

  const goToNext = () => {
    if (totalImages <= 1) return
    setSelectedIndex((prev) => (prev + 1) % totalImages)
  }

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
      transform: 'scale(1.9)',
    })
  }

  const handleMouseLeave = () => {
    setZoomStyle({ transformOrigin: 'center center', transform: 'scale(1)' })
  }

  const currentLabel = String(activeIndex + 1).padStart(2, '0')
  const totalLabel = String(totalImages).padStart(2, '0')

  return (
    <div className="flex flex-col-reverse md:flex-row gap-3 md:gap-4">
      {totalImages > 1 && (
        <div
          className="flex md:flex-col gap-2.5 overflow-x-auto md:w-20 lg:w-24 shrink-0 no-scrollbar p-1 -m-1"
          role="group"
          aria-label={`Miniaturas de ${productName}`}
        >
          {validImages.map((img, idx) => {
            const isActive = activeIndex === idx
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`Ver imagem ${idx + 1} de ${totalImages} de ${productName}`}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'relative w-16 h-22 md:w-full md:h-28 lg:h-32 shrink-0 border transition-colors duration-200 overflow-hidden rounded-sm cursor-pointer bg-[var(--color-surface-subtle)] scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] motion-reduce:transition-none',
                  isActive
                    ? 'border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]'
                    : 'border-[var(--color-hairline)] hover:border-[var(--color-primary)]'
                )}
              >
                <Image
                  src={img}
                  alt={`${productName} - miniatura ${idx + 1}`}
                  fill
                  loading="lazy"
                  fetchPriority="low"
                  decoding="async"
                  className={cn(
                    'object-cover transition-opacity duration-200 motion-reduce:transition-none',
                    isActive ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                  )}
                  sizes="(max-width: 767px) 80px, 96px"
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
        className="relative aspect-[3/4] w-full bg-[var(--color-surface-subtle)] border border-[var(--color-hairline)] overflow-hidden cursor-crosshair rounded-sm"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {activeImage && (
          <div
            className="absolute inset-0 w-full h-full opacity-100 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:!transform-none"
            style={zoomStyle}
          >
            <Image
              src={activeImage}
              alt={productName}
              fill
              priority
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              className="object-cover opacity-100"
              sizes="(max-width: 1023px) calc(100vw - 32px), 58vw"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>
        )}

        {totalImages > 1 && (
          <div
            className="absolute bottom-3 right-3 z-10 flex items-center bg-[var(--color-primary-deep)]/90 text-[var(--color-on-primary)] rounded-sm backdrop-blur-sm"
            onMouseMove={(e) => e.stopPropagation()}
            onMouseEnter={handleMouseLeave}
          >
            <button
              type="button"
              onClick={goToPrev}
              aria-label={`Imagem anterior de ${productName}`}
              className="min-w-11 min-h-11 flex items-center justify-center text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] transition-colors rounded-l-sm cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)] motion-reduce:transition-none"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <span
              className="px-2 font-mono text-xs font-medium tracking-wider tabular-nums text-[var(--color-accent-on-dark)] select-none"
              aria-live="polite"
            >
              {currentLabel} / {totalLabel}
            </span>
            <button
              type="button"
              onClick={goToNext}
              aria-label={`Próxima imagem de ${productName}`}
              className="min-w-11 min-h-11 flex items-center justify-center text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] transition-colors rounded-r-sm cursor-pointer scroll-mt-28 scroll-mb-44 md:scroll-mb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)] motion-reduce:transition-none"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
