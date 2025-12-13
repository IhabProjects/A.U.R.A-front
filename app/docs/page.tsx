"use client"

import { motion } from "framer-motion"
import { Terminal, ArrowLeft, Book, Zap, GitBranch, Code2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e0e0e0] font-mono">
      {/* Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#1a1a1a] bg-[#0a0a0a]/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:text-[#4ade80] transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <Terminal className="w-5 h-5 text-[#4ade80]" />
            <span className="text-lg font-semibold">AURA</span>
          </Link>
          <Link href="/app">
            <Button className="bg-white text-[#0a0a0a] hover:bg-[#e0e0e0]">Launch App</Button>
          </Link>
        </div>
      </nav>

      {/* Documentation Content */}
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h1 className="text-5xl font-bold mb-6">
              Documentation
              <span className="text-[#4ade80]">.</span>
            </h1>
            <p className="text-xl text-[#808080] mb-12">
              Everything you need to master AURA and build your second brain.
            </p>
          </motion.div>

          {/* Quick Start */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-16 border border-[#1a1a1a] p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <Zap className="w-6 h-6 text-[#4ade80]" />
              <h2 className="text-3xl font-bold">Quick Start</h2>
            </div>
            <div className="space-y-4 text-[#b0b0b0] leading-relaxed">
              <p>
                <strong className="text-[#e0e0e0]">1. Start Logging Activity:</strong> Click on Activity mode and type
                what you're currently doing. Press Enter to start tracking time automatically.
              </p>
              <p>
                <strong className="text-[#e0e0e0]">2. Create Tasks:</strong> Switch to Tasks mode and add items to your
                task list. Tasks can be linked to activities for automatic time tracking.
              </p>
              <p>
                <strong className="text-[#e0e0e0]">3. Write Thoughts:</strong> Use Thoughts mode for journaling and
                reflection. Link entries with{" "}
                <code className="bg-[#0f0f0f] px-2 py-1 text-[#4ade80]">[[brackets]]</code> to build your knowledge
                graph.
              </p>
              <p>
                <strong className="text-[#e0e0e0]">4. View Timeline:</strong> See all your events in chronological
                order. Filter by activities, tasks, and thoughts.
              </p>
              <p>
                <strong className="text-[#e0e0e0]">5. Explore Graph:</strong> Visualize connections between your
                thoughts. Click nodes to navigate your knowledge network.
              </p>
            </div>
          </motion.section>

          {/* Activity Mode */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-16 border border-[#1a1a1a] p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <Terminal className="w-6 h-6 text-[#4ade80]" />
              <h2 className="text-3xl font-bold">Activity Mode</h2>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold mb-3 text-[#e0e0e0]">Logging Current Activity</h3>
                <p className="text-[#b0b0b0] mb-3">
                  Type what you're doing and press Enter. AURA automatically tracks duration and links to matching
                  tasks.
                </p>
                <div className="bg-[#0f0f0f] border border-[#1a1a1a] p-4 font-mono text-sm">
                  <div className="text-[#4ade80]">$ Working on documentation</div>
                  <div className="text-[#606060] mt-2">→ Activity started at 14:32</div>
                  <div className="text-[#606060]">→ Linked to task: "Write docs"</div>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-3 text-[#e0e0e0]">Retroactive Logging</h3>
                <p className="text-[#b0b0b0] mb-3">
                  Click "Log Past Activity" to add activities you did earlier with custom dates and durations.
                </p>
              </div>
            </div>
          </motion.section>

          {/* Tasks Mode */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-16 border border-[#1a1a1a] p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <Book className="w-6 h-6 text-[#4ade80]" />
              <h2 className="text-3xl font-bold">Tasks Mode</h2>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold mb-3 text-[#e0e0e0]">Creating Tasks</h3>
                <p className="text-[#b0b0b0] mb-3">
                  Add tasks at the top of Tasks mode. They appear in your active list immediately.
                </p>
                <div className="bg-[#0f0f0f] border border-[#1a1a1a] p-4 font-mono text-sm">
                  <div className="text-[#4ade80]">$ Build landing page</div>
                  <div className="text-[#606060] mt-2">→ Task created</div>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-3 text-[#e0e0e0]">Task States</h3>
                <ul className="space-y-2 text-[#b0b0b0]">
                  <li>
                    <strong className="text-[#e0e0e0]">Active:</strong> Tasks you're working on now
                  </li>
                  <li>
                    <strong className="text-[#e0e0e0]">Waiting:</strong> Tasks blocked by external dependencies
                  </li>
                  <li>
                    <strong className="text-[#e0e0e0]">Completed:</strong> Finished tasks with timestamps
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-3 text-[#e0e0e0]">Weekly Planning</h3>
                <p className="text-[#b0b0b0]">
                  Use the Week View button to plan tasks across 7 days. Drag and drop to reschedule.
                </p>
              </div>
            </div>
          </motion.section>

          {/* Thoughts Mode */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-16 border border-[#1a1a1a] p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <GitBranch className="w-6 h-6 text-[#4ade80]" />
              <h2 className="text-3xl font-bold">Thoughts Mode</h2>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold mb-3 text-[#e0e0e0]">Linking Thoughts</h3>
                <p className="text-[#b0b0b0] mb-3">Create bidirectional links between entries using double brackets:</p>
                <div className="bg-[#0f0f0f] border border-[#1a1a1a] p-4 font-mono text-sm">
                  <div className="text-[#e0e0e0]">
                    This relates to <span className="text-[#4ade80]">[[my previous thought]]</span> about productivity.
                  </div>
                  <div className="text-[#606060] mt-2">→ Link created</div>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-3 text-[#e0e0e0]">Minimum Word Count</h3>
                <p className="text-[#b0b0b0]">
                  Write at least 50 words before saving. This encourages deeper reflection and richer entries.
                </p>
              </div>
            </div>
          </motion.section>

          {/* Event Sourcing */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mb-16 border border-[#1a1a1a] p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <Code2 className="w-6 h-6 text-[#4ade80]" />
              <h2 className="text-3xl font-bold">Event Sourcing Architecture</h2>
            </div>
            <div className="space-y-4 text-[#b0b0b0]">
              <p>
                AURA uses an append-only event log where every action is recorded as an immutable event. This provides:
              </p>
              <ul className="space-y-2 ml-6 list-disc">
                <li>Complete audit trail of all changes</li>
                <li>Ability to reconstruct state at any point in time</li>
                <li>Undo/redo functionality</li>
                <li>Data integrity and consistency</li>
              </ul>
              <div className="bg-[#0f0f0f] border border-[#1a1a1a] p-4 font-mono text-sm mt-4">
                <div className="text-[#4ade80]">TASK_CREATED</div>
                <div className="text-[#606060]">→ ACTIVITY_STARTED</div>
                <div className="text-[#606060]">→ ACTIVITY_COMPLETED</div>
                <div className="text-[#606060]">→ TASK_COMPLETED</div>
              </div>
            </div>
          </motion.section>

          {/* Keyboard Shortcuts */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="border border-[#1a1a1a] p-8"
          >
            <h2 className="text-3xl font-bold mb-6">Keyboard Shortcuts</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { keys: "Ctrl/Cmd + S", action: "Save current entry" },
                { keys: "Ctrl/Cmd + N", action: "New entry" },
                { keys: "Ctrl/Cmd + K", action: "Open command help" },
                { keys: "Esc", action: "Close modal/panel" },
                { keys: "Tab", action: "Autocomplete command" },
              ].map((shortcut, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-[#0f0f0f] border border-[#1a1a1a]">
                  <span className="text-[#b0b0b0]">{shortcut.action}</span>
                  <kbd className="px-3 py-1 bg-[#1a1a1a] border border-[#2a2a2a] text-[#4ade80] text-sm rounded">
                    {shortcut.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  )
}
