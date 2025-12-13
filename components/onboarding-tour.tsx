"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"
import { ChevronRight, X, CheckCircle2 } from "lucide-react"
import { safeLocalStorage } from "@/lib/env-utils"

const TOUR_STEPS = [
  {
    title: "Welcome to AURA",
    content: "This is your AI-driven life logging system. Every thought, task, and activity is captured and connected.",
    highlight: "main",
  },
  {
    title: "Terminal Editor",
    content: "Start typing to begin. Write at least 50 words before you can save. The system rewards depth.",
    highlight: "editor",
  },
  {
    title: "Command Mode",
    content: "Type / at the start of a line to enter command mode. Try /task, /start, /focus, and more.",
    highlight: "command",
  },
  {
    title: "Link Your Thoughts",
    content: "Type [[ to create bidirectional links between entries. Your knowledge forms a living network.",
    highlight: "links",
  },
  {
    title: "Need Help?",
    content: "Click the help button (bottom right) anytime to see all commands and shortcuts.",
    highlight: "help",
  },
]

export function OnboardingTour() {
  const [currentStep, setCurrentStep] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const storage = safeLocalStorage()
    const tourCompleted = storage.getItem("aura_tour_completed")
    if (!tourCompleted) {
      setTimeout(() => setIsVisible(true), 1000)
    }
  }, [])

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      completeTour()
    }
  }

  const handleSkip = () => {
    completeTour()
  }

  const completeTour = () => {
    setIsVisible(false)
    const storage = safeLocalStorage()
    storage.setItem("aura_tour_completed", "true")
  }

  if (!isVisible) return null

  const step = TOUR_STEPS[currentStep]
  const isLastStep = currentStep === TOUR_STEPS.length - 1

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
        onClick={handleSkip}
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[#0f0f0f] border border-[#2a2a2a] p-8"
        >
          <button
            onClick={handleSkip}
            className="absolute top-4 right-4 text-[#606060] hover:text-[#e0e0e0] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex gap-2 mb-6">
            {TOUR_STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 transition-colors duration-300 ${
                  i <= currentStep ? "bg-[#4ade80]" : "bg-[#1a1a1a]"
                }`}
              />
            ))}
          </div>

          <div className="mb-8">
            <h3 className="text-2xl font-bold text-[#e0e0e0] mb-3">{step.title}</h3>
            <p className="text-[#808080] leading-relaxed">{step.content}</p>
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={handleSkip}
              className="text-sm text-[#606060] hover:text-[#808080] transition-colors font-mono"
            >
              Skip tour
            </button>
            <button
              onClick={handleNext}
              className="flex items-center gap-2 bg-[#4ade80] hover:bg-[#3bc66a] text-[#0a0a0a] px-6 py-2.5 font-mono text-sm transition-all duration-200"
            >
              {isLastStep ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Start Logging</span>
                </>
              ) : (
                <>
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div className="mt-4 text-center text-xs text-[#505050] font-mono">
            {currentStep + 1} / {TOUR_STEPS.length}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
