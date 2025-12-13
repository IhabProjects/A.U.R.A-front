"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"
import { Sparkles } from "lucide-react"

interface AIPromptProps {
  prompt: string
  isWriting: boolean
  sessionActive: boolean
}

export function AIPrompt({ prompt, isWriting, sessionActive }: AIPromptProps) {
  const [isLocked, setIsLocked] = useState(false)

  useEffect(() => {
    if (isWriting && !isLocked) {
      const timer = setTimeout(() => setIsLocked(true), 2000)
      return () => clearTimeout(timer)
    }
  }, [isWriting, isLocked])

  useEffect(() => {
    if (!sessionActive) {
      setIsLocked(false)
    }
  }, [sessionActive])

  return (
    <AnimatePresence>
      {!isLocked && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{
            opacity: isWriting ? 0.3 : 1,
            y: 0,
          }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="border-b border-[#1a1a1a] bg-[#0a0a0a]"
        >
          <div className="max-w-2xl mx-auto px-8 py-6">
            <div className="flex items-start gap-3 font-mono">
              <Sparkles className="w-4 h-4 text-[#4ade80] shrink-0 mt-0.5 opacity-40" />
              <div className="flex-1">
                <div className="text-[9px] text-[#505050] uppercase tracking-wider mb-1">System Prompt</div>
                <p className="text-sm text-[#909090] leading-[1.7] tracking-tight">{prompt}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
