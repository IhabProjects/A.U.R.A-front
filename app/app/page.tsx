"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ThoughtsMode } from "@/components/thoughts-mode"
import { ActivityMode } from "@/components/activity-mode"
import { TasksMode } from "@/components/tasks-mode"
import { ProjectsMode } from "@/components/projects-mode"
import { TimelineView } from "@/components/timeline-view"
import { GraphView } from "@/components/graph-view"
import { CommandHelpPanel } from "@/components/command-help-panel"
import { OnboardingTour } from "@/components/onboarding-tour"
import { useAuraStore } from "@/lib/aura-store"
import { authService } from "@/lib/auth"
import { motion, AnimatePresence } from "framer-motion"
import {
  LogOut,
  Activity,
  CheckSquare,
  FileText,
  TrendingUp,
  Search,
  Clock,
  Network,
  Folder,
  Settings,
} from "lucide-react"
import { AnalyticsMode } from "@/components/analytics-mode"
import { SearchMode } from "@/components/search-mode"
import { CommandPalette } from "@/components/command-palette"
import { SettingsMode } from "@/components/settings-mode"
import { AICoach } from "@/components/ai-coach"
import { FocusSession } from "@/components/focus-session"
import { ToastContainer } from "@/components/toast-container"

type Mode = "thoughts" | "activity" | "tasks" | "projects" | "timeline" | "graph" | "analytics" | "search" | "settings"

export default function AppPage() {
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)
  const [mode, setMode] = useState<Mode>("activity")

  const loadEntries = useAuraStore((state) => state.loadEntries)
  const entries = useAuraStore((state) => state.entries)
  const currentEntry = useAuraStore((state) => state.currentEntry)
  const setCurrentEntry = useAuraStore((state) => state.setCurrentEntry)
  const derivedState = useAuraStore((state) => state.derivedState)

  useEffect(() => {
    const session = authService.getSession()
    if (!session?.user) {
      router.replace("/login")
    } else {
      loadEntries()
      setIsChecking(false)
    }
  }, [router, loadEntries])

  const handleLogout = async () => {
    await authService.logout()
    router.push("/")
  }

  if (isChecking) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-[#4ade80] font-mono">Loading AURA...</div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-[#e0e0e0] font-mono">
      {/* Top Navigation Bar */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-[#0a0a0a] border-b border-[#1a1a1a]">
        <div className="flex items-center justify-between">
          {/* Mobile: Show current mode + hamburger */}
          <div className="flex items-center gap-2 px-4 py-3 md:hidden">
            <span className="text-xs uppercase tracking-wide text-[#4ade80]">{mode}</span>
            {derivedState.currentActivity && <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />}
          </div>

          {/* Desktop: Full navigation */}
          <div className="hidden md:flex items-center gap-0 overflow-x-auto min-w-max">
            <button
              onClick={() => setMode("activity")}
              className={`px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest transition-all border-r border-[#1a1a1a] ${
                mode === "activity"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#606060] hover:bg-[#0f0f0f] hover:text-[#909090]"
              }`}
            >
              <span className="hidden md:inline">Activity</span>
              <Activity className="w-4 h-4 md:hidden" />
              {derivedState.currentActivity && (
                <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
              )}
            </button>
            <button
              onClick={() => setMode("tasks")}
              className={`px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest transition-all border-r border-[#1a1a1a] ${
                mode === "tasks"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#606060] hover:bg-[#0f0f0f] hover:text-[#909090]"
              }`}
            >
              <span className="hidden md:inline">Tasks</span>
              <CheckSquare className="w-4 h-4 md:hidden" />
              {derivedState.tasks.size > 0 && (
                <span className="ml-2 text-[9px] text-[#808080]">{derivedState.tasks.size}</span>
              )}
            </button>
            <button
              onClick={() => setMode("projects")}
              className={`px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest transition-all border-r border-[#1a1a1a] ${
                mode === "projects"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#606060] hover:bg-[#0f0f0f] hover:text-[#909090]"
              }`}
            >
              <span className="hidden md:inline">Projects</span>
              <Folder className="w-4 h-4 md:hidden" />
              {derivedState.projects.size > 0 && (
                <span className="ml-2 text-[9px] text-[#808080]">{derivedState.projects.size}</span>
              )}
            </button>
            <button
              onClick={() => setMode("thoughts")}
              className={`px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest transition-all border-r border-[#1a1a1a] ${
                mode === "thoughts"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#606060] hover:bg-[#0f0f0f] hover:text-[#909090]"
              }`}
            >
              <span className="hidden md:inline">Thoughts</span>
              <FileText className="w-4 h-4 md:hidden" />
              {entries.length > 0 && <span className="ml-2 text-[9px] text-[#808080]">{entries.length}</span>}
            </button>
            <button
              onClick={() => setMode("analytics")}
              className={`px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest transition-all border-r border-[#1a1a1a] ${
                mode === "analytics"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#606060] hover:bg-[#0f0f0f] hover:text-[#909090]"
              }`}
            >
              <span className="hidden md:inline">Analytics</span>
              <TrendingUp className="w-4 h-4 md:hidden" />
            </button>
            <button
              onClick={() => setMode("search")}
              className={`px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest transition-all border-r border-[#1a1a1a] ${
                mode === "search"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#606060] hover:bg-[#0f0f0f] hover:text-[#909090]"
              }`}
            >
              <span className="hidden md:inline">Search</span>
              <Search className="w-4 h-4 md:hidden" />
            </button>
            <button
              onClick={() => setMode("timeline")}
              className={`px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest transition-all border-r border-[#1a1a1a] ${
                mode === "timeline"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#606060] hover:bg-[#0f0f0f] hover:text-[#909090]"
              }`}
            >
              <span className="hidden md:inline">Timeline</span>
              <Clock className="w-4 h-4 md:hidden" />
            </button>
            <button
              onClick={() => setMode("graph")}
              className={`px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest transition-all border-r border-[#1a1a1a] ${
                mode === "graph"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#606060] hover:bg-[#0f0f0f] hover:text-[#909090]"
              }`}
            >
              <span className="hidden md:inline">Graph</span>
              <Network className="w-4 h-4 md:hidden" />
            </button>
            <button
              onClick={() => setMode("settings")}
              className={`px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest transition-all border-r border-[#1a1a1a] ${
                mode === "settings"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#606060] hover:bg-[#0f0f0f] hover:text-[#909090]"
              }`}
            >
              <span className="hidden md:inline">Settings</span>
              <Settings className="w-4 h-4 md:hidden" />
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 md:px-6 py-3 text-[10px] md:text-xs uppercase tracking-widest text-[#606060] hover:text-[#ef4444] hover:bg-[#0f0f0f] transition-all flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>

        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0a0a0a] border-t border-[#1a1a1a] pb-safe">
          <div className="flex items-center justify-around">
            <button
              onClick={() => setMode("activity")}
              className={`flex-1 flex flex-col items-center gap-1 py-3 ${
                mode === "activity" ? "text-[#4ade80]" : "text-[#606060]"
              }`}
            >
              <Activity className="w-5 h-5" />
              <span className="text-[9px] uppercase tracking-wide">Activity</span>
            </button>
            <button
              onClick={() => setMode("tasks")}
              className={`flex-1 flex flex-col items-center gap-1 py-3 ${
                mode === "tasks" ? "text-[#4ade80]" : "text-[#606060]"
              }`}
            >
              <CheckSquare className="w-5 h-5" />
              <span className="text-[9px] uppercase tracking-wide">Tasks</span>
            </button>
            <button
              onClick={() => setMode("projects")}
              className={`flex-1 flex flex-col items-center gap-1 py-3 ${
                mode === "projects" ? "text-[#4ade80]" : "text-[#606060]"
              }`}
            >
              <Folder className="w-5 h-5" />
              <span className="text-[9px] uppercase tracking-wide">Projects</span>
            </button>
            <button
              onClick={() => setMode("thoughts")}
              className={`flex-1 flex flex-col items-center gap-1 py-3 ${
                mode === "thoughts" ? "text-[#4ade80]" : "text-[#606060]"
              }`}
            >
              <FileText className="w-5 h-5" />
              <span className="text-[9px] uppercase tracking-wide">Thoughts</span>
            </button>
            <button
              onClick={() => setMode("settings")}
              className={`flex-1 flex flex-col items-center gap-1 py-3 ${
                mode === "settings" ? "text-[#4ade80]" : "text-[#606060]"
              }`}
            >
              <Settings className="w-5 h-5" />
              <span className="text-[9px] uppercase tracking-wide">More</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden pt-12 pb-20 md:pb-0">
        <AnimatePresence mode="wait">
          {mode === "activity" && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <ActivityMode />
            </motion.div>
          )}
          {mode === "tasks" && (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <TasksMode />
            </motion.div>
          )}
          {mode === "projects" && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <ProjectsMode />
            </motion.div>
          )}
          {mode === "thoughts" && (
            <motion.div
              key="thoughts"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <ThoughtsMode />
            </motion.div>
          )}
          {mode === "analytics" && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <AnalyticsMode />
            </motion.div>
          )}
          {mode === "search" && (
            <motion.div
              key="search"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <SearchMode />
            </motion.div>
          )}
          {mode === "timeline" && (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <TimelineView />
            </motion.div>
          )}
          {mode === "graph" && (
            <motion.div
              key="graph"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <GraphView entries={entries} onSelectEntry={setCurrentEntry} selectedEntryId={currentEntry?.id} />
            </motion.div>
          )}
          {mode === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <SettingsMode />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Command Palette */}
      <CommandPalette onNavigate={(newMode) => setMode(newMode as Mode)} />
      <div className="hidden md:block">
        <CommandHelpPanel />
      </div>
      <OnboardingTour />
      <AICoach />
      <FocusSession />
      <ToastContainer />
    </div>
  )
}
