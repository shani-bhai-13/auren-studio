import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { apiClient, apiConfig } from '../../services/api/ApiClient'

type AdminUser = { id: string; email: string; displayName: string; role: 'admin' | 'editor'; isActive: boolean; createdAt: string }

function AdminTeamPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ displayName: '', email: '', role: 'editor' as 'admin' | 'editor', password: '' })
  const load = useCallback(async () => {
    if (!apiConfig.isConfigured) { setLoading(false); return }
    try { const response = await apiClient.get<{ data: AdminUser[] }>('/api/admin/users'); setUsers(response.data); setError('') }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load team accounts.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load() }, [load])
  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(''); setMessage('')
    try {
      await apiClient.post('/api/admin/users', form)
      setForm({ displayName: '', email: '', role: 'editor', password: '' })
      setMessage('Team account created. Share its credentials securely with the intended user.')
      await load()
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not create account.') }
    finally { setSaving(false) }
  }
  async function updateUser(user: AdminUser, changes: Partial<Pick<AdminUser, 'role' | 'isActive'>>) {
    setError(''); setMessage('')
    try { await apiClient.patch(`/api/admin/users/${encodeURIComponent(user.id)}`, changes); setMessage('Account updated.'); await load() }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not update account.') }
  }
  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="admin-eyebrow">WORKSPACE / ACCESS CONTROL</span><h1>Team access</h1><p>Create team accounts and manage administrator/editor access.</p></div></div>
    {!apiConfig.isConfigured ? <section className="admin-panel"><p className="admin-empty">Team management requires the connected server. Local demo mode has one shared demo account and does not support additional users.</p></section> : <>
      {error && <p className="admin-error" role="alert">{error}</p>}{message && <p className="api-connection-success" role="status">{message}</p>}
      <section className="admin-panel settings-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">NEW ACCOUNT</span><h2>Add a team member</h2></div></div>
        <form className="content-editor-form" onSubmit={(event) => void createUser(event)}><div className="profile-form-grid">
          <label>Display name<input required maxLength={120} value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} /></label>
          <label>Email address<input required type="email" maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Initial password<input required type="password" minLength={12} autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><small>12+ characters, uppercase, lowercase and number.</small></label>
          <label>Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'admin' | 'editor' })}><option value="editor">Editor</option><option value="admin">Administrator</option></select></label>
        </div><button className="admin-primary-button" type="submit" disabled={saving}>{saving ? 'Creating account...' : 'Create team account'}</button></form>
      </section>
      <section className="admin-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">ACCESS DIRECTORY</span><h2>Team members</h2></div><span>{users.length} accounts</span></div>
        {loading ? <p className="admin-empty">Loading accounts...</p> : <div className="admin-table-wrap"><table className="admin-data-table"><thead><tr><th>Member</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td><strong>{user.displayName}</strong><br/><small>{user.email}</small></td><td><select aria-label={`Role for ${user.email}`} value={user.role} onChange={(e) => void updateUser(user, { role: e.target.value as 'admin' | 'editor' })}><option value="admin">Administrator</option><option value="editor">Editor</option></select></td><td><span className={`admin-status ${user.isActive ? 'status-published' : 'status-draft'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td><td><button className="admin-secondary-button" type="button" onClick={() => void updateUser(user, { isActive: !user.isActive })}>{user.isActive ? 'Deactivate' : 'Reactivate'}</button></td></tr>)}</tbody></table></div>}
      </section>
      <p className="backup-warning">Editors are currently authenticated accounts; review endpoint permissions before granting access. Account creation does not send invitation emails. Deliver initial credentials through a separate secure channel and require users to change their password.</p>
    </>}
  </div>
}
export default AdminTeamPage
