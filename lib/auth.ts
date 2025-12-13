interface User {
  id: string
  email: string
  name: string
  createdAt: number
}

interface AuthState {
  user: User | null
  token: string | null
}

const MOCK_USERS = [
  { id: "user-1", email: "demo@aura.app", password: "demo123", name: "Demo User" },
  { id: "user-2", email: "test@aura.app", password: "test123", name: "Test User" },
]

class AuthService {
  private storageKey = "aura_auth"

  // Simulate network delay
  private delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    await this.delay(800) // Simulate API call

    const mockUser = MOCK_USERS.find((u) => u.email === email && u.password === password)

    if (!mockUser) {
      throw new Error("Invalid email or password")
    }

    const user: User = {
      id: mockUser.id,
      email: mockUser.email,
      name: mockUser.name,
      createdAt: Date.now(),
    }

    const token = `mock_token_${user.id}_${Date.now()}`

    // Store auth state
    if (typeof window !== "undefined") {
      localStorage.setItem(this.storageKey, JSON.stringify({ user, token }))
    }

    return { user, token }
  }

  async signup(email: string, password: string, name: string): Promise<{ user: User; token: string }> {
    await this.delay(1000) // Simulate API call

    // Check if user exists
    const existingUser = MOCK_USERS.find((u) => u.email === email)
    if (existingUser) {
      throw new Error("User already exists")
    }

    const user: User = {
      id: `user-${Date.now()}`,
      email,
      name,
      createdAt: Date.now(),
    }

    const token = `mock_token_${user.id}_${Date.now()}`

    // Store auth state
    if (typeof window !== "undefined") {
      localStorage.setItem(this.storageKey, JSON.stringify({ user, token }))
    }

    return { user, token }
  }

  async logout(): Promise<void> {
    await this.delay(300) // Simulate API call

    if (typeof window !== "undefined") {
      localStorage.removeItem(this.storageKey)
    }
  }

  getSession(): AuthState | null {
    if (typeof window === "undefined") return null

    const stored = localStorage.getItem(this.storageKey)
    if (!stored) return null

    try {
      return JSON.parse(stored)
    } catch {
      return null
    }
  }

  async refreshSession(): Promise<{ user: User; token: string } | null> {
    await this.delay(500) // Simulate API call

    const session = this.getSession()
    if (!session || !session.user) return null

    // Simulate token refresh
    const newToken = `mock_token_${session.user.id}_${Date.now()}`

    const newState = { user: session.user, token: newToken }

    if (typeof window !== "undefined") {
      localStorage.setItem(this.storageKey, JSON.stringify(newState))
    }

    return newState
  }
}

export const authService = new AuthService()
