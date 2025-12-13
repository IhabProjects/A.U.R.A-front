"use client"

import { useState } from "react"
import { WritingInterface } from "@/components/writing-interface"
import { useAuraStore } from "@/lib/aura-store"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, FileText, Calendar, ChevronRight } from "lucide-react"

export function ThoughtsMode() {
  const entries = useAuraStore((state) => state.entries)
  const currentEntry = useAuraStore((state) => state.currentEntry)
  const setCurrentEntry = useAuraStore((state) => state.setCurrentEntry)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  const sortedEntries = [...entries].sort((a, b) => b.createdAt - a.createdAt)

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <AnimatePresence initial={false}>
        {!sidebarCollapsed && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: window.innerWidth < 768 ? "100%" : 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-r border-[#1a1a1a] bg-[#0a0a0a] overflow-hidden flex flex-col md:relative absolute inset-0 z-10"
          >
            <div className="p-4 border-b border-[#1a1a1a]">
              <button
                onClick={() => setCurrentEntry(null)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] transition-all text-xs uppercase tracking-wide"
              >
                <Plus className="w-4 h-4" />
                New Thought
              </button>
            </div>

            <div className="flex-1 overflow-auto">
              <div className="p-4">
                <div className="text-[10px] uppercase tracking-widest text-[#606060] mb-4">
                  {entries.length} Thought{entries.length !== 1 ? "s" : ""}
                </div>
                <div className="space-y-2">
                  {sortedEntries.map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => setCurrentEntry(entry)}
                      className={`w-full text-left p-3 border transition-all ${
                        currentEntry?.id === entry.id
                          ? "border-[#4ade80] bg-[#0f0f0f]"
                          : "border-[#1a1a1a] hover:border-[#2a2a2a] hover:bg-[#0f0f0f]"
                      }`}
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <FileText className="w-3 h-3 text-[#606060] mt-0.5 flex-shrink-0" />
                        <span className="text-xs font-mono text-[#e0e0e0] line-clamp-1">
                          {entry.title || "Untitled"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[9px] text-[#606060] pl-5">
                        <Calendar className="w-3 h-3" />
                        {formatDate(entry.createdAt)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-[#1a1a1a] border border-[#2a2a2a] p-2 hover:bg-[#252525] transition-all md:block"
        style={{ left: sidebarCollapsed ? 0 : window.innerWidth < 768 ? "calc(100% - 48px)" : 320 }}
      >
        <ChevronRight
          className={`w-4 h-4 text-[#606060] transition-transform ${!sidebarCollapsed ? "rotate-180" : ""}`}
        />
      </button>

      {/* Editor Area */}
      <div className="flex-1 overflow-hidden">
        <WritingInterface />
      </div>
    </div>
  )
}
