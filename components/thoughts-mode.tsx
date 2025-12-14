"use client"

import { useState } from "react"
import { WritingInterface } from "@/components/writing-interface"
import { useAuraStore } from "@/lib/aura-store"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, FileText, Calendar, ChevronRight, Menu } from "lucide-react"

export function ThoughtsMode() {
  const entries = useAuraStore((state) => state.entries)
  const currentEntry = useAuraStore((state) => state.currentEntry)
  const setCurrentEntry = useAuraStore((state) => state.setCurrentEntry)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [showMobileSidebar, setShowMobileSidebar] = useState(false)

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  const sortedEntries = [...entries].sort((a, b) => b.createdAt - a.createdAt)

  return (
    <div className="flex h-full relative">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setShowMobileSidebar(true)}
        className="md:hidden fixed bottom-24 right-4 z-30 bg-[#4ade80] text-[#0a0a0a] p-3 rounded-full shadow-lg touch-manipulation"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Sidebar */}
      <AnimatePresence initial={false}>
        {(!sidebarCollapsed || showMobileSidebar) && (
          <>
            {showMobileSidebar && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="md:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
                onClick={() => setShowMobileSidebar(false)}
              />
            )}

            <motion.div
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-80 border-r border-[#1a1a1a] bg-[#0a0a0a] overflow-hidden flex flex-col md:relative fixed inset-y-0 left-0 z-50"
            >
              <div className="p-4 border-b border-[#1a1a1a]">
                <button
                  onClick={() => {
                    setCurrentEntry(null)
                    setShowMobileSidebar(false)
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#1a1a1a] active:bg-[#252525] border border-[#2a2a2a] transition-all text-xs uppercase tracking-wide touch-manipulation"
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
                        onClick={() => {
                          setCurrentEntry(entry)
                          setShowMobileSidebar(false)
                        }}
                        className={`w-full text-left p-3 border transition-all touch-manipulation ${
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
          </>
        )}
      </AnimatePresence>

      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-[#1a1a1a] border border-[#2a2a2a] p-2 hover:bg-[#252525] transition-all"
        style={{ left: sidebarCollapsed ? 0 : 320 }}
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
