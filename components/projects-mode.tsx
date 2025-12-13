"use client"

import { useState, useMemo } from "react"
import { useAuraStore } from "@/lib/aura-store"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Folder, Archive, Clock, CheckCircle2, Circle } from "lucide-react"

const PROJECT_COLORS = [
  "#4ade80", // green
  "#60a5fa", // blue
  "#f59e0b", // amber
  "#ef4444", // red
  "#a78bfa", // purple
  "#ec4899", // pink
  "#14b8a6", // teal
]

export function ProjectsMode() {
  const [showNewProject, setShowNewProject] = useState(false)
  const [newProjectName, setNewProjectName] = useState("")
  const [selectedColor, setSelectedColor] = useState(PROJECT_COLORS[0])
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)

  const derivedState = useAuraStore((state) => state.derivedState)
  const createProject = useAuraStore((state) => state.createProject)
  const archiveProject = useAuraStore((state) => state.archiveProject)

  const projects = useMemo(() => Array.from(derivedState.projects.values()), [derivedState.projects])
  const activeProjects = useMemo(() => projects.filter((p) => p.status === "active"), [projects])
  const tasks = useMemo(() => Array.from(derivedState.tasks.values()), [derivedState.tasks])

  const getProjectTasks = (projectId: string) => {
    return tasks.filter((t) => t.projectId === projectId)
  }

  const getProjectStats = (projectId: string) => {
    const projectTasks = getProjectTasks(projectId)
    const completed = projectTasks.filter((t) => t.state === "completed").length
    const total = projectTasks.length
    const totalTime = projectTasks.reduce((sum, t) => sum + t.totalDuration, 0)
    return { completed, total, totalTime }
  }

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      createProject(newProjectName.trim(), selectedColor)
      setNewProjectName("")
      setShowNewProject(false)
      setSelectedColor(PROJECT_COLORS[0])
    }
  }

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / 3600000)
    if (hours > 0) {
      return `${hours}h`
    }
    const minutes = Math.floor(ms / 60000)
    return `${minutes}m`
  }

  const selectedProject = selectedProjectId ? derivedState.projects.get(selectedProjectId) : null

  return (
    <div className="h-full flex">
      {/* Projects sidebar */}
      <div className="w-80 border-r border-[#1a1a1a] bg-[#0a0a0a] flex flex-col">
        <div className="p-6 border-b border-[#1a1a1a]">
          <button
            onClick={() => setShowNewProject(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] transition-all text-xs uppercase tracking-wide"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 space-y-2">
          {activeProjects.length === 0 ? (
            <div className="text-center py-8 text-[#404040] text-xs font-mono">No projects yet</div>
          ) : (
            activeProjects.map((project) => {
              const stats = getProjectStats(project.id)
              const isSelected = selectedProjectId === project.id

              return (
                <button
                  key={project.id}
                  onClick={() => setSelectedProjectId(project.id)}
                  className={`w-full text-left p-4 border transition-all ${
                    isSelected ? "bg-[#1a1a1a] border-[#2a2a2a]" : "bg-[#0f0f0f] border-[#1a1a1a] hover:bg-[#1a1a1a]"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
                    <span className="text-sm font-mono text-[#e0e0e0]">{project.name}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#606060] font-mono">
                    <span>
                      {stats.completed}/{stats.total} tasks
                    </span>
                    {stats.totalTime > 0 && (
                      <>
                        <span>·</span>
                        <span>{formatDuration(stats.totalTime)}</span>
                      </>
                    )}
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Project detail view */}
      <div className="flex-1 flex flex-col">
        {selectedProject ? (
          <>
            {/* Project header */}
            <div className="border-b border-[#1a1a1a] bg-[#0a0a0a] p-8">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: selectedProject.color }} />
                    <h2 className="text-2xl font-mono text-[#e0e0e0]">{selectedProject.name}</h2>
                  </div>
                  <button
                    onClick={() => {
                      archiveProject(selectedProject.id)
                      setSelectedProjectId(null)
                    }}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-[#808080] hover:text-[#b0b0b0] transition-colors uppercase tracking-wide"
                  >
                    <Archive className="w-4 h-4" />
                    Archive
                  </button>
                </div>
                {selectedProject.description && (
                  <p className="text-sm text-[#808080] font-mono">{selectedProject.description}</p>
                )}
              </div>
            </div>

            {/* Project tasks */}
            <div className="flex-1 overflow-auto">
              <div className="max-w-4xl mx-auto p-8">
                <ProjectTaskList projectId={selectedProject.id} />
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Folder className="w-12 h-12 text-[#303030] mx-auto mb-4" />
              <p className="text-sm text-[#606060] font-mono">Select a project to view details</p>
            </div>
          </div>
        )}
      </div>

      {/* New project modal */}
      <AnimatePresence>
        {showNewProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowNewProject(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0a0a0a] border border-[#2a2a2a] w-full max-w-md p-6"
            >
              <h3 className="text-lg font-mono text-[#e0e0e0] mb-6 uppercase tracking-wide">New Project</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-[#606060] uppercase tracking-wide block mb-2">Project Name</label>
                  <input
                    type="text"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="Product Launch, Research..."
                    className="w-full bg-[#0f0f0f] border border-[#2a2a2a] px-3 py-2 text-sm font-mono text-[#e0e0e0] placeholder:text-[#404040] outline-none focus:border-[#4ade80]"
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && handleCreateProject()}
                  />
                </div>
                <div>
                  <label className="text-xs text-[#606060] uppercase tracking-wide block mb-2">Color</label>
                  <div className="flex gap-2">
                    {PROJECT_COLORS.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-8 h-8 rounded-full transition-all ${
                          selectedColor === color ? "ring-2 ring-offset-2 ring-offset-[#0a0a0a] ring-white/30" : ""
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowNewProject(false)}
                    className="flex-1 px-4 py-2 text-xs font-mono text-[#808080] hover:text-[#b0b0b0] transition-colors uppercase tracking-wide"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateProject}
                    disabled={!newProjectName.trim()}
                    className={`flex-1 px-4 py-2 text-xs font-mono uppercase tracking-wide transition-all ${
                      newProjectName.trim()
                        ? "bg-[#4ade80] hover:bg-[#3bc66a] text-[#0a0a0a]"
                        : "bg-[#1a1a1a] text-[#404040] cursor-not-allowed"
                    }`}
                  >
                    Create Project
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ProjectTaskList({ projectId }: { projectId: string }) {
  const derivedState = useAuraStore((state) => state.derivedState)
  const updateTask = useAuraStore((state) => state.updateTask)
  const startTask = useAuraStore((state) => state.startTask)
  const completeTask = useAuraStore((state) => state.completeTask)

  const tasks = useMemo(() => {
    return Array.from(derivedState.tasks.values()).filter((t) => t.projectId === projectId)
  }, [derivedState.tasks, projectId])

  const activeTasks = useMemo(() => tasks.filter((t) => t.state === "active"), [tasks])
  const idleTasks = useMemo(() => tasks.filter((t) => t.state === "idle"), [tasks])
  const completedTasks = useMemo(() => tasks.filter((t) => t.state === "completed"), [tasks])

  if (tasks.length === 0) {
    return (
      <div className="text-center py-16">
        <Circle className="w-12 h-12 text-[#303030] mx-auto mb-4" />
        <p className="text-sm text-[#606060] font-mono mb-2">No tasks in this project yet</p>
        <p className="text-xs text-[#404040] font-mono">Assign tasks from the Tasks mode</p>
      </div>
    )
  }

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / 3600000)
    const minutes = Math.floor(ms / 60000) % 60
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  return (
    <div className="space-y-8">
      {activeTasks.length > 0 && (
        <div>
          <div className="text-[10px] uppercase tracking-widest text-[#4ade80] mb-4">Active</div>
          <div className="space-y-2">
            {activeTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-4 border border-[#2a2a2a] bg-[#0f0f0f]">
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
                  <span className="text-sm font-mono">{task.title}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-[#606060]">
                  <span>{formatDuration(task.totalDuration + (task.startedAt ? Date.now() - task.startedAt : 0))}</span>
                  <button onClick={() => completeTask(task.id)} className="p-2 hover:bg-[#1a1a1a] transition-colors">
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {idleTasks.length > 0 && (
        <div>
          <div className="text-[10px] uppercase tracking-widest text-[#606060] mb-4">To Do</div>
          <div className="space-y-2">
            {idleTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-4 border border-[#1a1a1a]">
                <div className="flex items-center gap-4">
                  <Circle className="w-4 h-4 text-[#404040]" />
                  <span className="text-sm font-mono text-[#808080]">{task.title}</span>
                </div>
                <button onClick={() => startTask(task.id)} className="p-2 hover:bg-[#0f0f0f] transition-colors">
                  <Clock className="w-4 h-4 text-[#606060]" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {completedTasks.length > 0 && (
        <div>
          <div className="text-[10px] uppercase tracking-widest text-[#606060] mb-4">Completed</div>
          <div className="space-y-2">
            {completedTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-4 border border-[#1a1a1a] opacity-50">
                <div className="flex items-center gap-4">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
                  <span className="text-sm font-mono line-through text-[#606060]">{task.title}</span>
                </div>
                <span className="text-xs text-[#404040]">{formatDuration(task.totalDuration)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
