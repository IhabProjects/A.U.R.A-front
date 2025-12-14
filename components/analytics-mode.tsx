"use client"

import { useMemo } from "react"
import { useAuraStore } from "@/lib/aura-store"
import { BarChart3, Clock, CheckCircle2, TrendingUp, Calendar } from "lucide-react"

export function AnalyticsMode() {
  const derivedState = useAuraStore((state) => state.derivedState)
  const entries = useAuraStore((state) => state.entries)

  const analytics = useMemo(() => {
    const tasks = Array.from(derivedState.tasks.values())
    const activities = derivedState.activities

    // Task completion stats
    const completedTasks = tasks.filter((t) => t.state === "completed")
    const completionRate = tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0

    // Total time tracked
    const totalTimeTracked = activities.reduce((sum, a) => sum + a.duration, 0)

    // Activity breakdown (top 5)
    const activityMap = new Map<string, number>()
    activities.forEach((a) => {
      activityMap.set(a.name, (activityMap.get(a.name) || 0) + a.duration)
    })
    const topActivities = Array.from(activityMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)

    // Daily logging streak
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    let streak = 0
    const checkDate = new Date(today)

    while (true) {
      const dayStart = checkDate.getTime()
      const dayEnd = dayStart + 86400000

      const hasActivity = activities.some((a) => a.startedAt >= dayStart && a.startedAt < dayEnd)
      const hasEntry = entries.some((e) => e.createdAt >= dayStart && e.createdAt < dayEnd)

      if (hasActivity || hasEntry) {
        streak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else {
        break
      }
    }

    // This week's activity
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())
    const weekActivities = activities.filter((a) => a.startedAt >= weekStart.getTime())
    const weekTime = weekActivities.reduce((sum, a) => sum + a.duration, 0)

    return {
      completionRate,
      totalTimeTracked,
      topActivities,
      streak,
      weekTime,
      totalTasks: tasks.length,
      completedTasks: completedTasks.length,
      totalActivities: activities.length,
      totalThoughts: entries.length,
    }
  }, [derivedState, entries])

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / 3600000)
    const minutes = Math.floor((ms % 3600000) / 60000)
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const formatPercent = (num: number) => {
    return `${Math.round(num)}%`
  }

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <h1 className="text-xl md:text-2xl font-mono mb-8 md:mb-12 uppercase tracking-wider text-[#e0e0e0]">
          Analytics Dashboard
        </h1>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
          <div className="border border-[#2a2a2a] bg-[#0f0f0f] p-4 md:p-6">
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <Clock className="w-4 md:w-5 h-4 md:h-5 text-[#4ade80]" />
              <span className="text-[9px] md:text-xs uppercase tracking-widest text-[#606060]">Total Time</span>
            </div>
            <div className="text-2xl md:text-3xl font-mono text-[#e0e0e0]">
              {formatDuration(analytics.totalTimeTracked)}
            </div>
          </div>

          <div className="border border-[#2a2a2a] bg-[#0f0f0f] p-4 md:p-6">
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <TrendingUp className="w-4 md:w-5 h-4 md:h-5 text-[#4ade80]" />
              <span className="text-[9px] md:text-xs uppercase tracking-widest text-[#606060]">Daily Streak</span>
            </div>
            <div className="text-2xl md:text-3xl font-mono text-[#e0e0e0]">{analytics.streak} days</div>
          </div>

          <div className="border border-[#2a2a2a] bg-[#0f0f0f] p-4 md:p-6">
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <CheckCircle2 className="w-4 md:w-5 h-4 md:h-5 text-[#4ade80]" />
              <span className="text-[9px] md:text-xs uppercase tracking-widest text-[#606060]">Completion</span>
            </div>
            <div className="text-2xl md:text-3xl font-mono text-[#e0e0e0]">
              {formatPercent(analytics.completionRate)}
            </div>
            <div className="text-[10px] md:text-xs text-[#606060] mt-2">
              {analytics.completedTasks} of {analytics.totalTasks} tasks
            </div>
          </div>

          <div className="border border-[#2a2a2a] bg-[#0f0f0f] p-4 md:p-6">
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <Calendar className="w-4 md:w-5 h-4 md:h-5 text-[#4ade80]" />
              <span className="text-[9px] md:text-xs uppercase tracking-widest text-[#606060]">This Week</span>
            </div>
            <div className="text-2xl md:text-3xl font-mono text-[#e0e0e0]">{formatDuration(analytics.weekTime)}</div>
          </div>
        </div>

        {/* Top Activities */}
        <div className="border border-[#2a2a2a] bg-[#0f0f0f] p-4 md:p-8 mb-8 md:mb-12">
          <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
            <BarChart3 className="w-4 md:w-5 h-4 md:h-5 text-[#4ade80]" />
            <h2 className="text-xs md:text-sm uppercase tracking-widest text-[#e0e0e0]">Top Activities</h2>
          </div>

          {analytics.topActivities.length > 0 ? (
            <div className="space-y-4">
              {analytics.topActivities.map(([name, duration]) => {
                const percentage = (duration / analytics.totalTimeTracked) * 100
                return (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-2 gap-2">
                      <span className="text-sm font-mono text-[#e0e0e0] truncate">{name}</span>
                      <span className="text-xs font-mono text-[#606060] flex-shrink-0">{formatDuration(duration)}</span>
                    </div>
                    <div className="h-2 bg-[#1a1a1a] overflow-hidden">
                      <div
                        className="h-full bg-[#4ade80] transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-sm text-[#404040] font-mono">No activity data yet</div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
          <div className="border border-[#2a2a2a] bg-[#0f0f0f] p-4 md:p-6">
            <div className="text-[10px] md:text-xs uppercase tracking-widest text-[#606060] mb-3">Total Activities</div>
            <div className="text-3xl md:text-4xl font-mono text-[#e0e0e0]">{analytics.totalActivities}</div>
          </div>

          <div className="border border-[#2a2a2a] bg-[#0f0f0f] p-4 md:p-6">
            <div className="text-[10px] md:text-xs uppercase tracking-widest text-[#606060] mb-3">Total Tasks</div>
            <div className="text-3xl md:text-4xl font-mono text-[#e0e0e0]">{analytics.totalTasks}</div>
          </div>

          <div className="border border-[#2a2a2a] bg-[#0f0f0f] p-4 md:p-6">
            <div className="text-[10px] md:text-xs uppercase tracking-widest text-[#606060] mb-3">Total Thoughts</div>
            <div className="text-3xl md:text-4xl font-mono text-[#e0e0e0]">{analytics.totalThoughts}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
