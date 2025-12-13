"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { eventStore } from "@/lib/event-store"
import type { AuraEvent } from "@/lib/types"

export function TimelineView() {
  const [events, setEvents] = useState<AuraEvent[]>([])

  useEffect(() => {
    setEvents(eventStore.getEvents())

    const unsubscribe = eventStore.subscribe((event) => {
      setEvents(eventStore.getEvents())
    })

    return unsubscribe
  }, [])

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()

    if (isToday) {
      return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  const getEventDisplay = (event: AuraEvent) => {
    switch (event.type) {
      case "TASK_CREATED":
        return { label: "task", detail: event.title, color: "text-[#4ade80]" }
      case "TASK_STARTED":
        return { label: "started", detail: event.taskId.slice(5, 13), color: "text-[#4ade80]" }
      case "TASK_PAUSED":
        return { label: "paused", detail: event.taskId.slice(5, 13), color: "text-[#ffa500]" }
      case "TASK_COMPLETED":
        return { label: "completed", detail: event.taskId.slice(5, 13), color: "text-[#4ade80]" }
      case "ACTIVITY_STARTED":
        return { label: "activity", detail: event.name, color: "text-[#6b7280]" }
      case "ACTIVITY_ENDED":
        return { label: "stopped", detail: event.activityId.slice(9, 17), color: "text-[#6b7280]" }
      case "TEXT_WRITTEN":
        return { label: "wrote", detail: `${event.wordCount}w`, color: "text-[#c0c0c0]" }
      case "ENTRY_CREATED":
        return { label: "entry", detail: event.entry.title.slice(0, 30), color: "text-[#c0c0c0]" }
      case "IDLE_ENTERED":
        return { label: "idle", detail: "", color: "text-[#505050]" }
      case "IDLE_EXITED":
        return { label: "resumed", detail: "", color: "text-[#808080]" }
      default:
        return { label: event.type, detail: "", color: "text-[#404040]" }
    }
  }

  const recentEvents = events.slice(-50).reverse()

  return (
    <div className="flex-1 overflow-auto bg-[#0a0a0a]">
      <div className="max-w-2xl mx-auto px-8 py-8">
        <div className="mb-6 pb-3 border-b border-[#1a1a1a]">
          <h2 className="text-xs font-mono text-[#808080] tracking-wide">timeline</h2>
        </div>

        <div className="space-y-0">
          {recentEvents.map((event, index) => {
            const display = getEventDisplay(event)
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                className="flex items-baseline gap-4 py-2 border-l-2 border-[#1a1a1a] pl-4 hover:border-[#2a2a2a] transition-all"
              >
                <span className="text-[10px] text-[#404040] font-mono w-16 flex-shrink-0">
                  {formatTime(event.timestamp)}
                </span>
                <span className={`text-xs font-mono ${display.color} w-20 flex-shrink-0`}>{display.label}</span>
                {display.detail && <span className="text-xs text-[#606060] font-mono truncate">{display.detail}</span>}
              </motion.div>
            )
          })}
        </div>

        {recentEvents.length === 0 && (
          <div className="py-12 text-center text-xs text-[#404040] font-mono">no events yet</div>
        )}
      </div>
    </div>
  )
}
