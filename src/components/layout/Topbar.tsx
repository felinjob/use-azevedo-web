'use client'

import { useState, useEffect } from 'react'

const MESSAGES = [
  'Frete Grátis via PAC acima de R$ 199 no PIX ou R$ 299 no Cartão',
  'Dúvida na numeração? Use o Consultor de Caimento na página da peça',
  'Modelagem autoral do 44 ao 56+ • Confira nossa Política de Trocas',
]

export default function Topbar() {
  const [index, setIndex] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches)
    const rafId = window.requestAnimationFrame(syncPreference)
    mediaQuery.addEventListener('change', syncPreference)
    return () => {
      window.cancelAnimationFrame(rafId)
      mediaQuery.removeEventListener('change', syncPreference)
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % MESSAGES.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="bg-[var(--color-primary)] text-[var(--color-on-primary)] py-2 px-4 text-xs font-medium tracking-[0.06em] overflow-hidden relative border-b border-[var(--color-primary-hover)]">
      <div className="container mx-auto flex justify-center md:justify-between items-center gap-2 h-5">
        <div className="w-full text-center md:text-left flex-1 relative h-full overflow-hidden flex items-center justify-center md:justify-start">
          {MESSAGES.map((message, i) => {
            const isActive = i === index
            return (
              <div
                key={message}
                aria-hidden={!isActive}
                className={`absolute inset-x-0 truncate text-[var(--color-on-primary)] transition-opacity duration-300 motion-reduce:transition-none ${
                  prefersReducedMotion ? 'duration-0 transition-none' : ''
                } ${isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
              >
                {message}
              </div>
            )
          })}
        </div>

        <div className="hidden md:flex items-center justify-end gap-2 flex-1 text-[var(--color-on-primary)]">
          <span>WhatsApp Oficial:</span>
          <span className="font-mono font-medium text-[var(--color-accent-on-dark)] tabular-nums">
            (21) 97859-4358
          </span>
        </div>
      </div>
    </div>
  )
}
