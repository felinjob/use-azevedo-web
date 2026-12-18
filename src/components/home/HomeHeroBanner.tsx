import Hero from '@/components/home/Hero'
import CategoryStories from '@/components/home/CategoryStories'
import {
  getCachedActiveHighlights,
  type CachedBannerHighlight,
} from '@/lib/cache/catalog-cache'

interface HomeHeroBannerProps {
  isCatalogView: boolean
  highlights?: CachedBannerHighlight[]
}

export default async function HomeHeroBanner({
  isCatalogView,
  highlights,
}: HomeHeroBannerProps) {
  const activeHighlights = highlights ?? (await getCachedActiveHighlights())
  const heroSlides = activeHighlights.filter((h) => h.type === 'HERO_SLIDE')
  const storyCircles = activeHighlights.filter((h) => h.type === 'STORY_CIRCLE')

  return (
    <>
      {!isCatalogView && <Hero slides={heroSlides} />}
      <CategoryStories stories={storyCircles} />
    </>
  )
}
