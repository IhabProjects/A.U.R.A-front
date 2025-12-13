"use client"

import { motion, AnimatePresence } from "framer-motion"
import type { Entry } from "@/lib/types"

interface SidebarProps {
  entries: Entry[]
  currentEntry: Entry | null
  onSelectEntry: (entry: Entry) => void
  onNewEntry: () => void
  isOpen: boolean
  onToggle: () => void
  onToggleGraph: () => void
  onToggleTimeline: () => void
  showGraph: boolean
  showTimeline: boolean
}

export function Sidebar({
  entries,
  currentEntry,
  onSelectEntry,
  onNewEntry,
  isOpen,
  onToggle,
  onToggleGraph,
  onToggleTimeline,
  showGraph,
  showTimeline,
}: SidebarProps) {
  const sortedEntries = [...entries].sort((a, b) => b.timestamp - a.timestamp)

  return (
    <>
      <button
        onClick={onToggle}
        className="absolute top-6 left-6 z-50 w-7 h-7 flex items-center justify-center bg-[#0f0f0f] hover:bg-[#1a1a1a] border border-[#2a2a2a] transition-all duration-150"
        aria-label="Toggle sidebar"
      >
        <span className="text-[#606060] text-[10px]">{isOpen ? "◂" : "▸"}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="w-70 border-r border-[#1a1a1a] bg-[#0a0a0a] flex flex-col"
          >
            <div className="px-5 py-5 border-b border-[#1a1a1a]">
              <button
                onClick={onNewEntry}
                className="w-full px-3 py-2.5 bg-[#0f0f0f] hover:bg-[#1a1a1a] text-[#b0b0b0] text-xs font-mono border border-[#2a2a2a] transition-all duration-150"
              >
                new
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[#1a1a1a] space-y-2">
              <button
                onClick={onToggleGraph}
                className={`w-full px-3 py-2 text-xs font-mono border transition-all duration-150 ${
                  showGraph
                    ? "bg-[#0f0f0f] text-[#4ade80] border-[#2a2a2a]"
                    : "bg-transparent text-[#505050] border-[#1a1a1a] hover:border-[#2a2a2a] hover:text-[#707070]"
                }`}
              >
                graph
              </button>
              <button
                onClick={onToggleTimeline}
                className={`w-full px-3 py-2 text-xs font-mono border transition-all duration-150 ${
                  showTimeline
                    ? "bg-[#0f0f0f] text-[#4ade80] border-[#2a2a2a]"
                    : "bg-transparent text-[#505050] border-[#1a1a1a] hover:border-[#2a2a2a] hover:text-[#707070]"
                }`}
              >
                timeline
              </button>
            </div>

            <div className="flex-1 overflow-auto">
              {sortedEntries.length === 0 ? (
                <div className="px-5 py-12 text-xs text-[#303030] font-mono">empty</div>
              ) : (
                <div className="py-1">
                  {sortedEntries.map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => onSelectEntry(entry)}
                      className={`w-full px-5 py-3 text-left hover:bg-[#0f0f0f] transition-all duration-100 border-l-2 ${
                        currentEntry?.id === entry.id ? "bg-[#0f0f0f] border-[#4ade80]" : "border-transparent"
                      }`}
                    >
                      <div className="text-xs text-[#c0c0c0] mb-1.5 truncate font-mono">{entry.title}</div>
                      <div className="flex items-center gap-2 text-[10px] text-[#505050] font-mono">
                        {entry.links.length > 0 && (
                          <span className="text-[#4ade80] opacity-60">{entry.links.length}</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#1a1a1a] text-[10px] text-[#404040] font-mono">
              {entries.length}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
