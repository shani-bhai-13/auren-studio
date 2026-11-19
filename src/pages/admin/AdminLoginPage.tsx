
import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { authService } from '../../services/auth/AuthService'
import { apiConfig } from '../../services/api/ApiClient'

function AdminLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [alreadyAuthenticated, setAlreadyAuthenticated] = useState(false)

  useEffect(() => {
    let active = true
    authService.verifySession().then((valid) => {
      if (active) { setAlreadyAuthenticated(valid); setIsCheckingSession(false) }
    })
    return () => { active = false }
  }, [])

  if (isCheckingSession) return <main className="admin-login-page"><p role="status">Checking admin session...</p></main>
  if (alreadyAuthenticated) return <Navigate to="/admin" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    setIsSubmitting(true)

    try {
      const success = await authService.login(email, password)
      if (!success) {
        setError('Invalid email or password. Please try again.')
        setIsSubmitting(false)
        return
      }
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Could not sign in. Please try again.')
      setIsSubmitting(false)
      return
    }

    const destination =
      typeof location.state?.from === 'string' &&
      location.state.from.startsWith('/admin')
        ? location.state.from
        : '/admin'

    navigate(destination, { replace: true })
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <a href="/" className="admin-login-brand">
          AUREN<span>.</span>
        </a>

        <div className="admin-login-heading">
          <span className="admin-eyebrow">PRIVATE WORKSPACE</span>
          <h1>Welcome back.</h1>
          <p>Sign in to access your studio dashboard.</p>
        </div>

        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label className="admin-login-field">
            <span>Email address</span>
            <input
              type="email"
              autoComplete="username"
              placeholder="admin@auren.studio"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="admin-login-field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error && (
            <p className="admin-login-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="admin-login-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign in to dashboard'}
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        {!apiConfig.isConfigured && <div className="admin-login-demo">
          <span className="admin-eyebrow">DEMO ACCESS</span>
          <p>Email: admin@auren.studio</p>
          <p>Password: AurenDemo2026!</p>
        </div>}

        <p className="admin-login-disclaimer">
          {apiConfig.isConfigured ? 'Server-side authentication is enabled for this configured API.' : 'Portfolio demonstration only. This client-side login is not production-grade authentication.'}
        </p>

        <a className="admin-login-back" href="/">
          ← Back to website
        </a>
      </section>
    </main>
  )
}

export default AdminLoginPage
