"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { useAuraStore } from "@/lib/aura-store"
import {
  Activity,
  CheckSquare,
  FileText,
  TrendingUp,
  Search,
  Clock,
  Network,
  Home,
  LogOut,
  Folder,
  Settings,
} from "lucide-react"
import { authService } from "@/lib/auth"

interface CommandPaletteProps {
  onNavigate?: (mode: string) => void
}

export function CommandPalette({ onNavigate }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const startActivity = useAuraStore((state) => state.startActivity)
  const createTask = useAuraStore((state) => state.createTask)
  const createProject = useAuraStore((state) => state.createProject)

  const commands = [
    {
      id: "nav-activity",
      label: "Go to Activity",
      icon: <Activity className="w-4 h-4" />,
      action: () => onNavigate?.("activity"),
      keywords: ["activity", "tracking", "timer", "log"],
    },
    {
      id: "nav-tasks",
      label: "Go to Tasks",
      icon: <CheckSquare className="w-4 h-4" />,
      action: () => onNavigate?.("tasks"),
      keywords: ["tasks", "todo", "checklist"],
    },
    {
      id: "nav-projects",
      label: "Go to Projects",
      icon: <Folder className="w-4 h-4" />,
      action: () => onNavigate?.("projects"),
      keywords: ["projects", "organize", "workspace"],
    },
    {
      id: "nav-thoughts",
      label: "Go to Thoughts",
      icon: <FileText className="w-4 h-4" />,
      action: () => onNavigate?.("thoughts"),
      keywords: ["thoughts", "journal", "notes", "writing"],
    },
    {
      id: "nav-analytics",
      label: "Go to Analytics",
      icon: <TrendingUp className="w-4 h-4" />,
      action: () => onNavigate?.("analytics"),
      keywords: ["analytics", "stats", "insights", "metrics"],
    },
    {
      id: "nav-search",
      label: "Go to Search",
      icon: <Search className="w-4 h-4" />,
      action: () => onNavigate?.("search"),
      keywords: ["search", "find"],
    },
    {
      id: "nav-timeline",
      label: "Go to Timeline",
      icon: <Clock className="w-4 h-4" />,
      action: () => onNavigate?.("timeline"),
      keywords: ["timeline", "history", "events"],
    },
    {
      id: "nav-graph",
      label: "Go to Graph",
      icon: <Network className="w-4 h-4" />,
      action: () => onNavigate?.("graph"),
      keywords: ["graph", "connections", "links"],
    },
    {
      id: "nav-home",
      label: "Go to Home",
      icon: <Home className="w-4 h-4" />,
      action: () => router.push("/"),
      keywords: ["home", "landing"],
    },
    {
      id: "action-logout",
      label: "Logout",
      icon: <LogOut className="w-4 h-4" />,
      action: async () => {
        await authService.logout()
        router.push("/")
      },
      keywords: ["logout", "signout", "exit"],
    },
    {
      id: "quick-activity",
      label: "Quick: Start Activity",
      icon: <Activity className="w-4 h-4" />,
      action: () => {
        const activity = prompt("Activity name:")
        if (activity?.trim()) {
          startActivity(activity.trim())
          onNavigate?.("activity")
        }
      },
      keywords: ["start", "quick", "activity"],
    },
    {
      id: "quick-task",
      label: "Quick: Add Task",
      icon: <CheckSquare className="w-4 h-4" />,
      action: () => {
        const task = prompt("Task name:")
        if (task?.trim()) {
          createTask(task.trim())
          onNavigate?.("tasks")
        }
      },
      keywords: ["add", "quick", "task", "todo"],
    },
    {
      id: "quick-project",
      label: "Quick: New Project",
      icon: <Folder className="w-4 h-4" />,
      action: () => {
        const project = prompt("Project name:")
        if (project?.trim()) {
          createProject(project.trim(), "#4ade80")
          onNavigate?.("projects")
        }
      },
      keywords: ["new", "quick", "project"],
    },
    {
      id: "nav-settings",
      label: "Go to Settings",
      icon: <Settings className="w-4 h-4" />,
      action: () => onNavigate?.("settings"),
      keywords: ["settings", "preferences", "config", "options"],
    },
  ]

  const filteredCommands = query.trim()
    ? commands.filter((cmd) => {
        const searchTerm = query.toLowerCase()
        return cmd.label.toLowerCase().includes(searchTerm) || cmd.keywords.some((kw) => kw.includes(searchTerm))
      })
    : commands

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setIsOpen((prev) => !prev)
      }
      if (e.key === "Escape") {
        setIsOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleExecute = (command: (typeof commands)[0]) => {
    command.action()
    setIsOpen(false)
    setQuery("")
  }

  return (
    <>
      {/* Trigger hint */}
      <div className="fixed bottom-4 left-4 z-50 hidden md:flex items-center gap-2 px-3 py-2 bg-[#1a1a1a] border border-[#2a2a2a] text-[9px] uppercase tracking-widest text-[#606060]">
        <span>Press</span>
        <kbd className="px-1.5 py-0.5 bg-[#0f0f0f] border border-[#2a2a2a]">⌘K</kbd>
        <span>for commands</span>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-start justify-center p-4 pt-[20vh]"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#0a0a0a] border-2 border-[#2a2a2a] overflow-hidden"
            >
              {/* Search input */}
              <div className="border-b border-[#2a2a2a] p-4">
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a command or search..."
                  className="w-full bg-transparent outline-none text-lg font-mono text-[#e0e0e0] placeholder:text-[#404040]"
                />
              </div>

              {/* Commands list */}
              <div className="max-h-[400px] overflow-auto">
                {filteredCommands.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#404040] font-mono">No commands found</div>
                ) : (
                  <div className="p-2">
                    {filteredCommands.map((cmd) => (
                      <button
                        key={cmd.id}
                        onClick={() => handleExecute(cmd)}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#1a1a1a] transition-colors text-left border-b border-[#1a1a1a] last:border-0"
                      >
                        <div className="text-[#606060]">{cmd.icon}</div>
                        <span className="text-sm font-mono text-[#e0e0e0]">{cmd.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer hint */}
              <div className="border-t border-[#2a2a2a] p-3 flex items-center justify-between text-[9px] uppercase tracking-widest text-[#606060]">
                <span>Navigate with arrow keys, execute with Enter</span>
                <span>ESC to close</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
