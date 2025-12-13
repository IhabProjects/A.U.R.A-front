import type { Entry, CommandResult } from "@/lib/types"

export interface EditorState {
  focusMode: boolean
  focusedParagraph: number | null
  silenced: boolean
  content: string
  currentEntry: Entry | null
}

export function executeCommand(
  input: string,
  state: EditorState,
  onUpdateEntry: (updates: Partial<Entry>) => void,
  getEntries: () => Entry[],
  sessionStartTime: number | null,
  createTask?: (title: string) => void,
  startActivity?: (name: string, taskId?: string) => void,
  stopActivity?: () => void,
): CommandResult {
  const command = input.trim().toLowerCase()
  const parts = command.split(" ")
  const cmd = parts[0]

  if (cmd === "/task") {
    const title = parts.slice(1).join(" ")
    if (!title) {
      return { success: false, message: "task title required", type: "error" }
    }
    if (createTask) {
      createTask(title)
      return { success: true, message: "task created", type: "task" }
    }
    return { success: false, message: "task system unavailable", type: "error" }
  }

  if (cmd === "/start") {
    const name = parts.slice(1).join(" ") || "untitled activity"
    if (startActivity) {
      startActivity(name)
      return { success: true, message: "activity started", type: "start" }
    }
    return { success: false, message: "activity system unavailable", type: "error" }
  }

  if (cmd === "/stop") {
    if (stopActivity) {
      stopActivity()
      return { success: true, message: "activity stopped", type: "stop" }
    }
    return { success: false, message: "no active activity", type: "error" }
  }

  // /focus
  if (command === "/focus") {
    return {
      success: true,
      message: "esc to exit",
      type: "focus",
    }
  }

  // /break
  if (command === "/break") {
    return {
      success: true,
      message: "break inserted",
      type: "break",
    }
  }

  // /heavy
  if (command === "/heavy") {
    if (!state.currentEntry) {
      return { success: false, message: "no entry selected", type: "error" }
    }

    const paragraphIndex = getCurrentParagraphIndex(state.content)
    const currentHeavy = state.currentEntry.metadata?.heavy || []

    if (currentHeavy.includes(String(paragraphIndex))) {
      return { success: false, message: "already marked heavy", type: "error" }
    }

    onUpdateEntry({
      metadata: {
        ...state.currentEntry.metadata,
        heavy: [...currentHeavy, String(paragraphIndex)],
      },
    })

    return {
      success: true,
      message: "paragraph marked heavy",
      type: "heavy",
    }
  }

  // /mute
  if (command === "/mute") {
    if (!state.currentEntry) {
      return { success: false, message: "no entry selected", type: "error" }
    }

    const paragraphIndex = getCurrentParagraphIndex(state.content)
    const currentMute = state.currentEntry.metadata?.mute || []

    if (currentMute.includes(String(paragraphIndex))) {
      return { success: false, message: "already muted", type: "error" }
    }

    onUpdateEntry({
      metadata: {
        ...state.currentEntry.metadata,
        mute: [...currentMute, String(paragraphIndex)],
      },
    })

    return {
      success: true,
      message: "paragraph muted",
      type: "mute",
    }
  }

  // /hold
  if (command.startsWith("/hold")) {
    if (!state.currentEntry) {
      return { success: false, message: "no entry selected", type: "error" }
    }

    const duration = parts[1] ? Number.parseInt(parts[1]) : 24

    if (isNaN(duration) || duration < 1) {
      return { success: false, message: "invalid duration", type: "error" }
    }

    const lockedUntil = Date.now() + duration * 60 * 60 * 1000

    onUpdateEntry({
      metadata: {
        ...state.currentEntry.metadata,
        locked: true,
        lockedUntil,
      },
    })

    return {
      success: true,
      message: `locked for ${duration}h`,
      type: "hold",
    }
  }

  // /resume
  if (command === "/resume") {
    if (!state.currentEntry) {
      return { success: false, message: "no entry selected", type: "error" }
    }

    if (!state.currentEntry.metadata?.locked) {
      return { success: false, message: "not locked", type: "error" }
    }

    const now = Date.now()
    const lockedUntil = state.currentEntry.metadata.lockedUntil || 0

    if (now < lockedUntil) {
      const hoursLeft = Math.ceil((lockedUntil - now) / (1000 * 60 * 60))
      return { success: false, message: `${hoursLeft}h remaining`, type: "error" }
    }

    onUpdateEntry({
      metadata: {
        ...state.currentEntry.metadata,
        locked: false,
        lockedUntil: undefined,
      },
    })

    return {
      success: true,
      message: "entry unlocked",
      type: "resume",
    }
  }

  // /anchor
  if (command === "/anchor") {
    if (!state.currentEntry) {
      return { success: false, message: "no entry selected", type: "error" }
    }

    onUpdateEntry({
      metadata: {
        ...state.currentEntry.metadata,
        anchor: true,
        drift: false,
      },
    })

    return {
      success: true,
      message: "marked as anchor",
      type: "anchor",
    }
  }

  // /drift
  if (command === "/drift") {
    if (!state.currentEntry) {
      return { success: false, message: "no entry selected", type: "error" }
    }

    onUpdateEntry({
      metadata: {
        ...state.currentEntry.metadata,
        drift: true,
        anchor: false,
      },
    })

    return {
      success: true,
      message: "marked as drift",
      type: "drift",
    }
  }

  // /silence
  if (command === "/silence") {
    return {
      success: true,
      message: "prompts silenced",
      type: "silence",
    }
  }

  // /status
  if (command === "/status") {
    const entries = getEntries()
    const totalWords = entries.reduce((sum, e) => {
      return (
        sum +
        e.content
          .trim()
          .split(/\s+/)
          .filter((w) => w.length > 0).length
      )
    }, 0)

    const totalLinks = entries.reduce((sum, e) => sum + e.links.length, 0)

    let sessionDuration = "n/a"
    if (sessionStartTime) {
      const minutes = Math.floor((Date.now() - sessionStartTime) / 60000)
      sessionDuration = `${minutes}m`
    }

    const message = `${entries.length} entries | ${totalWords} words | ${totalLinks} links | ${sessionDuration}`

    return {
      success: true,
      message,
      type: "status",
    }
  }

  return {
    success: false,
    message: "unknown command",
    type: "error",
  }
}

function getCurrentParagraphIndex(content: string): number {
  const paragraphs = content.split("\n\n").filter((p) => p.trim().length > 0)
  return paragraphs.length - 1
}
