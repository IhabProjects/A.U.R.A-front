"use client"

import { useState, useMemo } from "react"
import { useAuraStore } from "@/lib/aura-store"
import { Search, FileText, Activity, CheckSquare, Calendar } from "lucide-react"
import { motion } from "framer-motion"

type SearchResult = {
  type: "thought" | "activity" | "task"
  id: string
  title: string
  content?: string
  timestamp: number
  matchScore: number
}

export function SearchMode() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "thoughts" | "activities" | "tasks">("all")

  const entries = useAuraStore((state) => state.entries)
  const derivedState = useAuraStore((state) => state.derivedState)
  const setCurrentEntry = useAuraStore((state) => state.setCurrentEntry)

  const results = useMemo(() => {
    if (!query.trim()) return []

    const searchTerm = query.toLowerCase()
    const results: SearchResult[] = []

    // Search thoughts
    if (filter === "all" || filter === "thoughts") {
      entries.forEach((entry) => {
        const titleMatch = entry.title.toLowerCase().includes(searchTerm)
        const contentMatch = entry.content.toLowerCase().includes(searchTerm)

        if (titleMatch || contentMatch) {
          results.push({
            type: "thought",
            id: entry.id,
            title: entry.title || "Untitled",
            content: entry.content.substring(0, 150),
            timestamp: entry.createdAt,
            matchScore: titleMatch ? 2 : 1,
          })
        }
      })
    }

    // Search activities
    if (filter === "all" || filter === "activities") {
      derivedState.activities.forEach((activity) => {
        if (activity.name.toLowerCase().includes(searchTerm)) {
          results.push({
            type: "activity",
            id: activity.id,
            title: activity.name,
            timestamp: activity.startedAt,
            matchScore: 1,
          })
        }
      })
    }

    // Search tasks
    if (filter === "all" || filter === "tasks") {
      Array.from(derivedState.tasks.values()).forEach((task) => {
        if (task.title.toLowerCase().includes(searchTerm)) {
          results.push({
            type: "task",
            id: task.id,
            title: task.title,
            timestamp: task.createdAt,
            matchScore: 1,
          })
        }
      })
    }

    return results.sort((a, b) => b.matchScore - a.matchScore || b.timestamp - a.timestamp)
  }, [query, filter, entries, derivedState])

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "thought":
        return <FileText className="w-4 h-4" />
      case "activity":
        return <Activity className="w-4 h-4" />
      case "task":
        return <CheckSquare className="w-4 h-4" />
      default:
        return null
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "thought":
        return "text-[#4ade80]"
      case "activity":
        return "text-[#60a5fa]"
      case "task":
        return "text-[#f59e0b]"
      default:
        return "text-[#808080]"
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Search Header */}
      <div className="border-b border-[#1a1a1a] bg-[#0a0a0a]">
        <div className="max-w-4xl mx-auto px-8 py-8">
          <div className="flex items-center gap-4 mb-6">
            <Search className="w-5 h-5 text-[#606060]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search thoughts, activities, tasks..."
              className="flex-1 bg-transparent border-b-2 border-[#2a2a2a] focus:border-[#4ade80] outline-none text-xl font-mono py-2 transition-colors placeholder:text-[#303030]"
              autoFocus
            />
          </div>

          <div className="flex gap-2">
            {(["all", "thoughts", "activities", "tasks"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 text-xs uppercase tracking-wide font-mono transition-all ${
                  filter === f
                    ? "bg-[#1a1a1a] text-[#4ade80] border border-[#2a2a2a]"
                    : "text-[#606060] hover:text-[#909090] hover:bg-[#0f0f0f]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto px-8 py-8">
          {query.trim() === "" ? (
            <div className="text-center py-16 text-[#404040] text-sm font-mono">
              Enter a search query to find thoughts, activities, and tasks
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-16 text-[#404040] text-sm font-mono">No results found for "{query}"</div>
          ) : (
            <div className="space-y-3">
              <div className="text-xs uppercase tracking-widest text-[#606060] mb-4">
                {results.length} result{results.length !== 1 ? "s" : ""}
              </div>
              {results.map((result) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-[#2a2a2a] bg-[#0f0f0f] hover:bg-[#1a1a1a] p-4 transition-all cursor-pointer"
                  onClick={() => {
                    if (result.type === "thought") {
                      const entry = entries.find((e) => e.id === result.id)
                      if (entry) setCurrentEntry(entry)
                    }
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className={getTypeColor(result.type)}>{getIcon(result.type)}</span>
                      <span className="text-sm font-mono text-[#e0e0e0]">{result.title}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#606060]">
                      <Calendar className="w-3 h-3" />
                      {formatDate(result.timestamp)}
                    </div>
                  </div>
                  {result.content && <div className="text-xs text-[#808080] font-mono pl-7">{result.content}...</div>}
                  <div className="flex items-center gap-2 mt-2 pl-7">
                    <span className="text-[9px] uppercase tracking-widest text-[#404040]">{result.type}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
