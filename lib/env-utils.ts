export const isBrowser = typeof window !== "undefined"
export const isServer = !isBrowser

export function safeLocalStorage() {
  if (!isBrowser) {
    // Return mock storage for SSR
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
    }
  }

  try {
    // Test if localStorage is available and working
    const test = "__storage_test__"
    localStorage.setItem(test, test)
    localStorage.removeItem(test)
    return localStorage
  } catch {
    // Fallback to in-memory storage if localStorage is blocked
    const memoryStorage = new Map<string, string>()
    return {
      getItem: (key: string) => memoryStorage.get(key) ?? null,
      setItem: (key: string, value: string) => memoryStorage.set(key, value),
      removeItem: (key: string) => memoryStorage.delete(key),
      clear: () => memoryStorage.clear(),
    }
  }
}

export function safeDocument() {
  if (!isBrowser) {
    return null
  }
  return document
}

export function safeWindow() {
  if (!isBrowser) {
    return null
  }
  return window
}

export function requestAnimationFrameSafe(callback: FrameRequestCallback): number | null {
  if (!isBrowser) return null
  return requestAnimationFrame(callback)
}

export function cancelAnimationFrameSafe(handle: number | null): void {
  if (!isBrowser || handle === null) return
  cancelAnimationFrame(handle)
}
