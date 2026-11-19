import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { authService } from '../../services/auth/AuthService'

function AdminAuthGuard() {
  const location = useLocation()
  const [isChecking, setIsChecking] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    let active = true
    authService.verifySession().then((valid) => {
      if (active) {
        setIsAuthenticated(valid)
        setIsChecking(false)
      }
    })
    return () => { active = false }
  }, [location.pathname])

  if (isChecking) {
    return <main className="admin-login-page"><p role="status">Checking admin session...</p></main>
  }
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

export default AdminAuthGuard
