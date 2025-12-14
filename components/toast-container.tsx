"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, CheckCircle, AlertCircle, Info } from "lucide-react"
import { toastEmitter, type Toast } from "@/lib/toast"

export function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const handleToast = (toast: Toast) => {
      setToasts((prev) => [...prev, toast])

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id))
      }, toast.duration || 3000)
    }

    toastEmitter.on("toast", handleToast)

    return () => {
      toastEmitter.off("toast", handleToast)
    }
  }, [])

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <div className="fixed top-20 right-6 z-[200] space-y-2 max-w-sm">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className={`p-4 border-2 bg-[#0a0a0a] flex items-start gap-3 ${
              toast.type === "success"
                ? "border-[#4ade80]"
                : toast.type === "error"
                  ? "border-[#ef4444]"
                  : "border-[#808080]"
            }`}
          >
            <div className="mt-0.5">
              {toast.type === "success" && <CheckCircle className="w-5 h-5 text-[#4ade80]" />}
              {toast.type === "error" && <AlertCircle className="w-5 h-5 text-[#ef4444]" />}
              {toast.type === "info" && <Info className="w-5 h-5 text-[#808080]" />}
            </div>
            <div className="flex-1">
              <div className="text-sm font-mono text-[#e0e0e0]">{toast.message}</div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#606060] hover:text-[#e0e0e0] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
