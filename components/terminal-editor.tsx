"use client"

import type React from "react"
import { useEffect, useRef, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import type { Entry, CommandResult } from "@/lib/types"
import { executeCommand, type EditorState } from "@/lib/commands"
import { useAuraStore } from "@/lib/aura-store"

interface TerminalEditorProps {
  entries: Entry[]
}

export function TerminalEditor({ entries }: TerminalEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Zustand state
  const content = useAuraStore((state) => state.editor.content)
  const currentEntry = useAuraStore((state) => state.currentEntry)
  const sessionActive = useAuraStore((state) => state.editor.sessionActive)
  const sessionStartTime = useAuraStore((state) => state.editor.sessionStartTime)

  const setContent = useAuraStore((state) => state.setContent)
  const setSilenced = useAuraStore((state) => state.setSilenced)
  const updateEntry = useAuraStore((state) => state.updateEntry)
  const saveEntry = useAuraStore((state) => state.saveEntry)
  const createTask = useAuraStore((state) => state.createTask)
  const startActivity = useAuraStore((state) => state.startActivity)
  const stopActivity = useAuraStore((state) => state.stopActivity)

  // Local UI state
  const [isWriting, setIsWriting] = useState(false)
  const [isCooling, setIsCooling] = useState(false)
  const [saveReady, setSaveReady] = useState(false)
  const [minWordsMet, setMinWordsMet] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState<Entry[]>([])
  const [suggestionIndex, setSuggestionIndex] = useState(0)
  const [commandMode, setCommandMode] = useState(false)
  const [commandInput, setCommandInput] = useState("")
  const [commandResult, setCommandResult] = useState<CommandResult | null>(null)
  const [focusMode, setFocusMode] = useState(false)
  const [focusedParagraph, setFocusedParagraph] = useState<number | null>(null)

  const [showCommandHint, setShowCommandHint] = useState(false)
  const [commandHint, setCommandHint] = useState("")

  const typingTimerRef = useRef<ReturnType<typeof setTimeout>>()
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout>>()
  const stillnessTimerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    // Clear existing timers
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current)
    if (stillnessTimerRef.current) clearTimeout(stillnessTimerRef.current)

    // Calculate word count
    const wordCount = content
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0).length

    const hasMinWords = wordCount >= 50

    // Update states with functional setters to prevent cascades
    setMinWordsMet((prev) => (prev !== hasMinWords ? hasMinWords : prev))
    setIsCooling(false)
    setSaveReady(false)

    if (content.length > 0) {
      setIsWriting(true)

      // Set timer for when user stops typing (3 seconds of inactivity)
      typingTimerRef.current = setTimeout(() => {
        setIsWriting(false)

        // If min words met, start stillness timer for save
        if (hasMinWords) {
          stillnessTimerRef.current = setTimeout(() => {
            setSaveReady(true)
          }, 2000)
        }

        // Set timer for cooling effect (15 seconds after stopping)
        pauseTimerRef.current = setTimeout(() => {
          setIsCooling(true)
        }, 15000)
      }, 3000)
    } else {
      setIsWriting(false)
    }

    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current)
      if (stillnessTimerRef.current) clearTimeout(stillnessTimerRef.current)
    }
  }, [content]) // Only depend on content

  // Auto-focus textarea
  useEffect(() => {
    if (textareaRef.current && !currentEntry) {
      textareaRef.current.focus()
    }
  }, [currentEntry])

  // Handle locked state
  useEffect(() => {
    if (currentEntry?.metadata?.locked) {
      const now = Date.now()
      const lockedUntil = currentEntry.metadata.lockedUntil || 0
      if (now < lockedUntil && textareaRef.current) {
        textareaRef.current.readOnly = true
      }
    } else if (textareaRef.current) {
      textareaRef.current.readOnly = false
    }
  }, [currentEntry])

  // Handle link suggestions
  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea || commandMode) return

    const cursorPos = textarea.selectionStart
    const textBeforeCursor = content.slice(0, cursorPos)
    const lastOpenBracket = textBeforeCursor.lastIndexOf("[[")
    const lastCloseBracket = textBeforeCursor.lastIndexOf("]]")

    if (lastOpenBracket > lastCloseBracket) {
      const searchTerm = textBeforeCursor.slice(lastOpenBracket + 2)

      if (searchTerm.length > 0) {
        const filtered = entries.filter((e) => e.title.toLowerCase().includes(searchTerm.toLowerCase()))
        setSuggestions(filtered)
        setShowSuggestions(filtered.length > 0)
        setSuggestionIndex(0)
      } else {
        setSuggestions(entries.slice(0, 5))
        setShowSuggestions(entries.length > 0)
        setSuggestionIndex(0)
      }
    } else {
      setShowSuggestions(false)
    }
  }, [content, entries, commandMode])

  const insertLink = useCallback(
    (entry: Entry) => {
      const textarea = textareaRef.current
      if (!textarea) return

      const cursorPos = textarea.selectionStart
      const textBeforeCursor = content.slice(0, cursorPos)
      const lastOpenBracket = textBeforeCursor.lastIndexOf("[[")

      if (lastOpenBracket !== -1) {
        const newContent = content.slice(0, lastOpenBracket + 2) + entry.title + "]]" + content.slice(cursorPos)
        setContent(newContent)
        setShowSuggestions(false)

        setTimeout(() => {
          const newPos = lastOpenBracket + entry.title.length + 4
          textarea.setSelectionRange(newPos, newPos)
          textarea.focus()
        }, 0)
      }
    },
    [content, setContent],
  )

  const handleSave = useCallback(() => {
    if (!content.trim()) return

    const firstLine = content.split("\n")[0].replace(/^#\s*/, "").trim()
    const autoTitle = firstLine.slice(0, 60) || "untitled"
    const now = Date.now()

    const entry: Entry = {
      id: currentEntry?.id || `entry-${Date.now()}`,
      title: autoTitle,
      content,
      prompt: currentEntry?.prompt || "",
      timestamp: currentEntry?.timestamp || now,
      links: parseLinks(content, entries),
      metadata: {
        ...currentEntry?.metadata,
        createdAt: currentEntry?.metadata?.createdAt || now,
        lastVisited: now,
      },
    }

    saveEntry(entry)
  }, [content, currentEntry, entries, saveEntry])

  const handleCommandExecution = useCallback(() => {
    if (!commandInput.trim()) {
      setCommandMode(false)
      setCommandInput("")
      return
    }

    const state: EditorState = {
      focusMode,
      focusedParagraph,
      silenced: false,
      content,
      currentEntry,
    }

    const result = executeCommand(
      commandInput,
      state,
      updateEntry,
      () => entries,
      sessionStartTime,
      createTask,
      startActivity,
      stopActivity,
    )

    setCommandResult(result)

    if (result.type === "focus" && result.success) {
      setFocusMode(true)
      const paragraphIndex = getCurrentParagraphIndex(content)
      setFocusedParagraph(paragraphIndex)
    }

    if (result.type === "break" && result.success) {
      setContent(content + "\n\n---\n\n")
    }

    if (result.type === "silence" && result.success) {
      setSilenced(true)
    }

    setTimeout(() => {
      setCommandResult(null)
      setCommandMode(false)
      setCommandInput("")
      if (textareaRef.current) {
        textareaRef.current.focus()
      }
    }, 1500)
  }, [
    commandInput,
    focusMode,
    focusedParagraph,
    content,
    currentEntry,
    entries,
    sessionStartTime,
    updateEntry,
    setSilenced,
    setContent,
    createTask,
    startActivity,
    stopActivity,
  ])

  const [commandSuggestions, setCommandSuggestions] = useState<Array<{ cmd: string; hint: string; example: string }>>(
    [],
  )
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0)

  useEffect(() => {
    if (commandMode && commandInput) {
      const suggestions = getCommandSuggestions(commandInput)
      setCommandSuggestions(suggestions)
      setSelectedSuggestionIndex(0)

      if (suggestions.length > 0) {
        setCommandHint(suggestions[0].hint)
        setShowCommandHint(true)
      } else {
        setShowCommandHint(false)
      }
    } else {
      setCommandSuggestions([])
      setShowCommandHint(false)
    }
  }, [commandMode, commandInput])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "/" && !commandMode && e.target === textareaRef.current) {
        const textarea = textareaRef.current
        if (!textarea) return

        const cursorPos = textarea.selectionStart
        const charBefore = content[cursorPos - 1]

        if (cursorPos === 0 || charBefore === "\n" || /\s/.test(charBefore)) {
          e.preventDefault()
          setCommandMode(true)
          setCommandInput("/")
          return
        }
      }

      if (commandMode) {
        if (commandSuggestions.length > 0) {
          if (e.key === "Tab" || e.key === "ArrowRight") {
            e.preventDefault()
            const selected = commandSuggestions[selectedSuggestionIndex]
            if (selected) {
              setCommandInput(selected.cmd + " ")
              setCommandSuggestions([])
            }
            return
          }
          if (e.key === "ArrowDown") {
            e.preventDefault()
            setSelectedSuggestionIndex((prev) => (prev + 1) % commandSuggestions.length)
            return
          }
          if (e.key === "ArrowUp") {
            e.preventDefault()
            setSelectedSuggestionIndex((prev) => (prev - 1 + commandSuggestions.length) % commandSuggestions.length)
            return
          }
        }

        if (e.key === "Enter") {
          e.preventDefault()
          handleCommandExecution()
          return
        }
        if (e.key === "Escape") {
          e.preventDefault()
          setCommandMode(false)
          setCommandInput("")
          if (textareaRef.current) {
            textareaRef.current.focus()
          }
          return
        }
        return
      }

      if (focusMode && e.key === "Escape") {
        e.preventDefault()
        setFocusMode(false)
        setFocusedParagraph(null)
        return
      }

      if (showSuggestions) {
        if (e.key === "ArrowDown") {
          e.preventDefault()
          setSuggestionIndex((prev) => (prev + 1) % suggestions.length)
          return
        }
        if (e.key === "ArrowUp") {
          e.preventDefault()
          setSuggestionIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length)
          return
        }
        if (e.key === "Enter" || e.key === "Tab") {
          e.preventDefault()
          if (suggestions[suggestionIndex]) {
            insertLink(suggestions[suggestionIndex])
          }
          return
        }
        if (e.key === "Escape") {
          e.preventDefault()
          setShowSuggestions(false)
          return
        }
      }

      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault()
        if (saveReady) {
          handleSave()
        }
      }
    },
    [
      commandMode,
      content,
      focusMode,
      showSuggestions,
      suggestions,
      suggestionIndex,
      saveReady,
      handleCommandExecution,
      insertLink,
      handleSave,
      commandSuggestions,
      selectedSuggestionIndex,
    ],
  )

  const wordCount = content
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length

  const isLocked = currentEntry?.metadata?.locked && Date.now() < (currentEntry.metadata.lockedUntil || 0)

  const getCommandSuggestions = (input: string) => {
    const commands = [
      { cmd: "/task", hint: "Create a new task", example: "/task Write documentation" },
      { cmd: "/start", hint: "Start an activity", example: "/start Deep work" },
      { cmd: "/stop", hint: "Stop current activity", example: "/stop" },
      { cmd: "/focus", hint: "Focus on current paragraph", example: "/focus" },
      { cmd: "/break", hint: "Insert section break", example: "/break" },
      { cmd: "/heavy", hint: "Mark paragraph as important", example: "/heavy 1" },
      { cmd: "/mute", hint: "Mark paragraph as low priority", example: "/mute 2" },
      { cmd: "/hold", hint: "Lock entry for N hours", example: "/hold 24" },
      { cmd: "/anchor", hint: "Pin entry in graph", example: "/anchor" },
      { cmd: "/drift", hint: "Let entry float freely", example: "/drift" },
      { cmd: "/silence", hint: "Suppress AI prompts", example: "/silence" },
      { cmd: "/status", hint: "Show session statistics", example: "/status" },
    ]

    return commands.filter((c) => c.cmd.startsWith(input.toLowerCase()))
  }

  useEffect(() => {
    if (commandMode && commandInput) {
      const suggestion = getCommandSuggestions(commandInput)
      if (suggestion) {
        setCommandHint(suggestion.hint)
        setShowCommandHint(true)
      } else {
        setShowCommandHint(false)
      }
    } else {
      setShowCommandHint(false)
    }
  }, [commandMode, commandInput])

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AnimatePresence>
        {commandMode && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0f0f0f] border border-[#2a2a2a] min-w-[400px]"
          >
            <div className="relative">
              <input
                autoFocus
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent text-[#4ade80] font-mono text-sm outline-none px-4 py-2"
                spellCheck={false}
                placeholder="Type command..."
              />
              {commandSuggestions.length > 0 && (
                <div className="border-t border-[#1a1a1a]">
                  {commandSuggestions.map((suggestion, i) => (
                    <div
                      key={suggestion.cmd}
                      className={`px-4 py-2 text-xs font-mono transition-colors ${
                        i === selectedSuggestionIndex
                          ? "bg-[#1a1a1a] text-[#4ade80]"
                          : "text-[#606060] hover:bg-[#0a0a0a]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-bold">{suggestion.cmd}</span>
                        <span className="text-[10px] text-[#505050]">{suggestion.hint}</span>
                      </div>
                      {i === selectedSuggestionIndex && (
                        <div className="text-[10px] text-[#404040] mt-1">Example: {suggestion.example}</div>
                      )}
                    </div>
                  ))}
                  <div className="px-4 py-2 text-[10px] text-[#404040] border-t border-[#1a1a1a]">
                    Press Tab or → to autocomplete • ↑↓ to navigate
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-auto">
        <div className="max-w-2xl mx-auto px-8 py-12">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: isCooling ? 0.4 : 1,
            }}
            transition={{ duration: 0.6 }}
          >
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={sessionActive ? "" : "begin..."}
              className={`w-full min-h-[70vh] bg-transparent border-none outline-none font-mono text-[15px] leading-[1.7] resize-none placeholder:text-[#303030] focus:outline-none caret-[#4ade80] transition-all duration-500 ${
                isCooling ? "text-[#606060]" : "text-[#e0e0e0]"
              }`}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              readOnly={isLocked}
            />

            <AnimatePresence>
              {showSuggestions && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 top-8 bg-[#0f0f0f] border border-[#2a2a2a] max-h-40 overflow-auto z-20 min-w-[280px] shadow-xl"
                >
                  {suggestions.map((entry, i) => (
                    <button
                      key={entry.id}
                      onClick={() => insertLink(entry)}
                      className={`w-full px-3 py-2 text-left text-sm transition-all duration-100 font-mono ${
                        i === suggestionIndex
                          ? "bg-[#1a1a1a] text-[#4ade80] border-l-2 border-[#4ade80]"
                          : "text-[#808080] hover:bg-[#151515] border-l-2 border-transparent"
                      }`}
                    >
                      <div className="truncate text-xs">{entry.title}</div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {!isWriting && !isLocked && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="border-t border-[#1a1a1a] bg-[#0a0a0a]"
          >
            <div className="max-w-2xl mx-auto px-8 py-3 flex items-center justify-between">
              <div className="flex items-center gap-4 text-[10px] text-[#505050] font-mono tracking-wide">
                <span className={minWordsMet ? "text-[#4ade80] opacity-60" : "opacity-50"}>
                  {wordCount}/50w {minWordsMet && "✓"}
                </span>
                {!saveReady && minWordsMet && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[#808080] text-[9px]">
                    hold still...
                  </motion.span>
                )}
                {saveReady && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[#4ade80] text-[9px]">
                    ready • Ctrl+S
                  </motion.span>
                )}
              </div>
              <button
                onClick={handleSave}
                disabled={!saveReady}
                className={`px-4 py-1.5 text-xs font-mono transition-all duration-150 border ${
                  saveReady
                    ? "bg-[#1a1a1a] hover:bg-[#252525] border-[#2a2a2a] text-[#d0d0d0]"
                    : "bg-transparent border-[#1a1a1a] text-[#404040] cursor-not-allowed"
                }`}
              >
                {saveReady ? "commit" : "wait"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function getCurrentParagraphIndex(content: string): number {
  const paragraphs = content.split("\n\n").filter((p) => p.trim().length > 0)
  return paragraphs.length - 1
}

function parseLinks(content: string, entries: Entry[]): string[] {
  const linkPattern = /\[\[(.*?)\]\]/g
  const matches = content.matchAll(linkPattern)
  const links: string[] = []

  for (const match of matches) {
    const linkText = match[1]
    const linkedEntry = entries.find((e) => e.title.toLowerCase() === linkText.toLowerCase())
    if (linkedEntry) {
      links.push(linkedEntry.id)
    }
  }

  return links
}
