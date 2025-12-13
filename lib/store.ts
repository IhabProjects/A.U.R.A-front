import { create } from "zustand"
import type { Entry } from "./types"
import { saveEntries, loadEntries } from "./storage"
import { generatePrompt } from "./prompts"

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
  // Data
  entries: Entry[]
  currentEntry: Entry | null

  // UI State
  showGraph: boolean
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
  toggleSidebar: () => void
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

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  entries: [],
  currentEntry: null,
  showGraph: false,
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

    // Update visit metadata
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
    } else {
      newEntries = [...state.entries, entry]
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

      // Update current entry if it's the one being updated
      if (state.currentEntry?.id === id) {
        set({ currentEntry: { ...state.currentEntry, ...updates } })
      }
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
    set({ showGraph: !state.showGraph })
  },

  toggleSidebar: () => {
    const state = get()
    set({ sidebarOpen: !state.sidebarOpen })
  },
}))
