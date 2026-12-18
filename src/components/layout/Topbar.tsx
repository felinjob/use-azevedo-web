'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const MESSAGES = [
  "Frete Grátis via PAC acima de R$ 199 no PIX ou R$ 299 no Cartão",
  "Dúvida na numeração? Use o Consultor de Caimento na página da peça",
  "Modelagem autoral do 44 ao 56+ • Confira nossa Política de Trocas"
]

export default function Topbar() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % MESSAGES.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="bg-[var(--color-primary)] text-[var(--color-on-primary)] py-2 px-4 text-[11px] font-medium tracking-[0.08em] overflow-hidden relative">
      <div className="container mx-auto flex justify-center md:justify-between items-center gap-2 h-5">
        <div className="w-full text-center md:text-left flex-1 relative h-full overflow-hidden flex items-center justify-center md:justify-start">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={index}
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              exit={{ y: -20 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="absolute inset-x-0 truncate text-[var(--color-on-primary)]"
            >
              {MESSAGES[index]}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="hidden md:flex items-center justify-end gap-2 flex-1 text-[var(--color-on-primary)]/90">
          <span>WhatsApp Oficial:</span>
          <span className="font-bold text-[var(--color-on-primary)]">(21) 97859-4358</span>
        </div>
      </div>
    </div>
  )
}

