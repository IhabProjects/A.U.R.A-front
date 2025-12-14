type ToastType = "success" | "error" | "info"

export interface Toast {
  id: string
  type: ToastType
  message: string
  duration?: number
}

type ToastListener = (toast: Toast) => void

class ToastEmitter {
  private listeners: ToastListener[] = []

  on(event: "toast", listener: ToastListener) {
    this.listeners.push(listener)
  }

  off(event: "toast", listener: ToastListener) {
    this.listeners = this.listeners.filter((l) => l !== listener)
  }

  emit(toast: Toast) {
    this.listeners.forEach((listener) => listener(toast))
  }
}

export const toastEmitter = new ToastEmitter()

function createToast(type: ToastType, message: string, duration?: number) {
  const toast: Toast = {
    id: `toast-${Date.now()}-${Math.random()}`,
    type,
    message,
    duration,
  }
  toastEmitter.emit(toast)
}

export const toast = {
  success: (message: string, duration?: number) => createToast("success", message, duration),
  error: (message: string, duration?: number) => createToast("error", message, duration),
  info: (message: string, duration?: number) => createToast("info", message, duration),
}
