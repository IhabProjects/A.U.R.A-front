"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Target, X, Play, Pause } from "lucide-react"
import { useAuraStore } from "@/lib/aura-store"
import { toast } from "@/lib/toast"

export function FocusSession() {
  const [isOpen, setIsOpen] = useState(false)
  const [goal, setGoal] = useState("")
  const [duration, setDuration] = useState(25)
  const [isActive, setIsActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const startActivity = useAuraStore((state) => state.startActivity)
  const stopActivity = useAuraStore((state) => state.stopActivity)

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isActive, timeLeft])

  const handleStart = () => {
    if (!goal.trim()) {
      toast.error("Enter a focus goal first")
      return
    }

    setTimeLeft(duration * 60)
    setIsActive(true)
    startActivity(`Focus: ${goal}`)
    toast.success(`Focus session started: ${duration} minutes`)
  }

  const handlePause = () => {
    setIsActive(false)
    stopActivity()
  }

  const handleComplete = () => {
    setIsActive(false)
    stopActivity()
    toast.success("Focus session complete!")
    setGoal("")
    setTimeLeft(0)
  }

  const handleCancel = () => {
    if (isActive) {
      stopActivity()
    }
    setIsActive(false)
    setGoal("")
    setTimeLeft(0)
    setIsOpen(false)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <>
      {/* Floating button */}
      {!isActive && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-36 right-6 z-150 p-4 bg-[#4ade80] text-[#0a0a0a] hover:bg-[#3bc970] transition-colors"
        >
          <Target className="w-5 h-5" />
        </button>
      )}

      {/* Timer display when active */}
      {isActive && (
        <div className="fixed bottom-36 right-6 z-150 bg-[#0a0a0a] border-2 border-[#4ade80] p-4">
          <div className="text-xs uppercase tracking-widest text-[#606060] mb-2">Focus Session</div>
          <div className="text-3xl font-mono text-[#4ade80] mb-2">{formatTime(timeLeft)}</div>
          <div className="text-sm text-[#e0e0e0] mb-3 truncate max-w-[200px]">{goal}</div>
          <div className="flex gap-2">
            <button
              onClick={handlePause}
              className="flex-1 px-3 py-2 bg-[#1a1a1a] text-xs uppercase tracking-widest text-[#e0e0e0] hover:bg-[#2a2a2a] transition-colors"
            >
              <Pause className="w-4 h-4 mx-auto" />
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 px-3 py-2 bg-[#ef4444] text-xs uppercase tracking-widest text-[#0a0a0a] hover:bg-[#dc2626] transition-colors"
            >
              <X className="w-4 h-4 mx-auto" />
            </button>
          </div>
        </div>
      )}

      {/* Setup modal */}
      <AnimatePresence>
        {isOpen && !isActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#0a0a0a] border-2 border-[#2a2a2a] p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg uppercase tracking-widest text-[#e0e0e0]">Focus Session</h2>
                <button onClick={() => setIsOpen(false)} className="text-[#606060] hover:text-[#e0e0e0]">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-[#606060] mb-2">Goal</label>
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="What will you focus on?"
                    className="w-full bg-[#0f0f0f] border border-[#2a2a2a] px-4 py-3 text-sm text-[#e0e0e0] focus:outline-none focus:border-[#4ade80] placeholder:text-[#404040]"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest text-[#606060] mb-2">
                    Duration (minutes)
                  </label>
                  <div className="flex gap-2">
                    {[15, 25, 45, 60].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => setDuration(mins)}
                        className={`flex-1 px-4 py-3 text-sm transition-colors ${
                          duration === mins
                            ? "bg-[#4ade80] text-[#0a0a0a]"
                            : "bg-[#1a1a1a] text-[#808080] hover:bg-[#2a2a2a] hover:text-[#e0e0e0]"
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleStart}
                  disabled={!goal.trim()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#4ade80] text-[#0a0a0a] text-xs uppercase tracking-widest hover:bg-[#3bc970] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Play className="w-4 h-4" />
                  Start Focus Session
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
