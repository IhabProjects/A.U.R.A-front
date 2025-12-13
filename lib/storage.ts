import type { Entry } from "./types"
import { safeLocalStorage } from "./env-utils"

const STORAGE_KEY = "soliloquy_entries"

const storage = safeLocalStorage()

export function saveEntries(entries: Entry[]): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch (error) {
    console.error("[v0] Failed to save entries:", error)
  }
}

export function loadEntries(): Entry[] {
  try {
    const stored = storage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error("[v0] Failed to load entries:", error)
  }
  return []
}

export function exportEntries(entries: Entry[]): void {
  if (typeof document === "undefined") {
    console.warn("[v0] Export not available in server environment")
    return
  }

  try {
    const dataStr = JSON.stringify(entries, null, 2)
    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr)
    const exportFileDefaultName = `soliloquy_export_${new Date().toISOString().split("T")[0]}.json`

    const linkElement = document.createElement("a")
    linkElement.setAttribute("href", dataUri)
    linkElement.setAttribute("download", exportFileDefaultName)
    linkElement.click()
  } catch (error) {
    console.error("[v0] Failed to export entries:", error)
  }
}
