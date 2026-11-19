import { apiClient, apiConfig } from '../api/ApiClient'

const AUTH_KEY = 'auren-admin-session'
const IDLE_TIMEOUT_MS = 30 * 60 * 1000
const ABSOLUTE_TIMEOUT_MS = 8 * 60 * 60 * 1000

const DEMO_CREDENTIALS = {
  email: 'admin@auren.studio',
  password: 'AurenDemo2026!',
}

type AdminSession = {
  authenticated: true
  email: string
  loggedInAt: number
  lastActivityAt: number
}

export const authService = {
  async login(email: string, password: string): Promise<boolean> {
    if (apiConfig.isConfigured) {
      await apiClient.post('/api/auth/login', { email, password })
      return true
    }

    const isValid =
      email.trim().toLowerCase() === DEMO_CREDENTIALS.email &&
      password === DEMO_CREDENTIALS.password

    if (!isValid) return false

    const now = Date.now()
    const session: AdminSession = {
      authenticated: true,
      email: DEMO_CREDENTIALS.email,
      loggedInAt: now,
      lastActivityAt: now,
    }
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(session))
    return true
  },

  async verifySession(): Promise<boolean> {
    if (apiConfig.isConfigured) {
      try {
        await apiClient.get('/api/auth/me')
        return true
      } catch {
        return false
      }
    }
    return this.isAuthenticated()
  },

  isAuthenticated(): boolean {
    if (apiConfig.isConfigured) return false
    try {
      const session = sessionStorage.getItem(AUTH_KEY)
      if (!session) return false
      const parsed = JSON.parse(session) as Partial<AdminSession>
      const now = Date.now()
      const validTimestamps =
        typeof parsed.loggedInAt === 'number' && Number.isFinite(parsed.loggedInAt) &&
        typeof parsed.lastActivityAt === 'number' && Number.isFinite(parsed.lastActivityAt)
      if (
        parsed.authenticated !== true || !validTimestamps ||
        now - parsed.lastActivityAt! > IDLE_TIMEOUT_MS ||
        now - parsed.loggedInAt! > ABSOLUTE_TIMEOUT_MS
      ) {
        this.logoutLocal()
        return false
      }
      if (now - parsed.lastActivityAt! > 60_000) {
        sessionStorage.setItem(AUTH_KEY, JSON.stringify({ ...parsed, lastActivityAt: now }))
      }
      return true
    } catch {
      this.logoutLocal()
      return false
    }
  },

  logoutLocal(): void {
    sessionStorage.removeItem(AUTH_KEY)
  },

  async logout(): Promise<void> {
    if (apiConfig.isConfigured) {
      try { await apiClient.post('/api/auth/logout', {}) }
      finally { this.logoutLocal() }
      return
    }
    this.logoutLocal()
  },
}
