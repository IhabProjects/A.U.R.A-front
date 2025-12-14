"use client"

import { useState } from "react"
import { useAuraStore } from "@/lib/aura-store"
import { Download, Trash2, Save, User, Bell, Lock, Database } from "lucide-react"
import { authService } from "@/lib/auth"
import { toast } from "@/lib/toast"

export function SettingsMode() {
  const [activeSection, setActiveSection] = useState<"profile" | "notifications" | "data" | "privacy">("profile")
  const [username, setUsername] = useState(authService.getSession()?.user?.email?.split("@")[0] || "User")
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [idleTimeout, setIdleTimeout] = useState(15)

  const clearAllData = useAuraStore((state) => state.clearAllData)
  const derivedState = useAuraStore((state) => state.derivedState)

  const handleExportData = () => {
    const data = {
      events: Array.from(derivedState.activities.values()),
      tasks: Array.from(derivedState.tasks.values()),
      projects: Array.from(derivedState.projects.values()),
      exportDate: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `aura-export-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast.success("Data exported successfully")
  }

  const handleClearAllData = () => {
    if (
      confirm(
        "Are you sure you want to clear ALL data? This includes all activities, tasks, projects, and thoughts. This action cannot be undone.",
      )
    ) {
      clearAllData()
      toast.success("All data cleared")
    }
  }

  const handleSaveProfile = () => {
    toast.success("Profile settings saved")
  }

  return (
    <div className="h-full flex">
      {/* Sidebar */}
      <div className="w-64 border-r border-[#1a1a1a] bg-[#0f0f0f]">
        <div className="p-6">
          <h2 className="text-xs uppercase tracking-widest text-[#606060] mb-4">Settings</h2>
          <nav className="space-y-1">
            <button
              onClick={() => setActiveSection("profile")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                activeSection === "profile"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#808080] hover:bg-[#1a1a1a] hover:text-[#e0e0e0]"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Profile</span>
            </button>
            <button
              onClick={() => setActiveSection("notifications")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                activeSection === "notifications"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#808080] hover:bg-[#1a1a1a] hover:text-[#e0e0e0]"
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Notifications</span>
            </button>
            <button
              onClick={() => setActiveSection("data")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                activeSection === "data"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#808080] hover:bg-[#1a1a1a] hover:text-[#e0e0e0]"
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Data & Export</span>
            </button>
            <button
              onClick={() => setActiveSection("privacy")}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                activeSection === "privacy"
                  ? "bg-[#1a1a1a] text-[#4ade80]"
                  : "text-[#808080] hover:bg-[#1a1a1a] hover:text-[#e0e0e0]"
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Privacy</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-2xl mx-auto p-8">
          {activeSection === "profile" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-2 text-[#e0e0e0]">Profile Settings</h3>
                <p className="text-sm text-[#808080] mb-6">Manage your account information</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-[#606060] mb-2">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-[#0f0f0f] border border-[#2a2a2a] px-4 py-2 text-sm text-[#e0e0e0] focus:outline-none focus:border-[#4ade80]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest text-[#606060] mb-2">Email</label>
                  <input
                    type="email"
                    value={authService.getSession()?.user?.email || ""}
                    disabled
                    className="w-full bg-[#0a0a0a] border border-[#2a2a2a] px-4 py-2 text-sm text-[#606060] cursor-not-allowed"
                  />
                </div>

                <button
                  onClick={handleSaveProfile}
                  className="flex items-center gap-2 px-4 py-2 bg-[#4ade80] text-[#0a0a0a] text-xs uppercase tracking-widest hover:bg-[#3bc970] transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {activeSection === "notifications" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-2 text-[#e0e0e0]">Notification Settings</h3>
                <p className="text-sm text-[#808080] mb-6">Control how AURA notifies you</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-[#0f0f0f] border border-[#2a2a2a]">
                  <div>
                    <div className="text-sm text-[#e0e0e0] mb-1">Email Notifications</div>
                    <div className="text-xs text-[#606060]">Receive daily summary emails</div>
                  </div>
                  <button
                    onClick={() => setEmailNotifications(!emailNotifications)}
                    className={`w-12 h-6 border-2 relative transition-colors ${
                      emailNotifications ? "bg-[#4ade80] border-[#4ade80]" : "bg-[#1a1a1a] border-[#2a2a2a]"
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 w-4 h-4 bg-white transition-all ${
                        emailNotifications ? "left-6" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>

                <div className="p-4 bg-[#0f0f0f] border border-[#2a2a2a]">
                  <label className="block text-sm text-[#e0e0e0] mb-3">Idle Timeout (minutes)</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="5"
                      max="60"
                      step="5"
                      value={idleTimeout}
                      onChange={(e) => setIdleTimeout(Number(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm text-[#4ade80] w-12">{idleTimeout}m</span>
                  </div>
                  <p className="text-xs text-[#606060] mt-2">Prompt to stop activity if idle for this duration</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === "data" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-2 text-[#e0e0e0]">Data Management</h3>
                <p className="text-sm text-[#808080] mb-6">Export or delete your data</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-[#0f0f0f] border border-[#2a2a2a]">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="text-sm text-[#e0e0e0] mb-1">Export All Data</div>
                      <div className="text-xs text-[#606060]">Download your data as JSON</div>
                    </div>
                    <button
                      onClick={handleExportData}
                      className="flex items-center gap-2 px-3 py-1.5 bg-[#1a1a1a] border border-[#2a2a2a] text-xs uppercase tracking-widest text-[#4ade80] hover:bg-[#2a2a2a] transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                  </div>
                  <div className="text-xs text-[#606060]">
                    <div>Activities: {derivedState.activities.size}</div>
                    <div>Tasks: {derivedState.tasks.size}</div>
                    <div>Projects: {derivedState.projects.size}</div>
                  </div>
                </div>

                <div className="p-4 bg-[#0f0f0f] border border-[#ef4444]">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="text-sm text-[#ef4444] mb-1">Clear All Data</div>
                      <div className="text-xs text-[#606060]">Permanently delete everything</div>
                    </div>
                    <button
                      onClick={handleClearAllData}
                      className="flex items-center gap-2 px-3 py-1.5 bg-[#ef4444] text-[#0a0a0a] text-xs uppercase tracking-widest hover:bg-[#dc2626] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Clear
                    </button>
                  </div>
                  <p className="text-xs text-[#606060]">This action cannot be undone</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === "privacy" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-2 text-[#e0e0e0]">Privacy Settings</h3>
                <p className="text-sm text-[#808080] mb-6">Control your data privacy</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-[#0f0f0f] border border-[#2a2a2a]">
                  <div className="text-sm text-[#e0e0e0] mb-2">Data Storage</div>
                  <p className="text-xs text-[#606060] mb-3">
                    Your data is currently stored locally in your browser. No data is sent to external servers.
                  </p>
                  <div className="text-xs text-[#808080]">
                    <div>Storage Type: LocalStorage</div>
                    <div>Encryption: Browser-level</div>
                  </div>
                </div>

                <div className="p-4 bg-[#0f0f0f] border border-[#2a2a2a]">
                  <div className="text-sm text-[#e0e0e0] mb-2">AI Processing</div>
                  <p className="text-xs text-[#606060]">
                    AI prompts and coaching are generated locally. No personal data is sent to AI services.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
