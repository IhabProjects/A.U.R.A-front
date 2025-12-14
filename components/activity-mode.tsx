"use client"

import type React from "react"

import { useState, useRef, useEffect, useMemo } from "react"
import { useAuraStore } from "@/lib/aura-store"
import { motion, AnimatePresence } from "framer-motion"
import { Play, Square, Clock, Calendar, Link2 } from "lucide-react"

export function ActivityMode() {
  const [input, setInput] = useState("")
  const [matchedTasks, setMatchedTasks] = useState<string[]>([])
  const [showRetroLog, setShowRetroLog] = useState(false)
  const [retroActivity, setRetroActivity] = useState("")
  const [retroDate, setRetroDate] = useState("")
  const [retroStartTime, setRetroStartTime] = useState("")
  const [retroEndTime, setRetroEndTime] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const derivedState = useAuraStore((state) => state.derivedState)
  const startActivity = useAuraStore((state) => state.startActivity)
  const stopActivity = useAuraStore((state) => state.stopActivity)
  const appendEvent = useAuraStore((state) => state.appendEvent)

  const currentActivity = useMemo(() => derivedState.currentActivity, [derivedState.currentActivity])
  const recentActivities = useMemo(() => derivedState.activities.slice(-10).reverse(), [derivedState.activities])
  const allTasks = useMemo(() => Array.from(derivedState.tasks.values()), [derivedState.tasks])
  const allProjects = useMemo(() => Array.from(derivedState.projects.values()), [derivedState.projects])

  const currentTask = currentActivity?.taskId ? derivedState.tasks.get(currentActivity.taskId) : null
  const currentProject = currentTask?.projectId ? derivedState.projects.get(currentTask.projectId) : null

  useEffect(() => {
    if (input.trim().length > 2) {
      const timeoutId = setTimeout(() => {
        const matches = allTasks
          .filter((task) => task.title.toLowerCase().includes(input.toLowerCase()) && task.state !== "completed")
          .map((task) => task.id)
          .slice(0, 3)
        setMatchedTasks(matches)
      }, 150)
      return () => clearTimeout(timeoutId)
    } else {
      setMatchedTasks([])
    }
  }, [input, allTasks])

  useEffect(() => {
    if (inputRef.current && !currentActivity) {
      inputRef.current.focus()
    }
  }, [])

  const handleStart = () => {
    if (input.trim()) {
      const taskId = matchedTasks[0] // Link to first matched task
      startActivity(input.trim(), taskId)
      setInput("")
      setMatchedTasks([])
    }
  }

  const handleStop = () => {
    stopActivity()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && input.trim()) {
      handleStart()
    }
  }

  const handleRetroLog = () => {
    if (!retroActivity.trim() || !retroDate || !retroStartTime || !retroEndTime) return

    const startDateTime = new Date(`${retroDate}T${retroStartTime}`)
    const endDateTime = new Date(`${retroDate}T${retroEndTime}`)

    if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime()) || endDateTime <= startDateTime) {
      return
    }

    const activityId = `activity-${startDateTime.getTime()}`

    appendEvent({
      id: `event-${Date.now()}-start`,
      type: "ACTIVITY_STARTED",
      timestamp: startDateTime.getTime(),
      activityId,
      name: retroActivity.trim(),
    })

    appendEvent({
      id: `event-${Date.now()}-end`,
      type: "ACTIVITY_ENDED",
      timestamp: endDateTime.getTime(),
      activityId,
    })

    setShowRetroLog(false)
    setRetroActivity("")
    setRetroDate("")
    setRetroStartTime("")
    setRetroEndTime("")
  }

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`
    }
    return `${seconds}s`
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 md:px-8">
        <div className="max-w-2xl w-full">
          <AnimatePresence mode="wait">
            {currentActivity ? (
              <motion.div
                key="active"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="text-center"
              >
                <div className="mb-3 md:mb-6 text-[9px] md:text-[10px] uppercase tracking-widest text-[#606060]">
                  currently doing
                </div>
                <h2 className="text-lg md:text-3xl font-mono mb-4 md:mb-8 text-[#e0e0e0] break-words px-2">
                  {currentActivity.name}
                </h2>
                {currentTask && (
                  <div className="flex flex-col items-center gap-2 mb-4 md:mb-6 px-2">
                    <div className="flex items-center gap-2 text-xs text-[#4ade80]">
                      <Link2 className="w-3 h-3" />
                      <span className="truncate max-w-[200px] md:max-w-none">{currentTask.title}</span>
                    </div>
                    {currentProject && (
                      <div className="flex items-center gap-2 text-xs text-[#808080]">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: currentProject.color }} />
                        <span className="truncate max-w-[200px] md:max-w-none">{currentProject.name}</span>
                      </div>
                    )}
                  </div>
                )}
                <div className="text-3xl md:text-6xl font-mono text-[#4ade80] mb-6 md:mb-12 tabular-nums">
                  {formatDuration(currentActivity.duration)}
                </div>
                <button
                  onClick={handleStop}
                  className="inline-flex items-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 bg-[#1a1a1a] active:bg-[#252525] border border-[#2a2a2a] transition-all text-xs md:text-sm uppercase tracking-wide touch-manipulation"
                >
                  <Square className="w-4 h-4" />
                  Stop Activity
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="text-center"
              >
                <div className="mb-4 md:mb-6 text-[10px] uppercase tracking-widest text-[#606060]">
                  what are you doing?
                </div>
                <div className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="deep work, email..."
                    className="w-full bg-transparent border-b-2 border-[#2a2a2a] focus:border-[#4ade80] outline-none text-lg md:text-2xl text-center font-mono py-3 md:py-4 mb-2 transition-colors placeholder:text-[#303030]"
                    autoComplete="off"
                  />
                  {matchedTasks.length > 0 && (
                    <div className="mb-4 text-xs text-[#4ade80] flex items-center justify-center gap-2">
                      <Link2 className="w-3 h-3" />
                      <span>Will link to: {allTasks.find((t) => t.id === matchedTasks[0])?.title}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col md:flex-row items-center justify-center gap-3 md:gap-4">
                  <button
                    onClick={handleStart}
                    disabled={!input.trim()}
                    className={`w-full md:w-auto inline-flex items-center justify-center gap-3 px-6 md:px-8 py-3 md:py-4 border transition-all text-xs md:text-sm uppercase tracking-wide ${
                      input.trim()
                        ? "bg-[#1a1a1a] hover:bg-[#252525] border-[#2a2a2a] text-[#e0e0e0]"
                        : "bg-transparent border-[#1a1a1a] text-[#404040] cursor-not-allowed"
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    Start Activity
                  </button>
                  <button
                    onClick={() => setShowRetroLog(true)}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-3 px-4 md:px-6 py-3 md:py-4 bg-transparent hover:bg-[#1a1a1a] border border-[#2a2a2a] transition-all text-xs md:text-sm uppercase tracking-wide"
                  >
                    <Calendar className="w-4 h-4" />
                    <span className="hidden md:inline">Log Past Activity</span>
                    <span className="md:hidden">Past Activity</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="border-t border-[#1a1a1a] bg-[#0a0a0a]">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-4 md:py-6">
          <div className="text-[10px] uppercase tracking-widest text-[#606060] mb-3 md:mb-4 flex items-center gap-2">
            <Clock className="w-3 h-3" />
            Recent Activity
          </div>
          <div className="space-y-2">
            {recentActivities.length === 0 ? (
              <div className="text-xs text-[#404040] font-mono">No activities logged yet</div>
            ) : (
              recentActivities.map((activity) => {
                const task = activity.taskId ? derivedState.tasks.get(activity.taskId) : null
                const project = task?.projectId ? derivedState.projects.get(task.projectId) : null

                return (
                  <div
                    key={activity.id}
                    className="flex flex-col md:flex-row md:items-center md:justify-between py-2 border-b border-[#1a1a1a] gap-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${activity.endedAt ? "bg-[#606060]" : "bg-[#4ade80] animate-pulse"}`}
                      />
                      <span className="text-sm font-mono truncate">{activity.name}</span>
                      {task && (
                        <div className="hidden md:flex items-center gap-2 text-xs text-[#606060]">
                          <Link2 className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{task.title}</span>
                        </div>
                      )}
                      {project && (
                        <div
                          className="hidden md:block w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: project.color }}
                          title={project.name}
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#606060] font-mono ml-5 md:ml-0">
                      <span>{formatDuration(activity.duration)}</span>
                      <span className="hidden md:inline">{new Date(activity.startedAt).toLocaleTimeString()}</span>
                      <span className="md:hidden">
                        {new Date(activity.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Retroactive logging modal */}
      <AnimatePresence>
        {showRetroLog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowRetroLog(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0a0a0a] border border-[#2a2a2a] w-full max-w-md p-6"
            >
              <h3 className="text-lg font-mono text-[#e0e0e0] mb-6 uppercase tracking-wide">Log Past Activity</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-[#606060] uppercase tracking-wide block mb-2">Activity Name</label>
                  <input
                    type="text"
                    value={retroActivity}
                    onChange={(e) => setRetroActivity(e.target.value)}
                    placeholder="What did you do?"
                    className="w-full bg-[#0f0f0f] border border-[#2a2a2a] px-3 py-2 text-sm font-mono text-[#e0e0e0] placeholder:text-[#404040] outline-none focus:border-[#4ade80]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#606060] uppercase tracking-wide block mb-2">Date</label>
                  <input
                    type="date"
                    value={retroDate}
                    onChange={(e) => setRetroDate(e.target.value)}
                    className="w-full bg-[#0f0f0f] border border-[#2a2a2a] px-3 py-2 text-sm font-mono text-[#e0e0e0] outline-none focus:border-[#4ade80]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-[#606060] uppercase tracking-wide block mb-2">Start Time</label>
                    <input
                      type="time"
                      value={retroStartTime}
                      onChange={(e) => setRetroStartTime(e.target.value)}
                      className="w-full bg-[#0f0f0f] border border-[#2a2a2a] px-3 py-2 text-sm font-mono text-[#e0e0e0] outline-none focus:border-[#4ade80]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#606060] uppercase tracking-wide block mb-2">End Time</label>
                    <input
                      type="time"
                      value={retroEndTime}
                      onChange={(e) => setRetroEndTime(e.target.value)}
                      className="w-full bg-[#0f0f0f] border border-[#2a2a2a] px-3 py-2 text-sm font-mono text-[#e0e0e0] outline-none focus:border-[#4ade80]"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowRetroLog(false)}
                    className="flex-1 px-4 py-2 text-xs font-mono text-[#808080] hover:text-[#b0b0b0] transition-colors uppercase tracking-wide"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRetroLog}
                    disabled={!retroActivity.trim() || !retroDate || !retroStartTime || !retroEndTime}
                    className={`flex-1 px-4 py-2 text-xs font-mono uppercase tracking-wide transition-all ${
                      retroActivity.trim() && retroDate && retroStartTime && retroEndTime
                        ? "bg-[#4ade80] hover:bg-[#3bc66a] text-[#0a0a0a]"
                        : "bg-[#1a1a1a] text-[#404040] cursor-not-allowed"
                    }`}
                  >
                    Log Activity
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
