// AURA Event System - Append-only immutable event log
export type AuraEvent =
  | { type: "SESSION_STARTED"; timestamp: number }
  | { type: "SESSION_ENDED"; timestamp: number; duration: number }
  | { type: "TEXT_TYPED"; timestamp: number; content: string; wordCount: number }
  | { type: "TYPING_PAUSED"; timestamp: number; duration: number }
  | { type: "TYPING_RESUMED"; timestamp: number }
  | { type: "IDLE_ENTERED"; timestamp: number }
  | { type: "IDLE_EXITED"; timestamp: number }
  | { type: "COMMAND_INVOKED"; timestamp: number; command: string; success: boolean }
  | { type: "ENTRY_SAVED"; timestamp: number; entryId: string }
  | { type: "ENTRY_LOCKED"; timestamp: number; entryId: string; duration: number }
  | { type: "ENTRY_UNLOCKED"; timestamp: number; entryId: string }
  | { type: "LINK_CREATED"; timestamp: number; source: string; target: string }
  | { type: "PROMPT_SILENCED"; timestamp: number }
  | { type: "FOCUS_ENTERED"; timestamp: number; paragraph: number }
  | { type: "FOCUS_EXITED"; timestamp: number }

export class EventLog {
  private events: AuraEvent[] = []
  private listeners: Array<(event: AuraEvent) => void> = []

  append(event: AuraEvent) {
    this.events.push(event)
    this.listeners.forEach((listener) => listener(event))
  }

  getEvents(): readonly AuraEvent[] {
    return this.events
  }

  subscribe(listener: (event: AuraEvent) => void): () => void {
    this.listeners.push(listener)
    return () => {
      const index = this.listeners.indexOf(listener)
      if (index >= 0) this.listeners.splice(index, 1)
    }
  }

  // Derive state from events
  deriveTypingState(): { isTyping: boolean; lastTyped: number; isPaused: boolean; pausedAt: number | null } {
    let isTyping = false
    let lastTyped = 0
    let isPaused = false
    let pausedAt: number | null = null

    for (const event of this.events) {
      if (event.type === "TEXT_TYPED") {
        isTyping = true
        lastTyped = event.timestamp
        isPaused = false
        pausedAt = null
      } else if (event.type === "TYPING_PAUSED") {
        isTyping = false
        isPaused = true
        pausedAt = event.timestamp
      } else if (event.type === "TYPING_RESUMED") {
        isPaused = false
        pausedAt = null
      }
    }

    return { isTyping, lastTyped, isPaused, pausedAt }
  }

  deriveSessionState(): { active: boolean; startTime: number | null; endTime: number | null } {
    let active = false
    let startTime: number | null = null
    let endTime: number | null = null

    for (const event of this.events) {
      if (event.type === "SESSION_STARTED") {
        active = true
        startTime = event.timestamp
        endTime = null
      } else if (event.type === "SESSION_ENDED") {
        active = false
        endTime = event.timestamp
      }
    }

    return { active, startTime, endTime }
  }
}

// Global event log - single source of truth
export const auraLog = new EventLog()
