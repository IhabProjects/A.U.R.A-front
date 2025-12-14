"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useAuraStore } from "@/lib/aura-store"
import { AlertTriangle, TrendingDown, Clock } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export function AICoach() {
  const [insight, setInsight] = useState<{
    type: "warning" | "suggestion" | "encouragement"
    message: string
    icon: React.ReactNode
  } | null>(null)

  const derivedState = useAuraStore((state) => state.derivedState)

  useEffect(() => {
    const checkInsights = () => {
      const tasks = Array.from(derivedState.tasks.values())
      const activeTasks = tasks.filter((t) => t.status === "active")
      const now = Date.now()

      // Check for stale tasks (created over 2 days ago, not completed)
      const staleTasks = activeTasks.filter((t) => now - t.createdAt > 2 * 24 * 60 * 60 * 1000)

      if (staleTasks.length > 0 && !derivedState.currentActivity) {
        setInsight({
          type: "warning",
          message: `${staleTasks.length} task${staleTasks.length > 1 ? "s" : ""} sitting idle for 2+ days. Start working.`,
          icon: <AlertTriangle className="w-5 h-5" />,
        })
        return
      }

      // Check for idle state with pending tasks
      if (!derivedState.currentActivity && activeTasks.length > 0) {
        const idleDuration = derivedState.idleStartedAt ? now - derivedState.idleStartedAt : 0
        if (idleDuration > 60 * 60 * 1000) {
          setInsight({
            type: "warning",
            message: "Idle for 1+ hour with active tasks. Log what you're doing or start a task.",
            icon: <Clock className="w-5 h-5" />,
          })
          return
        }
      }

      // Check completion rate
      const completedTasks = tasks.filter((t) => t.status === "completed")
      const completionRate = tasks.length > 0 ? completedTasks.length / tasks.length : 0

      if (tasks.length > 5 && completionRate < 0.3) {
        setInsight({
          type: "suggestion",
          message: `Low completion rate (${Math.round(completionRate * 100)}%). Focus on finishing tasks.`,
          icon: <TrendingDown className="w-5 h-5" />,
        })
        return
      }

      setInsight(null)
    }

    checkInsights()
    const interval = setInterval(checkInsights, 30000)

    return () => clearInterval(interval)
  }, [derivedState])

  return (
    <AnimatePresence>
      {insight && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-20 right-6 z-150 max-w-sm"
        >
          <div
            className={`p-4 border-2 bg-[#0a0a0a] ${
              insight.type === "warning"
                ? "border-[#ef4444] text-[#ef4444]"
                : insight.type === "suggestion"
                  ? "border-[#f59e0b] text-[#f59e0b]"
                  : "border-[#4ade80] text-[#4ade80]"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{insight.icon}</div>
              <div className="flex-1">
                <div className="text-xs uppercase tracking-widest mb-1 opacity-60">AI COACH</div>
                <div className="text-sm font-mono">{insight.message}</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
