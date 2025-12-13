"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AuthScreen } from "@/components/auth-screen"
import { authService } from "@/lib/auth"

export default function LoginPage() {
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // Check if already logged in
    const session = authService.getSession()
    if (session?.user) {
      router.replace("/app")
    } else {
      setIsChecking(false)
    }
  }, [router])

  const handleAuthenticated = (userId: string) => {
    router.push("/app")
  }

  if (isChecking) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-[#4ade80] font-mono">Checking session...</div>
      </div>
    )
  }

  return <AuthScreen onAuthenticated={handleAuthenticated} />
}
