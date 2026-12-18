'use client'

import dynamic from 'next/dynamic'
import { useUIStore } from '@/lib/store/ui'

const SearchModal = dynamic(() => import('@/components/layout/SearchModal'), { ssr: false })
const MobileNavDrawer = dynamic(() => import('@/components/layout/MobileNavDrawer'), { ssr: false })
const GlobalSizeGuideModal = dynamic(() => import('@/components/common/GlobalSizeGuideModal'), { ssr: false })
const GlobalExchangePolicyModal = dynamic(() => import('@/components/common/GlobalExchangePolicyModal'), { ssr: false })

export default function GlobalOverlays() {
  const isSearchOpen = useUIStore((state) => state.isSearchOpen)
  const isMenuOpen = useUIStore((state) => state.isMenuOpen)
  const isSizeGuideOpen = useUIStore((state) => state.isSizeGuideOpen)
  const isExchangePolicyOpen = useUIStore((state) => state.isExchangePolicyOpen)

  return (
    <>
      {isSearchOpen && <SearchModal />}
      {isMenuOpen && <MobileNavDrawer />}
      {isSizeGuideOpen && <GlobalSizeGuideModal />}
      {isExchangePolicyOpen && <GlobalExchangePolicyModal />}
    </>
  )
}
