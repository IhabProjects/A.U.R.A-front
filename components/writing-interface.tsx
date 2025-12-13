"use client"

import { useEffect, useRef } from "react"
import { AIPrompt } from "@/components/ai-prompt"
import { TerminalEditor } from "@/components/terminal-editor"
import { generatePrompt } from "@/lib/prompts"
import { useAuraStore } from "@/lib/aura-store"

export function WritingInterface() {
  const currentEntry = useAuraStore((state) => state.currentEntry)
  const entries = useAuraStore((state) => state.entries)
  const editor = useAuraStore((state) => state.editor)
  const setContent = useAuraStore((state) => state.setContent)
  const setSessionActive = useAuraStore((state) => state.setSessionActive)
  const setSessionStartTime = useAuraStore((state) => state.setSessionStartTime)
  const setPrompt = useAuraStore((state) => state.setPrompt)
  const updateEntry = useAuraStore((state) => state.updateEntry)

  const currentEntryIdRef = useRef<string | null>(null)

  useEffect(() => {
    const entryId = currentEntry?.id || null

    if (currentEntryIdRef.current === entryId) {
      return
    }

    currentEntryIdRef.current = entryId

    if (currentEntry) {
      // Editing existing entry
      setContent(currentEntry.content)
      setPrompt(currentEntry.prompt || "")
      setSessionActive(true)
      setSessionStartTime(Date.now())

      const now = Date.now()
      const visitCount = (currentEntry.metadata?.visitCount || 0) + 1
      updateEntry(currentEntry.id, {
        metadata: {
          ...currentEntry.metadata,
          lastVisited: now,
          visitCount,
        },
      })
    } else if (!editor.sessionActive && editor.content.length === 0 && !editor.prompt) {
      // New session, generate prompt
      setPrompt(generatePrompt())
    }
  }, [currentEntry]) // Only depend on the currentEntry object

  return (
    <div className="flex flex-col h-full">
      {!editor.silenced && (
        <AIPrompt prompt={editor.prompt || generatePrompt()} isWriting={false} sessionActive={editor.sessionActive} />
      )}
      <TerminalEditor entries={entries} createTask={() => {}} startActivity={() => {}} stopActivity={() => {}} />
    </div>
  )
}
