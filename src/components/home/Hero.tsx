'use client'

import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import HeroSlide, { type HeroSlideItem } from './HeroSlide'

export type { HeroSlideItem }

interface HeroProps {
  slides?: HeroSlideItem[]
}

const CONTROL_BTN =
  'scroll-mb-24 inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[var(--color-primary-hover)] bg-[var(--color-primary-deep)]/90 text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)] focus-visible:shadow-[0_0_0_4px_var(--color-primary-deep)]'

export default function Hero({ slides = [] }: HeroProps) {
  const hasSlides = slides.length > 0
  const hasMultipleSlides = slides.length > 1

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: hasMultipleSlides },
    hasMultipleSlides
      ? [Autoplay({ delay: 6000, stopOnInteraction: false, playOnInit: false })]
      : []
  )
  const [selectedIndex, setSelectedIndex] = useState(0)

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    emblaApi.on('select', onSelect)
    emblaApi.on('reInit', onSelect)
    return () => {
      emblaApi.off('select', onSelect)
      emblaApi.off('reInit', onSelect)
    }
  }, [emblaApi, onSelect])

  useEffect(() => {
    if (!emblaApi || !hasMultipleSlides) return
    const autoplay = emblaApi.plugins()?.autoplay
    if (!autoplay) return

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncAutoplay = () => {
      if (mediaQuery.matches) {
        autoplay.stop()
      } else {
        autoplay.play()
      }
    }

    syncAutoplay()
    mediaQuery.addEventListener('change', syncAutoplay)
    return () => {
      mediaQuery.removeEventListener('change', syncAutoplay)
      autoplay.stop()
    }
  }, [emblaApi, hasMultipleSlides])

  if (!hasSlides) {
    return null
  }

  const currentLabel = String(selectedIndex + 1).padStart(2, '0')
  const totalLabel = String(slides.length).padStart(2, '0')

  return (
    <section
      aria-label="Destaques editoriais"
      className="relative overflow-hidden bg-[var(--color-primary-deep)]"
    >
      <div className="embla" ref={emblaRef}>
        <div className="embla__container flex">
          {slides.map((slide, idx) => (
            <HeroSlide key={slide.id} slide={slide} isFirst={idx === 0} />
          ))}
        </div>
      </div>

      {hasMultipleSlides && (
        <div
          role="group"
          aria-label="Controles do carrossel editorial"
          className="absolute right-4 bottom-4 z-20 flex items-center gap-1.5 sm:right-8 sm:bottom-6"
        >
          <span
            aria-label={`Slide ${selectedIndex + 1} de ${slides.length}`}
            className="inline-flex min-h-11 items-center rounded-sm border border-[var(--color-primary-hover)] bg-[var(--color-primary-deep)]/90 px-3 font-mono text-xs font-medium tabular-nums text-[var(--color-accent-on-dark)] sm:text-sm"
          >
            {currentLabel} / {totalLabel}
          </span>

          <button
            type="button"
            onClick={scrollPrev}
            className={CONTROL_BTN}
            aria-label="Slide anterior"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={scrollNext}
            className={CONTROL_BTN}
            aria-label="Próximo slide"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  )
}
