import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { authService } from '../services/auth/AuthService'
import { apiClient, apiConfig } from '../services/api/ApiClient'
import { useEffect } from 'react'

const navigation = [
  { label: 'Overview', to: '/admin', end: true },
  { label: 'Inquiries', to: '/admin/inquiries' },
  { label: 'Projects', to: '/admin/projects' },
  { label: 'Portfolio', to: '/admin/portfolio' },
  { label: 'Services', to: '/admin/services' },
  { label: 'Contacts', to: '/admin/contacts' },
  { label: 'Notifications', to: '/admin/notifications' },
  { label: 'Activity Log', to: '/admin/activity' },
  { label: 'Team Access', to: '/admin/team' },
  { label: 'Profile', to: '/admin/profile' },
  { label: 'Résumé', to: '/admin/resume' },
  { label: 'Settings', to: '/admin/settings' },
]

function AdminLayout() {
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [role, setRole] = useState<'admin' | 'editor' | null>(null)
  const [roleLoading, setRoleLoading] = useState(true)
  const [roleError, setRoleError] = useState(false)

  useEffect(() => {
    if (!apiConfig.isConfigured) { setRole('admin'); setRoleLoading(false); return }
    let active = true
    apiClient.get<{ data: { role: 'admin' | 'editor' } }>('/api/auth/me')
      .then((response) => { if (active) setRole(response.data.role) })
      .catch(() => { if (active) { setRole(null); setRoleError(true) } })
      .finally(() => { if (active) setRoleLoading(false) })
    return () => { active = false }
  }, [])

  async function handleLogout() {
    setIsSigningOut(true)
    try { await authService.logout() }
    catch { /* The server session will still expire; leave the admin area locally. */ }
    finally { navigate('/admin/login', { replace: true }) }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/" aria-label="AUREN Studio home">
          AUREN<span>STUDIO</span>
        </Link>

        <p className="admin-sidebar-label">WORKSPACE</p>

        <nav aria-label="Admin navigation">
          {navigation.filter((item) => role !== 'editor' || !['/admin/team', '/admin/profile', '/admin/resume'].includes(item.to)).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `admin-nav-link${isActive ? ' is-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link className="admin-back-link" to="/">
          <span aria-hidden="true">←</span> Back to website
        </Link>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <span>STUDIO MANAGEMENT</span>
          <div className="admin-topbar-actions">
            <span>{apiConfig.isConfigured ? 'CONNECTED SERVER' : 'DEMO WORKSPACE'}</span>
            <button
              type="button"
              className="admin-logout-button"
              onClick={() => void handleLogout()}
              disabled={isSigningOut}
            >
              <span aria-hidden="true">↗</span>
              Sign out
            </button>
          </div>
        </header>

        <main className="admin-content" id="main-content" tabIndex={-1}>
          <Outlet context={{ role, roleLoading, roleError }} />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
