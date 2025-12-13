"use client"

import { useState } from "react"
import { useAuraStore } from "@/lib/aura-store"
import { Calendar } from "lucide-react"
import { WeeklyPlanner } from "./weekly-planner"

export function TaskList() {
  const derivedState = useAuraStore((state) => state.derivedState)
  const createTask = useAuraStore((state) => state.createTask)
  const startTask = useAuraStore((state) => state.startTask)
  const pauseTask = useAuraStore((state) => state.pauseTask)
  const completeTask = useAuraStore((state) => state.completeTask)

  const [input, setInput] = useState("")
  const [showWeeklyPlanner, setShowWeeklyPlanner] = useState(false)

  const tasks = Array.from(derivedState.tasks.values()).sort((a, b) => {
    if (a.state === "active" && b.state !== "active") return -1
    if (a.state !== "active" && b.state === "active") return 1
    return b.createdAt - a.createdAt
  })

  const handleCreate = () => {
    if (input.trim()) {
      createTask(input.trim())
      setInput("")
    }
  }

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000)
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    return `${hours}h ${minutes % 60}m`
  }

  return (
    <>
      <div className="flex flex-col h-full bg-[#0a0a0a] border-l border-[#1a1a1a]">
        <div className="px-5 py-4 border-b border-[#1a1a1a]">
          <button
            onClick={() => setShowWeeklyPlanner(true)}
            className="w-full mb-3 flex items-center justify-center gap-2 px-3 py-2 bg-[#0f0f0f] hover:bg-[#1a1a1a] border border-[#2a2a2a] text-xs font-mono text-[#808080] hover:text-[#4ade80] transition-all"
          >
            <Calendar className="w-3 h-3" />
            <span>Plan Week</span>
          </button>

          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="task"
              className="flex-1 bg-[#0f0f0f] border border-[#2a2a2a] px-3 py-2 text-xs font-mono text-[#e0e0e0] placeholder:text-[#404040] outline-none focus:border-[#3a3a3a]"
            />
            <button
              onClick={handleCreate}
              className="px-4 py-2 bg-[#0f0f0f] hover:bg-[#1a1a1a] border border-[#2a2a2a] text-xs font-mono text-[#b0b0b0] transition-all"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {tasks.length === 0 ? (
            <div className="px-5 py-8 text-xs text-[#404040] font-mono">no tasks</div>
          ) : (
            <div className="py-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`px-5 py-3 border-l-2 transition-all ${
                    task.state === "active"
                      ? "bg-[#0f0f0f] border-[#4ade80]"
                      : task.state === "completed"
                        ? "border-transparent opacity-40"
                        : "border-transparent hover:bg-[#0f0f0f]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-[#c0c0c0] font-mono mb-1">{task.title}</div>
                      <div className="flex items-center gap-3 text-[10px] text-[#505050] font-mono">
                        <span className={task.state === "active" ? "text-[#4ade80]" : ""}>{task.state}</span>
                        {task.totalDuration > 0 && <span>{formatDuration(task.totalDuration)}</span>}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {task.state === "idle" && (
                        <button
                          onClick={() => startTask(task.id)}
                          className="px-2 py-1 text-[10px] font-mono text-[#808080] hover:text-[#4ade80] transition-all"
                        >
                          start
                        </button>
                      )}
                      {task.state === "active" && (
                        <>
                          <button
                            onClick={() => pauseTask(task.id)}
                            className="px-2 py-1 text-[10px] font-mono text-[#808080] hover:text-[#ffa500] transition-all"
                          >
                            pause
                          </button>
                          <button
                            onClick={() => completeTask(task.id)}
                            className="px-2 py-1 text-[10px] font-mono text-[#808080] hover:text-[#4ade80] transition-all"
                          >
                            done
                          </button>
                        </>
                      )}
                      {task.state === "paused" && (
                        <button
                          onClick={() => startTask(task.id)}
                          className="px-2 py-1 text-[10px] font-mono text-[#808080] hover:text-[#4ade80] transition-all"
                        >
                          resume
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <WeeklyPlanner isOpen={showWeeklyPlanner} onClose={() => setShowWeeklyPlanner(false)} />
    </>
  )
}
