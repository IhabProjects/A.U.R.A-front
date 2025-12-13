"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Folder, Circle, CheckCircle2, Plus } from "lucide-react"
import { useAuraStore } from "@/lib/aura-store"

export function ProjectView({ onClose }: { onClose: () => void }) {
  const [isOpen, setIsOpen] = useState(true)
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({})
  const derivedState = useAuraStore((state) => state.derivedState)
  const createTask = useAuraStore((state) => state.createTask)
  const updateTask = useAuraStore((state) => state.updateTask)

  const projects = Array.from(derivedState.projects.values()).filter((p) => p.status === "active")
  const tasks = Array.from(derivedState.tasks.values())

  const getProjectTasks = (projectId: string) => {
    return tasks.filter((t) => t.projectId === projectId)
  }

  const unassignedTasks = tasks.filter((t) => !t.projectId)

  const handleAddTask = (projectId: string) => {
    const taskTitle = newTaskInputs[projectId]?.trim()
    if (!taskTitle) return

    createTask(taskTitle)

    // Get the newly created task ID (last task in the list)
    setTimeout(() => {
      const allTasks = Array.from(useAuraStore.getState().derivedState.tasks.values())
      const newTask = allTasks[allTasks.length - 1]
      if (newTask) {
        updateTask(newTask.id, { projectId })
      }
    }, 50)

    setNewTaskInputs({ ...newTaskInputs, [projectId]: "" })
  }

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000)
    const hours = Math.floor(minutes / 60)
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`
    }
    return `${minutes}m`
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0a0a0a] border border-[#2a2a2a] w-full max-w-5xl max-h-[85vh] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a1a1a]">
              <div className="flex items-center gap-3">
                <Folder className="w-5 h-5 text-[#4ade80]" />
                <h2 className="text-lg font-bold text-[#e0e0e0] font-mono">Project Overview</h2>
              </div>
              <button onClick={onClose} className="text-[#606060] hover:text-[#e0e0e0] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Project Grid */}
            <div className="flex-1 overflow-auto p-6">
              <div className="space-y-6">
                {projects.length === 0 ? (
                  <div className="text-center py-16 text-[#404040] text-sm font-mono">
                    No projects yet. Create one in Projects mode.
                  </div>
                ) : (
                  <>
                    {projects.map((project) => {
                      const projectTasks = getProjectTasks(project.id)
                      const completedCount = projectTasks.filter((t) => t.state === "completed").length
                      const totalTime = projectTasks.reduce((sum, t) => sum + t.totalDuration, 0)

                      return (
                        <div key={project.id} className="bg-[#0f0f0f] border border-[#1a1a1a]">
                          {/* Project Header */}
                          <div className="px-6 py-4 border-b border-[#1a1a1a] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: project.color }} />
                              <h3 className="text-base font-bold text-[#e0e0e0] font-mono">{project.name}</h3>
                            </div>
                            <div className="flex items-center gap-6 text-xs text-[#606060] font-mono">
                              <span>
                                {completedCount}/{projectTasks.length} tasks
                              </span>
                              <span>{formatDuration(totalTime)} logged</span>
                              {project.deadline && <span>Due: {new Date(project.deadline).toLocaleDateString()}</span>}
                            </div>
                          </div>

                          {/* Tasks */}
                          <div className="p-4 space-y-2">
                            <div className="flex gap-2 mb-4">
                              <input
                                type="text"
                                value={newTaskInputs[project.id] || ""}
                                onChange={(e) => setNewTaskInputs({ ...newTaskInputs, [project.id]: e.target.value })}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    handleAddTask(project.id)
                                  }
                                }}
                                placeholder="Add task to this project..."
                                className="flex-1 bg-[#0a0a0a] border border-[#1a1a1a] px-4 py-2 text-sm text-[#e0e0e0] placeholder-[#404040] font-mono focus:outline-none focus:border-[#4ade80]"
                              />
                              <button
                                onClick={() => handleAddTask(project.id)}
                                className="px-4 py-2 bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] text-[#4ade80] transition-all"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>

                            {projectTasks.length === 0 ? (
                              <div className="text-center py-8 text-[#404040] text-xs font-mono">
                                No tasks yet. Add one above.
                              </div>
                            ) : (
                              projectTasks.map((task) => (
                                <div
                                  key={task.id}
                                  className="flex items-center justify-between p-3 bg-[#0a0a0a] border border-[#1a1a1a]"
                                >
                                  <div className="flex items-center gap-3">
                                    {task.state === "completed" ? (
                                      <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-[#404040]" />
                                    )}
                                    <span
                                      className={`text-sm font-mono ${
                                        task.state === "completed" ? "line-through text-[#606060]" : "text-[#e0e0e0]"
                                      }`}
                                    >
                                      {task.title}
                                    </span>
                                  </div>
                                  <span className="text-xs text-[#606060] font-mono">
                                    {formatDuration(task.totalDuration)}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )
                    })}

                    {/* Unassigned Tasks */}
                    {unassignedTasks.length > 0 && (
                      <div className="bg-[#0f0f0f] border border-[#1a1a1a]">
                        <div className="px-6 py-4 border-b border-[#1a1a1a]">
                          <h3 className="text-base font-bold text-[#606060] font-mono">Unassigned Tasks</h3>
                        </div>
                        <div className="p-4 space-y-2">
                          {unassignedTasks.map((task) => (
                            <div
                              key={task.id}
                              className="flex items-center justify-between p-3 bg-[#0a0a0a] border border-[#1a1a1a]"
                            >
                              <div className="flex items-center gap-3">
                                {task.state === "completed" ? (
                                  <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
                                ) : (
                                  <Circle className="w-4 h-4 text-[#404040]" />
                                )}
                                <span
                                  className={`text-sm font-mono ${
                                    task.state === "completed" ? "line-through text-[#606060]" : "text-[#808080]"
                                  }`}
                                >
                                  {task.title}
                                </span>
                              </div>
                              <span className="text-xs text-[#606060] font-mono">
                                {formatDuration(task.totalDuration)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-[#1a1a1a]">
              <p className="text-xs text-[#606060] font-mono">
                {projects.length} projects • {tasks.length} total tasks
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] text-[#e0e0e0] text-xs font-mono transition-all"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
