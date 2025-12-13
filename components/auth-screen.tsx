"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { Terminal, Lock, Mail, User } from "lucide-react"
import { authService } from "@/lib/auth"

interface AuthScreenProps {
  onAuthenticated: (userId: string) => void
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      if (isLogin) {
        const { user } = await authService.login(email, password)
        onAuthenticated(user.id)
      } else {
        const { user } = await authService.signup(email, password, name)
        onAuthenticated(user.id)
      }
    } catch (err) {
      setError((err as Error).message)
      setIsLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <Terminal className="w-8 h-8 text-[#4ade80]" />
          <h1 className="text-2xl font-mono text-[#e0e0e0] uppercase tracking-wider">AURA</h1>
        </div>

        {/* Auth form */}
        <motion.div
          animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="border border-[#2a2a2a] bg-[#0f0f0f] p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <Lock className="w-5 h-5 text-[#606060]" />
            <h2 className="text-sm font-mono text-[#808080] uppercase tracking-wide">
              {isLogin ? "Login" : "Create Account"}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="text-xs text-[#606060] uppercase tracking-wide block mb-2">Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#404040]" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="enter your name..."
                    className="w-full bg-[#0a0a0a] border border-[#2a2a2a] pl-10 pr-4 py-3 text-sm font-mono text-[#e0e0e0] placeholder:text-[#404040] outline-none focus:border-[#4ade80] transition-colors"
                    required={!isLogin}
                    autoFocus={!isLogin}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs text-[#606060] uppercase tracking-wide block mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#404040]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="enter email..."
                  className="w-full bg-[#0a0a0a] border border-[#2a2a2a] pl-10 pr-4 py-3 text-sm font-mono text-[#e0e0e0] placeholder:text-[#404040] outline-none focus:border-[#4ade80] transition-colors"
                  required
                  autoFocus={isLogin}
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#606060] uppercase tracking-wide block mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#404040]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="enter password..."
                  className="w-full bg-[#0a0a0a] border border-[#2a2a2a] pl-10 pr-4 py-3 text-sm font-mono text-[#e0e0e0] placeholder:text-[#404040] outline-none focus:border-[#4ade80] transition-colors"
                  required
                />
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-[#ef4444] font-mono"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] px-6 py-3 text-sm font-mono text-[#e0e0e0] uppercase tracking-wide transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Processing..." : isLogin ? "Login" : "Create Account"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#1a1a1a]">
            <button
              onClick={() => {
                setIsLogin(!isLogin)
                setError("")
              }}
              className="w-full text-xs text-[#606060] hover:text-[#909090] font-mono text-center transition-colors"
            >
              {isLogin ? "Need an account? Sign up" : "Already have an account? Login"}
            </button>
          </div>

          <div className="mt-4 p-3 bg-[#0a0a0a] border border-[#1a1a1a]">
            <p className="text-[10px] text-[#606060] font-mono mb-2">Demo Accounts:</p>
            <p className="text-[10px] text-[#4ade80] font-mono">demo@aura.app / demo123</p>
            <p className="text-[10px] text-[#4ade80] font-mono">test@aura.app / test123</p>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="mt-8 text-center text-[10px] text-[#404040] font-mono uppercase tracking-widest">
          Autonomous User Reflection Archive
        </div>
      </motion.div>
    </motion.div>
  )
}
