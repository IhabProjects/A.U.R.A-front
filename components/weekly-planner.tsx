"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Calendar, Plus, Trash2 } from "lucide-react"
import { useAuraStore } from "@/lib/aura-store"

interface DayPlan {
  day: string
  tasks: string[]
}

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

export function WeeklyPlanner({ onClose }: { onClose: () => void }) {
  const [isOpen, setIsOpen] = useState(true)
  const createTask = useAuraStore((state) => state.createTask)
  const derivedState = useAuraStore((state) => state.derivedState)

  const [weekPlan, setWeekPlan] = useState<DayPlan[]>(DAYS_OF_WEEK.map((day) => ({ day, tasks: [] })))
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({})

  const handleAddTask = (dayIndex: number) => {
    const taskTitle = newTaskInputs[DAYS_OF_WEEK[dayIndex]]?.trim()
    if (!taskTitle) return

    setWeekPlan((prev) =>
      prev.map((dayPlan, i) => (i === dayIndex ? { ...dayPlan, tasks: [...dayPlan.tasks, taskTitle] } : dayPlan)),
    )

    setNewTaskInputs((prev) => ({ ...prev, [DAYS_OF_WEEK[dayIndex]]: "" }))
  }

  const handleRemoveTask = (dayIndex: number, taskIndex: number) => {
    setWeekPlan((prev) =>
      prev.map((dayPlan, i) =>
        i === dayIndex ? { ...dayPlan, tasks: dayPlan.tasks.filter((_, ti) => ti !== taskIndex) } : dayPlan,
      ),
    )
  }

  const handleSavePlan = () => {
    weekPlan.forEach((dayPlan) => {
      dayPlan.tasks.forEach((taskTitle) => {
        createTask(`[${dayPlan.day}] ${taskTitle}`)
      })
    })
    onClose()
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
                <Calendar className="w-5 h-5 text-[#4ade80]" />
                <h2 className="text-lg font-bold text-[#e0e0e0] font-mono">Weekly Task Planner</h2>
              </div>
              <button onClick={onClose} className="text-[#606060] hover:text-[#e0e0e0] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Week Grid */}
            <div className="flex-1 overflow-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {weekPlan.map((dayPlan, dayIndex) => (
                  <div key={dayPlan.day} className="bg-[#0f0f0f] border border-[#1a1a1a] flex flex-col">
                    {/* Day Header */}
                    <div className="px-4 py-3 border-b border-[#1a1a1a]">
                      <h3 className="text-sm font-bold text-[#c0c0c0] font-mono">{dayPlan.day}</h3>
                      <p className="text-[10px] text-[#505050] font-mono mt-1">
                        {dayPlan.tasks.length} task{dayPlan.tasks.length !== 1 ? "s" : ""}
                      </p>
                    </div>

                    {/* Tasks List */}
                    <div className="flex-1 p-3 space-y-2 min-h-[120px]">
                      {dayPlan.tasks.map((task, taskIndex) => (
                        <div
                          key={taskIndex}
                          className="group flex items-start justify-between gap-2 bg-[#0a0a0a] border border-[#1a1a1a] p-2 hover:border-[#2a2a2a] transition-colors"
                        >
                          <p className="text-xs text-[#b0b0b0] font-mono flex-1">{task}</p>
                          <button
                            onClick={() => handleRemoveTask(dayIndex, taskIndex)}
                            className="opacity-0 group-hover:opacity-100 text-[#606060] hover:text-[#ff6b6b] transition-all"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Task Input */}
                    <div className="p-3 border-t border-[#1a1a1a]">
                      <div className="flex gap-2">
                        <input
                          value={newTaskInputs[dayPlan.day] || ""}
                          onChange={(e) => setNewTaskInputs((prev) => ({ ...prev, [dayPlan.day]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleAddTask(dayIndex)
                            }
                          }}
                          placeholder="Add task..."
                          className="flex-1 bg-[#0a0a0a] border border-[#1a1a1a] px-2 py-1.5 text-xs font-mono text-[#e0e0e0] placeholder:text-[#404040] outline-none focus:border-[#2a2a2a]"
                        />
                        <button
                          onClick={() => handleAddTask(dayIndex)}
                          className="px-2 py-1.5 bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] text-[#808080] hover:text-[#4ade80] transition-all"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-[#1a1a1a]">
              <p className="text-xs text-[#606060] font-mono">
                Total: {weekPlan.reduce((sum, day) => sum + day.tasks.length, 0)} tasks planned
              </p>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-mono text-[#808080] hover:text-[#b0b0b0] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSavePlan}
                  className="px-6 py-2 bg-[#4ade80] hover:bg-[#3bc66a] text-[#0a0a0a] text-xs font-mono transition-all"
                >
                  Save Week Plan
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
