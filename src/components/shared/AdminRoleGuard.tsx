import type { ReactNode } from 'react'
import { Navigate, useOutletContext } from 'react-router-dom'

type AdminOutletContext = {
  role: 'admin' | 'editor' | null
  roleLoading: boolean
  roleError: boolean
}

type Props = { children: ReactNode }

/** Keeps administrator-only screens out of the editor workspace. Server authorization remains authoritative. */
function AdminRoleGuard({ children }: Props) {
  const { role, roleLoading, roleError } = useOutletContext<AdminOutletContext>()

  if (roleLoading) return <main className="admin-login-page"><p role="status">Checking administrator permissions...</p></main>
  if (roleError || !role) return <Navigate to="/admin/login" replace />
  if (role !== 'admin') return <Navigate to="/admin" replace />
  return <>{children}</>
}

export default AdminRoleGuard
