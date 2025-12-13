"use client"

import { motion, AnimatePresence } from "framer-motion"
import { HelpCircle, Terminal, X } from "lucide-react"
import { useState } from "react"

export function CommandHelpPanel() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Help Toggle Button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] p-3 transition-all duration-200 group"
        title="Command Reference"
      >
        {isOpen ? (
          <X className="w-5 h-5 text-[#808080] group-hover:text-[#e0e0e0]" />
        ) : (
          <HelpCircle className="w-5 h-5 text-[#808080] group-hover:text-[#4ade80]" />
        )}
      </motion.button>

      {/* Help Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-screen w-full md:w-[420px] bg-[#0a0a0a] border-l border-[#1a1a1a] z-50 overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1a1a1a]">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-[#4ade80]" />
                  <h2 className="text-xl font-bold text-[#e0e0e0]">Command Reference</h2>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-[#606060] hover:text-[#e0e0e0] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Start */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-[#4ade80] mb-3 tracking-wide">QUICK START</h3>
                <div className="space-y-2 text-sm text-[#808080]">
                  <p>
                    • Type <span className="text-[#e0e0e0] font-mono">/</span> at line start to enter command mode
                  </p>
                  <p>
                    • Type <span className="text-[#e0e0e0] font-mono">[[</span> to link to other entries
                  </p>
                  <p>
                    • Press <span className="text-[#e0e0e0] font-mono">Ctrl+S</span> to save after 2s pause
                  </p>
                  <p>• Write 50+ words before saving</p>
                </div>
              </div>

              {/* Task & Activity Commands */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-[#4ade80] mb-3 tracking-wide">PRODUCTIVITY</h3>
                <div className="space-y-4">
                  <CommandItem
                    command="/task"
                    args="<title>"
                    description="Create a new task"
                    example="/task Review Q4 goals"
                  />
                  <CommandItem
                    command="/start"
                    args="<activity>"
                    description="Start tracking an activity"
                    example="/start Deep work session"
                  />
                  <CommandItem command="/stop" description="Stop the current activity" example="/stop" />
                </div>
              </div>

              {/* Writing Commands */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-[#4ade80] mb-3 tracking-wide">WRITING</h3>
                <div className="space-y-4">
                  <CommandItem
                    command="/focus"
                    description="Isolate current paragraph (Esc to exit)"
                    example="/focus"
                  />
                  <CommandItem command="/break" description="Insert a section break" example="/break" />
                  <CommandItem command="/heavy" description="Mark paragraph as important" example="/heavy" />
                  <CommandItem command="/mute" description="Mark paragraph as low priority" example="/mute" />
                </div>
              </div>

              {/* Entry Management */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-[#4ade80] mb-3 tracking-wide">ENTRY MANAGEMENT</h3>
                <div className="space-y-4">
                  <CommandItem
                    command="/hold"
                    args="<hours>"
                    description="Lock entry for specified hours"
                    example="/hold 24"
                  />
                  <CommandItem command="/resume" description="Unlock a held entry" example="/resume" />
                  <CommandItem command="/anchor" description="Pin entry in graph (high gravity)" example="/anchor" />
                  <CommandItem command="/drift" description="Let entry float freely (low gravity)" example="/drift" />
                </div>
              </div>

              {/* System Commands */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-[#4ade80] mb-3 tracking-wide">SYSTEM</h3>
                <div className="space-y-4">
                  <CommandItem command="/silence" description="Suppress AI prompts" example="/silence" />
                  <CommandItem command="/status" description="Show session statistics" example="/status" />
                </div>
              </div>

              {/* Keyboard Shortcuts */}
              <div>
                <h3 className="text-sm font-bold text-[#4ade80] mb-3 tracking-wide">KEYBOARD SHORTCUTS</h3>
                <div className="space-y-2 text-sm">
                  <ShortcutItem shortcut="Ctrl+S" description="Save entry" />
                  <ShortcutItem shortcut="Esc" description="Exit command/focus mode" />
                  <ShortcutItem shortcut="Tab" description="Accept link suggestion" />
                  <ShortcutItem shortcut="↑/↓" description="Navigate link suggestions" />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function CommandItem({
  command,
  args,
  description,
  example,
}: {
  command: string
  args?: string
  description: string
  example: string
}) {
  return (
    <div className="border border-[#1a1a1a] p-3 hover:border-[#2a2a2a] transition-colors">
      <div className="flex items-baseline gap-2 mb-1">
        <code className="text-[#4ade80] font-mono text-sm">{command}</code>
        {args && <span className="text-[#606060] text-xs font-mono">{args}</span>}
      </div>
      <p className="text-[#808080] text-xs mb-2">{description}</p>
      <div className="bg-[#0f0f0f] px-2 py-1 border border-[#1a1a1a]">
        <code className="text-[#606060] text-xs font-mono">{example}</code>
      </div>
    </div>
  )
}

function ShortcutItem({ shortcut, description }: { shortcut: string; description: string }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-[#808080]">{description}</span>
      <kbd className="px-2 py-1 bg-[#0f0f0f] border border-[#1a1a1a] text-[#4ade80] text-xs font-mono">{shortcut}</kbd>
    </div>
  )
}
