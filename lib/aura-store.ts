import { create } from "zustand"
import type { Entry, AuraEvent, DerivedState, Task, Project } from "./types"
import { saveEntries, loadEntries } from "./storage"
import { generatePrompt } from "./prompts"
import { getEventStore } from "./event-store"

interface EditorState {
  content: string
  title: string
  prompt: string
  isWriting: boolean
  sessionActive: boolean
  sessionStartTime: number | null
  silenced: boolean
  isCooling: boolean
  saveReady: boolean
  minWordsMet: boolean
}

interface AppState {
  // Legacy entries
  entries: Entry[]
  currentEntry: Entry | null

  // AURA derived state
  derivedState: DerivedState

  // UI State
  showGraph: boolean
  showTimeline: boolean
  sidebarOpen: boolean

  // Editor State
  editor: EditorState

  // Actions
  loadEntries: () => void
  setEntries: (entries: Entry[]) => void
  setCurrentEntry: (entry: Entry | null) => void
  saveEntry: (entry: Entry) => void
  updateEntry: (id: string, updates: Partial<Entry>) => void
  deleteEntry: (id: string) => void

  // AURA Actions
  appendEvent: (event: AuraEvent) => void
  refreshDerivedState: () => void
  clearAllData: () => void

  // Task Actions
  createTask: (title: string) => void
  startTask: (taskId: string) => void
  pauseTask: (taskId: string) => void
  completeTask: (taskId: string) => void

  // Activity Actions
  startActivity: (name: string, taskId?: string) => void
  stopActivity: () => void

  // Editor Actions
  setContent: (content: string) => void
  setTitle: (title: string) => void
  setPrompt: (prompt: string) => void
  setIsWriting: (isWriting: boolean) => void
  setSessionActive: (active: boolean) => void
  setSessionStartTime: (time: number | null) => void
  setSilenced: (silenced: boolean) => void
  setIsCooling: (cooling: boolean) => void
  setSaveReady: (ready: boolean) => void
  setMinWordsMet: (met: boolean) => void
  resetEditor: () => void

  // UI Actions
  toggleGraph: () => void
  toggleTimeline: () => void
  toggleSidebar: () => void

  // Project Actions
  createProject: (name: string, color: string) => void
  archiveProject: (projectId: string) => void
  updateProject: (projectId: string, updates: Partial<Project>) => void
  updateTask: (taskId: string, updates: Partial<Task>) => void
}

const initialEditorState: EditorState = {
  content: "",
  title: "",
  prompt: "",
  isWriting: false,
  sessionActive: false,
  sessionStartTime: null,
  silenced: false,
  isCooling: false,
  saveReady: false,
  minWordsMet: false,
}

export const useAuraStore = create<AppState>((set, get) => {
  const eventStore = typeof window !== "undefined" ? getEventStore() : null

  return {
    // Initial state
    entries: [],
    currentEntry: null,
    derivedState: eventStore?.deriveState() ?? {
      tasks: new Map(),
      activities: [],
      projects: new Map(),
      currentActivity: null,
      isIdle: false,
      idleStartedAt: null,
    },
    showGraph: false,
    showTimeline: false,
    sidebarOpen: true,
    editor: { ...initialEditorState, prompt: generatePrompt() },

    // Data actions
    loadEntries: () => {
      const loaded = loadEntries()
      set({ entries: loaded })
    },

    setEntries: (entries) => {
      set({ entries })
      saveEntries(entries)
    },

    setCurrentEntry: (entry) => {
      const state = get()
      set({
        currentEntry: entry,
        showGraph: false,
        showTimeline: false,
        editor: entry
          ? {
              ...initialEditorState,
              content: entry.content,
              title: entry.title,
              prompt: entry.prompt || generatePrompt(),
              sessionActive: true,
              sessionStartTime: Date.now(),
            }
          : { ...initialEditorState, prompt: generatePrompt() },
      })

      if (entry) {
        const now = Date.now()
        const visitCount = (entry.metadata?.visitCount || 0) + 1
        state.updateEntry(entry.id, {
          metadata: {
            ...entry.metadata,
            lastVisited: now,
            visitCount,
          },
        })
      }
    },

    saveEntry: (entry) => {
      const state = get()
      const existingIndex = state.entries.findIndex((e) => e.id === entry.id)

      let newEntries: Entry[]
      if (existingIndex >= 0) {
        newEntries = [...state.entries]
        newEntries[existingIndex] = entry

        state.appendEvent({
          id: `event-${Date.now()}`,
          type: "ENTRY_UPDATED",
          timestamp: Date.now(),
          entryId: entry.id,
          updates: entry,
        })
      } else {
        newEntries = [...state.entries, entry]

        state.appendEvent({
          id: `event-${Date.now()}`,
          type: "ENTRY_CREATED",
          timestamp: Date.now(),
          entry,
        })
      }

      set({
        entries: newEntries,
        currentEntry: null,
        editor: { ...initialEditorState, prompt: state.editor.silenced ? "" : generatePrompt() },
      })
      saveEntries(newEntries)
    },

    updateEntry: (id, updates) => {
      const state = get()
      const existingIndex = state.entries.findIndex((e) => e.id === id)

      if (existingIndex >= 0) {
        const newEntries = [...state.entries]
        newEntries[existingIndex] = { ...newEntries[existingIndex], ...updates }

        set({ entries: newEntries })
        saveEntries(newEntries)

        if (state.currentEntry?.id === id) {
          set({ currentEntry: { ...state.currentEntry, ...updates } })
        }

        state.appendEvent({
          id: `event-${Date.now()}`,
          type: "ENTRY_UPDATED",
          timestamp: Date.now(),
          entryId: id,
          updates,
        })
      }
    },

    deleteEntry: (id) => {
      const state = get()
      const newEntries = state.entries.filter((e) => e.id !== id)
      set({ entries: newEntries })
      saveEntries(newEntries)

      if (state.currentEntry?.id === id) {
        set({ currentEntry: null, editor: { ...initialEditorState, prompt: generatePrompt() } })
      }
    },

    // AURA actions
    appendEvent: (event) => {
      if (!eventStore) return
      eventStore.append(event)
      set((state) => ({ derivedState: eventStore.deriveState() }))
    },

    refreshDerivedState: () => {
      if (!eventStore) return
      requestAnimationFrame(() => {
        set((state) => ({ derivedState: eventStore.deriveState() }))
      })
    },

    clearAllData: () => {
      if (!eventStore) return
      eventStore.clear()
      set({
        entries: [],
        currentEntry: null,
        derivedState: {
          tasks: new Map(),
          activities: [],
          projects: new Map(),
          currentActivity: null,
          isIdle: false,
          idleStartedAt: null,
        },
        editor: { ...initialEditorState, prompt: generatePrompt() },
      })
      saveEntries([])
    },

    // Task actions
    createTask: (title) => {
      const taskId = `task-${Date.now()}`
      get().appendEvent({
        id: `event-${Date.now()}`,
        type: "TASK_CREATED",
        timestamp: Date.now(),
        taskId,
        title,
      })
    },

    startTask: (taskId) => {
      get().appendEvent({
        id: `event-${Date.now()}`,
        type: "TASK_STARTED",
        timestamp: Date.now(),
        taskId,
      })
    },

    pauseTask: (taskId) => {
      get().appendEvent({
        id: `event-${Date.now()}`,
        type: "TASK_PAUSED",
        timestamp: Date.now(),
        taskId,
      })
    },

    completeTask: (taskId) => {
      get().appendEvent({
        id: `event-${Date.now()}`,
        type: "TASK_COMPLETED",
        timestamp: Date.now(),
        taskId,
      })
    },

    // Activity actions
    startActivity: (name, taskId) => {
      const activityId = `activity-${Date.now()}`
      get().appendEvent({
        id: `event-${Date.now()}`,
        type: "ACTIVITY_STARTED",
        timestamp: Date.now(),
        activityId,
        name,
        taskId,
      })
    },

    stopActivity: () => {
      const state = get()
      if (state.derivedState.currentActivity) {
        get().appendEvent({
          id: `event-${Date.now()}`,
          type: "ACTIVITY_ENDED",
          timestamp: Date.now(),
          activityId: state.derivedState.currentActivity.id,
        })
      }
    },

    // Editor actions
    setContent: (content) => {
      const state = get()
      set({
        editor: {
          ...state.editor,
          content,
          sessionActive: content.length > 0 || state.editor.sessionActive,
          sessionStartTime: state.editor.sessionStartTime || (content.length > 0 ? Date.now() : null),
        },
      })
    },

    setTitle: (title) => {
      const state = get()
      set({ editor: { ...state.editor, title } })
    },

    setPrompt: (prompt) => {
      const state = get()
      set({ editor: { ...state.editor, prompt } })
    },

    setIsWriting: (isWriting) => {
      const state = get()
      set({ editor: { ...state.editor, isWriting } })
    },

    setSessionActive: (active) => {
      const state = get()
      set({ editor: { ...state.editor, sessionActive: active } })
    },

    setSessionStartTime: (time) => {
      const state = get()
      set({ editor: { ...state.editor, sessionStartTime: time } })
    },

    setSilenced: (silenced) => {
      const state = get()
      set({ editor: { ...state.editor, silenced } })
    },

    setIsCooling: (cooling) => {
      const state = get()
      set({ editor: { ...state.editor, isCooling: cooling } })
    },

    setSaveReady: (ready) => {
      const state = get()
      set({ editor: { ...state.editor, saveReady: ready } })
    },

    setMinWordsMet: (met) => {
      const state = get()
      set({ editor: { ...state.editor, minWordsMet: met } })
    },

    resetEditor: () => {
      set({ editor: { ...initialEditorState, prompt: generatePrompt() } })
    },

    // UI actions
    toggleGraph: () => {
      const state = get()
      set({ showGraph: !state.showGraph, showTimeline: false })
    },

    toggleTimeline: () => {
      const state = get()
      set({ showTimeline: !state.showTimeline, showGraph: false })
    },

    toggleSidebar: () => {
      const state = get()
      set({ sidebarOpen: !state.sidebarOpen })
    },

    // Project actions
    createProject: (name, color) => {
      const projectId = `project-${Date.now()}`
      get().appendEvent({
        id: `event-${Date.now()}`,
        type: "PROJECT_CREATED",
        timestamp: Date.now(),
        projectId,
        name,
        color,
      })
    },

    archiveProject: (projectId) => {
      get().appendEvent({
        id: `event-${Date.now()}`,
        type: "PROJECT_ARCHIVED",
        timestamp: Date.now(),
        projectId,
      })
    },

    updateProject: (projectId, updates) => {
      get().appendEvent({
        id: `event-${Date.now()}`,
        type: "PROJECT_UPDATED",
        timestamp: Date.now(),
        projectId,
        updates,
      })
    },

    updateTask: (taskId, updates) => {
      console.log("[AURA] updateTask called", { taskId, updates })
      get().appendEvent({
        id: `event-${Date.now()}`,
        type: "TASK_UPDATED",
        timestamp: Date.now(),
        taskId,
        updates,
      })
      setTimeout(() => {
        get().refreshDerivedState()
      }, 10)
    },
  }
})

let schedulerInterval: ReturnType<typeof setInterval> | null = null

if (typeof window !== "undefined") {
  if (schedulerInterval) {
    clearInterval(schedulerInterval)
  }

  schedulerInterval = setInterval(() => {
    try {
      const store = useAuraStore.getState()
      if (store.derivedState.currentActivity) {
        requestAnimationFrame(() => {
          store.refreshDerivedState()
        })
      }
    } catch (error) {
      console.error("[AURA] Scheduler error:", error)
    }
  }, 1000)

  if (typeof module !== "undefined" && module.hot) {
    module.hot.dispose(() => {
      if (schedulerInterval) {
        clearInterval(schedulerInterval)
        schedulerInterval = null
      }
    })
  }
}
