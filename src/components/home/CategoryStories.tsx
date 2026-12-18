'use client'

import Link from 'next/link'
import Image from 'next/image'
import { parseHeroImage } from '@/lib/hero-framing'

export interface StoryCircleItem {
  id: string
  title: string
  imageUrl: string
  linkUrl: string
}

interface CategoryStoriesProps {
  stories?: StoryCircleItem[]
}

const DEFAULT_CATEGORIES: StoryCircleItem[] = [
  { id: 'def-1', title: 'Vestidos', linkUrl: '/?categoria=vestidos-e-vestidos-curtos', imageUrl: '' },
  { id: 'def-2', title: 'Croppeds & Blusas', linkUrl: '/?categoria=cropped-e-blusas', imageUrl: '' },
  { id: 'def-3', title: 'Conjuntos', linkUrl: '/?categoria=macaquinhos-e-conjuntos', imageUrl: '' },
  { id: 'def-4', title: 'Saias & Calças', linkUrl: '/?categoria=saias-calcas-e-shorts', imageUrl: '' },
]

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]'

export default function CategoryStories({ stories = [] }: CategoryStoriesProps) {
  const displayStories = stories.length > 0 ? stories : DEFAULT_CATEGORIES

  return (
    <section
      aria-label="Capítulos da coleção"
      className="border-b border-[var(--color-hairline)] bg-[var(--color-surface)] py-5 sm:py-6"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="flex flex-nowrap items-stretch gap-3 overflow-x-auto pb-1 snap-x sm:gap-4 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:overflow-visible lg:pb-0"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {displayStories.map((story, idx) => {
            const targetUrl = story.linkUrl.includes('#')
              ? story.linkUrl
              : story.linkUrl.startsWith('/?')
                ? `${story.linkUrl}#colecao`
                : story.linkUrl
            const chapterNumber = String(idx + 1).padStart(2, '0')
            const imageSrc = story.imageUrl ? parseHeroImage(story.imageUrl).cleanUrl : ''

            return (
              <Link
                key={story.id}
                href={targetUrl}
                className={`group scroll-mb-24 flex min-w-[210px] shrink-0 snap-start items-center gap-3.5 rounded-sm border border-[var(--color-hairline)] bg-[var(--color-surface-subtle)] p-2 pr-4 transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-editorial)] lg:min-w-0 ${FOCUS_RING}`}
              >
                <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-sm border border-[var(--color-hairline)] bg-[var(--color-surface-editorial)]">
                  {imageSrc ? (
                    <Image
                      src={imageSrc}
                      alt=""
                      aria-hidden="true"
                      fill
                      decoding="async"
                      fetchPriority="low"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
                      sizes="48px"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-full w-full items-center justify-center font-serif text-lg font-semibold text-[var(--color-primary)]"
                    >
                      {story.title.charAt(0)}
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-col">
                  <span className="font-mono text-xs font-medium tabular-nums text-[var(--color-on-surface-muted)]">
                    {chapterNumber}
                  </span>
                  <span className="font-serif text-sm font-semibold leading-snug text-[var(--color-on-surface)] transition-colors group-hover:text-[var(--color-primary)] sm:text-base">
                    {story.title}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
