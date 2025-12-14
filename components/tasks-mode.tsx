"use client"

import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
import { useAuraStore } from "@/lib/aura-store"
import { motion } from "framer-motion"
import { Plus, Circle, CheckCircle2, Pause, Play, Folder } from "lucide-react"
import { WeeklyPlanner } from "@/components/weekly-planner"
import { ProjectView } from "@/components/project-view" // Added import for ProjectView
import { AnimatePresence } from "framer-motion"

export function TasksMode() {
  const [input, setInput] = useState("")
  const [showWeeklyPlanner, setShowWeeklyPlanner] = useState(false)
  const [showProjectView, setShowProjectView] = useState(false) // Added project view state
  const [showProjectAssign, setShowProjectAssign] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const derivedState = useAuraStore((state) => state.derivedState)
  const createTask = useAuraStore((state) => state.createTask)
  const startTask = useAuraStore((state) => state.startTask)
  const pauseTask = useAuraStore((state) => state.pauseTask)
  const completeTask = useAuraStore((state) => state.completeTask)
  const updateTask = useAuraStore((state) => state.updateTask)

  const tasks = useMemo(() => Array.from(derivedState.tasks.values()), [derivedState.tasks])
  const projects = useMemo(
    () => Array.from(derivedState.projects.values()).filter((p) => p.status === "active"),
    [derivedState.projects],
  )
  const activeTasks = useMemo(() => tasks.filter((t) => t.state === "active"), [tasks])
  const idleTasks = useMemo(() => tasks.filter((t) => t.state === "idle"), [tasks])
  const completedTasks = useMemo(() => tasks.filter((t) => t.state === "completed"), [tasks])

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  const handleCreate = () => {
    if (input.trim()) {
      createTask(input.trim())
      setInput("")
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && input.trim()) {
      handleCreate()
    }
  }

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000)
    const hours = Math.floor(minutes / 60)
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`
    }
    return `${minutes}m`
  }

  const handleAssignProject = (taskId: string, projectId: string) => {
    console.log("[AURA] Assigning task", taskId, "to project", projectId)
    updateTask(taskId, { projectId })
    setShowProjectAssign(null)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Quick add */}
      <div className="border-b border-[#1a1a1a] bg-[#0a0a0a]">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-4 md:py-6">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-4">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="add task..."
              className="flex-1 bg-transparent border-b border-[#2a2a2a] focus:border-[#4ade80] outline-none text-sm font-mono py-2 transition-colors placeholder:text-[#303030]"
              autoComplete="off"
            />
            <div className="flex gap-2">
              <button
                onClick={handleCreate}
                disabled={!input.trim()}
                className={`flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 border transition-all text-xs uppercase tracking-wide touch-manipulation ${
                  input.trim()
                    ? "bg-[#1a1a1a] active:bg-[#252525] border-[#2a2a2a] text-[#e0e0e0]"
                    : "bg-transparent border-[#1a1a1a] text-[#404040]"
                }`}
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
              <button
                onClick={() => setShowProjectView(true)}
                className="hidden md:inline-flex px-4 py-2 border border-[#2a2a2a] bg-[#1a1a1a] active:bg-[#252525] transition-all text-xs uppercase tracking-wide"
              >
                Projects
              </button>
              <button
                onClick={() => setShowWeeklyPlanner(true)}
                className="hidden md:inline-flex px-4 py-2 border border-[#2a2a2a] bg-[#1a1a1a] active:bg-[#252525] transition-all text-xs uppercase tracking-wide"
              >
                Week
              </button>
            </div>
          </div>
          <div className="flex md:hidden gap-2 mt-3">
            <button
              onClick={() => setShowProjectView(true)}
              className="flex-1 px-3 py-2 border border-[#2a2a2a] bg-[#1a1a1a] active:bg-[#252525] transition-all text-xs uppercase tracking-wide touch-manipulation"
            >
              Projects
            </button>
            <button
              onClick={() => setShowWeeklyPlanner(true)}
              className="flex-1 px-3 py-2 border border-[#2a2a2a] bg-[#1a1a1a] active:bg-[#252525] transition-all text-xs uppercase tracking-wide touch-manipulation"
            >
              Week
            </button>
          </div>
        </div>
      </div>

      {/* Task lists */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6 md:space-y-8">
          {/* Active */}
          {activeTasks.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-widest text-[#4ade80] mb-4">Active</div>
              <div className="space-y-2">
                {activeTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col md:flex-row md:items-center md:justify-between p-3 md:p-4 border border-[#2a2a2a] bg-[#0f0f0f] active:bg-[#1a1a1a] transition-all gap-3 md:gap-0"
                  >
                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                      <div className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse flex-shrink-0" />
                      {task.projectId && (
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: derivedState.projects.get(task.projectId)?.color }}
                        />
                      )}
                      <span className="text-sm font-mono truncate">{task.title}</span>
                    </div>
                    <div className="flex items-center justify-between md:justify-end gap-3 md:gap-4 ml-5 md:ml-0">
                      <span className="text-xs text-[#606060] font-mono tabular-nums">
                        {formatDuration(task.totalDuration + (task.startedAt ? Date.now() - task.startedAt : 0))}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setShowProjectAssign(task.id)}
                          className="p-2 active:bg-[#252525] transition-colors touch-manipulation"
                          title="Assign to project"
                        >
                          <Folder className="w-4 h-4 text-[#808080]" />
                        </button>
                        <button
                          onClick={() => pauseTask(task.id)}
                          className="p-2 active:bg-[#252525] transition-colors touch-manipulation"
                          title="Pause"
                        >
                          <Pause className="w-4 h-4 text-[#808080]" />
                        </button>
                        <button
                          onClick={() => completeTask(task.id)}
                          className="p-2 active:bg-[#252525] transition-colors touch-manipulation"
                          title="Complete"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#808080]" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Idle */}
          {idleTasks.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-widest text-[#606060] mb-4">Waiting</div>
              <div className="space-y-2">
                {idleTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col md:flex-row md:items-center md:justify-between p-3 md:p-4 border border-[#1a1a1a] hover:bg-[#0f0f0f] transition-all gap-3 md:gap-0"
                  >
                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                      <Circle className="w-4 h-4 text-[#404040] flex-shrink-0" />
                      {task.projectId && (
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: derivedState.projects.get(task.projectId)?.color }}
                        />
                      )}
                      <span className="text-sm font-mono text-[#808080] truncate">{task.title}</span>
                    </div>
                    <div className="flex items-center justify-between md:justify-end gap-3 md:gap-4 ml-5 md:ml-0">
                      <button
                        onClick={() => setShowProjectAssign(task.id)}
                        className="p-2 active:bg-[#252525] transition-colors touch-manipulation"
                        title="Assign to project"
                      >
                        <Folder className="w-4 h-4 text-[#606060]" />
                      </button>
                      <button
                        onClick={() => startTask(task.id)}
                        className="p-2 active:bg-[#252525] transition-colors touch-manipulation"
                        title="Start"
                      >
                        <Play className="w-4 h-4 text-[#606060]" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Completed */}
          {completedTasks.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-widest text-[#606060] mb-4">Completed</div>
              <div className="space-y-2">
                {completedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col md:flex-row md:items-center md:justify-between p-3 md:p-4 border border-[#1a1a1a] opacity-50"
                  >
                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-[#4ade80] flex-shrink-0" />
                      <span className="text-sm font-mono line-through text-[#606060] truncate">{task.title}</span>
                    </div>
                    <span className="text-xs text-[#404040] font-mono">{formatDuration(task.totalDuration)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tasks.length === 0 && (
            <div className="text-center py-16 text-[#404040] text-sm font-mono">No tasks yet. Add one above.</div>
          )}
        </div>
      </div>

      {showWeeklyPlanner && <WeeklyPlanner onClose={() => setShowWeeklyPlanner(false)} />}
      {showProjectView && <ProjectView onClose={() => setShowProjectView(false)} />}

      <AnimatePresence>
        {showProjectAssign && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowProjectAssign(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0a0a0a] border border-[#2a2a2a] w-full max-w-sm p-6"
            >
              <h3 className="text-sm font-mono text-[#e0e0e0] mb-4 uppercase tracking-wide">Assign to Project</h3>
              <div className="space-y-2">
                {projects.length === 0 ? (
                  <div className="text-xs text-[#606060] text-center py-4">No projects available</div>
                ) : (
                  projects.map((project) => (
                    <button
                      key={project.id}
                      onClick={() => handleAssignProject(showProjectAssign, project.id)}
                      className="w-full flex items-center gap-3 p-3 border border-[#1a1a1a] hover:bg-[#1a1a1a] transition-all text-left"
                    >
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
                      <span className="text-sm font-mono text-[#e0e0e0]">{project.name}</span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
