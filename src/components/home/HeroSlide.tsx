'use client'

import Image from 'next/image'
import Link from 'next/link'
import { hasMeaningfulHeroText, parseHeroImage } from '@/lib/hero-framing'

export interface HeroSlideItem {
  id: string
  title: string
  subtitle?: string | null
  imageUrl: string
  linkUrl: string
}

interface HeroSlideProps {
  slide: HeroSlideItem
  isFirst: boolean
}

const PHOTO_FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring-inverse)] focus-visible:shadow-[0_0_0_4px_var(--color-primary-deep)]'

export default function HeroSlide({ slide, isFirst }: HeroSlideProps) {
  const trimmedTitle = hasMeaningfulHeroText(slide.title) ? slide.title.trim() : ''
  const trimmedSubtitle = hasMeaningfulHeroText(slide.subtitle) ? (slide.subtitle?.trim() ?? '') : ''
  const hasText = Boolean(trimmedTitle || trimmedSubtitle)
  const { cleanUrl, framing } = parseHeroImage(slide.imageUrl, hasText)

  const destinationHref = slide.linkUrl.startsWith('/?')
    ? `${slide.linkUrl}#colecao`
    : slide.linkUrl
  const showAmbientBackdrop = framing.fit === 'contain' || framing.zoom < 100
  const hasOverlayContent = hasText || framing.showButton
  const HeadingTag = isFirst ? 'h1' : 'h2'

  const slideFrame = (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--color-primary-deep)] sm:aspect-auto sm:h-[72vh] md:h-[80vh]">
      {showAmbientBackdrop && cleanUrl && (
        <Image
          src={cleanUrl}
          alt=""
          aria-hidden="true"
          fill
          loading="lazy"
          fetchPriority="low"
          decoding="async"
          className="pointer-events-none scale-110 object-cover opacity-55 blur-2xl"
          sizes="(max-width: 640px) 100vw, 50vw"
        />
      )}

      {cleanUrl && (
        <div
          className="absolute inset-0 h-full w-full opacity-100"
          style={{
            transform: framing.zoom !== 100 ? `scale(${framing.zoom / 100})` : undefined,
            transformOrigin: `${framing.x}% ${framing.y}%`,
          }}
        >
          <Image
            src={cleanUrl}
            alt={trimmedTitle || 'Coleção editorial Use Azevedo'}
            fill
            priority={isFirst}
            loading={isFirst ? 'eager' : 'lazy'}
            fetchPriority={isFirst ? 'high' : 'low'}
            decoding={isFirst ? 'sync' : 'async'}
            className={framing.fit === 'contain' ? 'object-contain' : 'object-cover'}
            style={{ objectPosition: `${framing.x}% ${framing.y}%` }}
            sizes="100vw"
          />
        </div>
      )}

      {hasOverlayContent && framing.overlay > 0 && (
        <div
          className="pointer-events-none absolute inset-0 bg-[var(--color-primary-deep)]"
          style={{ opacity: framing.overlay / 100 }}
        />
      )}

      {hasOverlayContent && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--color-primary-deep)]/95 via-[var(--color-primary-deep)]/70 to-transparent pt-20 pb-20 sm:pt-28 sm:pb-12 md:pb-14">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="pointer-events-auto max-w-xl pr-6 text-left sm:pr-40">
              {trimmedTitle && (
                <HeadingTag className="font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[var(--color-on-primary)]">
                  {trimmedTitle}
                </HeadingTag>
              )}
              {trimmedSubtitle && (
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--color-on-primary)] sm:mt-4 sm:text-base md:text-lg">
                  {trimmedSubtitle}
                </p>
              )}
              {framing.showButton && (
                <div className="mt-6">
                  <Link
                    href={destinationHref}
                    className={`scroll-mb-24 inline-flex min-h-[48px] items-center justify-center rounded-sm bg-[var(--color-surface)] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)] sm:text-sm ${PHOTO_FOCUS}`}
                  >
                    Explorar Coleção
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="embla__slide relative min-w-0 flex-[0_0_100%]">
      {!framing.showButton ? (
        <Link
          href={destinationHref}
          className={`scroll-mb-24 block h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--color-focus-ring-inverse)]`}
          aria-label={trimmedTitle || 'Explorar coleção Use Azevedo'}
        >
          {slideFrame}
        </Link>
      ) : (
        slideFrame
      )}
    </div>
  )
}
