import { useEffect, useRef, useState, type FormEvent } from 'react'
import { preferenceRepository } from '../../database/repositories/PreferenceRepository'
import { profileService } from '../../services/profile/ProfileService'
import { useToast } from '../../contexts/ToastContext'
import { defaultSiteProfile, type SiteProfile } from '../../hooks/useSiteProfile'
import { createWorkspaceBackup, restoreWorkspaceBackup } from '../../services/data/WorkspaceBackup'
import { apiConfig, checkApiHealth, type ApiHealthResponse } from '../../services/api/ApiClient'

type Preferences = { compactMode: boolean; reduceEffects: boolean; showDrafts: boolean }
const defaults: Preferences = { compactMode: false, reduceEffects: false, showDrafts: true }

function AdminSettingsPage() {
  const [preferences, setPreferences] = useState(defaults)
  const [profile, setProfile] = useState<SiteProfile>(defaultSiteProfile)
  const [isLoading, setIsLoading] = useState(true)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isBackingUp, setIsBackingUp] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)
  const [isCheckingApi, setIsCheckingApi] = useState(false)
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [accountRole, setAccountRole] = useState<'admin' | 'editor' | null>(null)
  const [sessions, setSessions] = useState<Array<{ id: string; createdAt: string; lastSeenAt: string; expiresAt: string; isCurrent: boolean }>>([])
  const [isLoadingSessions, setIsLoadingSessions] = useState(false)
  const [isRevokingSessions, setIsRevokingSessions] = useState(false)
  const [apiHealth, setApiHealth] = useState<ApiHealthResponse | null>(null)
  const [apiError, setApiError] = useState('')
  const backupInputRef = useRef<HTMLInputElement>(null)
  const { notify } = useToast()
  useEffect(() => {
    let active = true
    Promise.all([
      preferenceRepository.get<Preferences>('workspace', defaults),
      profileService.get(defaultSiteProfile),
    ]).then(([workspace, site]) => {
      if (active) { setPreferences({ ...defaults, ...workspace }); setProfile({ ...defaultSiteProfile, ...site }) }
    }).catch(() => notify('Could not load workspace settings.', 'error')).finally(() => { if (active) setIsLoading(false) })
    return () => { active = false }
  }, [notify])
  useEffect(() => {
    if (!apiConfig.isConfigured) return
    void loadSessions()
    import('../../services/api/ApiClient').then(({ apiClient }) => apiClient.get<{ data: { role: 'admin' | 'editor' } }>('/api/auth/me').then((response) => setAccountRole(response.data.role)).catch(() => setAccountRole(null)))
  }, [])
  async function update<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    const next = { ...preferences, [key]: value }; setPreferences(next)
    try { await preferenceRepository.set('workspace', next); notify('Preference saved.') }
    catch { setPreferences(preferences); notify('Could not save preference.', 'error') }
  }
  type ProfileTextKey = 'brandName' | 'tagline' | 'contactEmail' | 'phone' | 'location' | 'instagram' | 'linkedin' | 'behance'
  function updateProfile(key: ProfileTextKey, value: string) { setProfile((current) => ({ ...current, [key]: value })) }
  async function testApiConnection() {
    setIsCheckingApi(true)
    setApiError('')
    setApiHealth(null)
    try { setApiHealth(await checkApiHealth()) }
    catch (error) { setApiError(error instanceof Error ? error.message : 'Could not connect to the API.') }
    finally { setIsCheckingApi(false) }
  }
  async function exportWorkspace() {
    setIsBackingUp(true)
    try {
      const backup = await createWorkspaceBackup()
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `auren-studio-backup-${new Date().toISOString().slice(0, 10)}.json`
      anchor.click()
      URL.revokeObjectURL(url)
      notify('Workspace backup exported successfully.')
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not export workspace backup.', 'error') }
    finally { setIsBackingUp(false) }
  }
  async function importWorkspace(file?: File) {
    if (!file) return
    if (!window.confirm('Import this backup? Matching records will be updated and new records added. Existing records not included in the backup will remain.')) return
    setIsRestoring(true)
    try {
      const counts = await restoreWorkspaceBackup(file)
      notify(`Backup restored: ${counts.content} content, ${counts.preferences} settings, ${counts.inquiries} inquiries.`)
      window.location.reload()
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not restore workspace backup.', 'error') }
    finally { setIsRestoring(false); if (backupInputRef.current) backupInputRef.current.value = '' }
  }
  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!apiConfig.isConfigured) { notify('Password changes require the connected server.', 'error'); return }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { notify('New passwords do not match.', 'error'); return }
    setIsChangingPassword(true)
    try {
      const { apiClient } = await import('../../services/api/ApiClient')
      const response = await apiClient.post<{ message: string }>('/api/auth/change-password', { currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      notify(response.message)
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not change password.', 'error') }
    finally { setIsChangingPassword(false) }
  }
  async function loadSessions() {
    if (!apiConfig.isConfigured) return
    setIsLoadingSessions(true)
    try {
      const { apiClient } = await import('../../services/api/ApiClient')
      const response = await apiClient.get<{ data: typeof sessions }>('/api/auth/sessions')
      setSessions(response.data)
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not load sessions.', 'error') }
    finally { setIsLoadingSessions(false) }
  }
  async function revokeSession(id: string) {
    try {
      const { apiClient } = await import('../../services/api/ApiClient')
      await apiClient.delete(`/api/auth/sessions/${id}`)
      setSessions((current) => current.filter((session) => session.id !== id))
      notify('Session revoked.')
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not revoke session.', 'error') }
  }
  async function revokeOtherSessions() {
    setIsRevokingSessions(true)
    try {
      const { apiClient } = await import('../../services/api/ApiClient')
      const response = await apiClient.post<{ data: { revoked: number } }>('/api/auth/sessions/revoke-others', {})
      setSessions((current) => current.filter((session) => session.isCurrent))
      notify(`${response.data.revoked} other session(s) revoked.`)
    } catch (error) { notify(error instanceof Error ? error.message : 'Could not revoke other sessions.', 'error') }
    finally { setIsRevokingSessions(false) }
  }
  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const urls = [profile.instagram, profile.linkedin, profile.behance].filter(Boolean)
    if (urls.some((url) => !/^https?:\/\//i.test(url))) { notify('Social links must use a complete http:// or https:// URL.', 'error'); return }
    setIsSavingProfile(true)
    try { await profileService.save(profile); notify(apiConfig.isConfigured ? 'Studio profile saved to the connected workspace.' : 'Studio profile saved. Public pages will use these details on this browser.') }
    catch { notify('Could not save studio profile.', 'error') }
    finally { setIsSavingProfile(false) }
  }
  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="admin-eyebrow">WORKSPACE / CONFIGURATION</span><h1>Settings</h1><p>Manage the studio identity and personalize this browser-based workspace.</p></div></div>
    {isLoading ? <section className="admin-panel"><p className="admin-empty">Loading settings...</p></section> : <>
      {(!apiConfig.isConfigured || accountRole === 'admin') && <section className="admin-panel settings-panel site-profile-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">PUBLIC WEBSITE / IDENTITY</span><h2>Studio profile</h2></div></div>
        <form className="content-editor-form" onSubmit={(event) => void saveProfile(event)}>
          <div className="profile-form-grid">
            <label>Studio / brand name<input value={profile.brandName} onChange={(event) => updateProfile('brandName', event.target.value)} required /></label>
            <label>Tagline<input value={profile.tagline} onChange={(event) => updateProfile('tagline', event.target.value)} required /></label>
            <label>Contact email<input type="email" value={profile.contactEmail} onChange={(event) => updateProfile('contactEmail', event.target.value)} /></label>
            <label>Phone / WhatsApp<input value={profile.phone} onChange={(event) => updateProfile('phone', event.target.value)} placeholder="+92 ..." /></label>
            <label>Location<input value={profile.location} onChange={(event) => updateProfile('location', event.target.value)} placeholder="City, Country" /></label>
            <label>Instagram URL<input type="url" value={profile.instagram} onChange={(event) => updateProfile('instagram', event.target.value)} placeholder="https://instagram.com/..." /></label>
            <label>LinkedIn URL<input type="url" value={profile.linkedin} onChange={(event) => updateProfile('linkedin', event.target.value)} placeholder="https://linkedin.com/..." /></label>
            <label>Behance URL<input type="url" value={profile.behance} onChange={(event) => updateProfile('behance', event.target.value)} placeholder="https://behance.net/..." /></label>
          </div>
          <button className="admin-primary-button" type="submit" disabled={isSavingProfile}>{isSavingProfile ? 'Saving profile...' : 'Save studio profile'}</button>
        </form>
        <p className="content-local-note">These details are stored in this browser. They are public-facing content, not private credentials.</p>
      </section>}
      <section className="admin-panel settings-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">BACKEND / CONNECTIVITY</span><h2>API connection</h2></div><span className={`admin-status ${apiHealth ? 'status-published' : 'status-draft'}`}>{apiHealth ? 'Connected' : apiConfig.isConfigured ? 'Not checked' : 'Local demo mode'}</span></div>
        <p className="content-local-note">{apiConfig.isConfigured ? 'An API base URL is configured. Test the health endpoint before enabling server-backed workflows.' : 'No API base URL is configured. The website continues to use browser-local IndexedDB demo storage.'}</p>
        <div className="api-connection-details"><span><strong>API Base URL</strong><code>{apiConfig.baseUrl || 'Not configured'}</code></span><button type="button" className="admin-secondary-button" onClick={() => void testApiConnection()} disabled={!apiConfig.isConfigured || isCheckingApi}>{isCheckingApi ? 'Checking...' : 'Test API connection'}</button></div>
        {apiHealth && <p className="api-connection-success" role="status">API is healthy · {apiHealth.service} · {apiHealth.timestamp}{apiHealth.version ? ` · v${apiHealth.version}` : ''}</p>}
        {apiError && <p className="api-connection-error" role="alert">{apiError}</p>}
        <p className="backup-warning">The API supports server-side content, profile, inquiry, résumé, team and session workflows. Browser preferences and the JSON workspace backup remain local; use the database backup commands for PostgreSQL records.</p>
      </section>
      <section className="admin-panel settings-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">ACCOUNT SECURITY</span><h2>Change password</h2></div></div>
        {apiConfig.isConfigured ? <form className="content-editor-form" onSubmit={(event) => void changePassword(event)}><div className="profile-form-grid">
          <label>Current password<input type="password" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} /></label>
          <label>New password<input type="password" autoComplete="new-password" minLength={12} required value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} /><small>At least 12 characters with uppercase, lowercase and a number.</small></label>
          <label>Confirm new password<input type="password" autoComplete="new-password" minLength={12} required value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} /></label>
        </div><button className="admin-primary-button" type="submit" disabled={isChangingPassword}>{isChangingPassword ? 'Updating password...' : 'Update password'}</button></form> : <p className="content-local-note">Password changes are available when a real API server is connected. The browser-local demo account cannot change its shared demo credentials.</p>}
      </section>
      <section className="admin-panel settings-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">ACCOUNT SECURITY</span><h2>Active sessions</h2></div><button type="button" className="admin-secondary-button" onClick={() => void loadSessions()} disabled={!apiConfig.isConfigured || isLoadingSessions}>{isLoadingSessions ? 'Refreshing...' : 'Refresh sessions'}</button></div>
        {apiConfig.isConfigured ? <><p className="content-local-note">Review sign-ins for this account. You can revoke other sessions without signing out this device.</p><div className="backup-actions"><button type="button" className="admin-secondary-button" onClick={() => void revokeOtherSessions()} disabled={isRevokingSessions || sessions.filter((session) => !session.isCurrent).length === 0}>{isRevokingSessions ? 'Revoking...' : 'Sign out all other sessions'}</button></div>{sessions.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Session</th><th>Last active</th><th>Expires</th><th>Action</th></tr></thead><tbody>{sessions.map((session) => <tr key={session.id}><td>{session.isCurrent ? 'This device' : 'Other session'}</td><td>{new Date(session.lastSeenAt).toLocaleString()}</td><td>{new Date(session.expiresAt).toLocaleString()}</td><td>{session.isCurrent ? <span className="admin-status status-published">Current</span> : <button type="button" className="admin-text-button" onClick={() => void revokeSession(session.id)}>Revoke</button>}</td></tr>)}</tbody></table></div> : <p className="admin-empty">{isLoadingSessions ? 'Loading sessions...' : 'No active sessions found.'}</p>}</> : <p className="content-local-note">Session management is available when the API server is connected.</p>}
      </section>
      <section className="admin-panel settings-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">PREFERENCES</span><h2>Interface settings</h2></div></div>
        <div className="settings-options">
          <label><span><strong>Compact workspace</strong><small>Reduce spacing in management lists.</small></span><input type="checkbox" checked={preferences.compactMode} onChange={(event) => void update('compactMode', event.target.checked)} /></label>
          <label><span><strong>Reduce visual effects</strong><small>Prefer a calmer interface with fewer decorative effects.</small></span><input type="checkbox" checked={preferences.reduceEffects} onChange={(event) => void update('reduceEffects', event.target.checked)} /></label>
          <label><span><strong>Show draft content</strong><small>Keep unpublished records visible in admin lists.</small></span><input type="checkbox" checked={preferences.showDrafts} onChange={(event) => void update('showDrafts', event.target.checked)} /></label>
        </div>
      </section>
      <section className="admin-panel settings-panel backup-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">DATA SAFETY</span><h2>Backup & restore</h2></div></div>
        <p className="content-local-note">Export browser-local content, profile, preferences, and inquiries into one JSON backup. When the API is configured, server-side content, profile and inquiry records are not included. Import merges local records by ID/key; it does not delete records missing from the backup.</p>
        <div className="backup-actions"><button type="button" className="admin-primary-button" onClick={() => void exportWorkspace()} disabled={isBackingUp}>{isBackingUp ? 'Preparing backup...' : '↓ Export full workspace'}</button><button type="button" className="admin-secondary-button" onClick={() => backupInputRef.current?.click()} disabled={isRestoring}>{isRestoring ? 'Restoring...' : '↑ Import backup'}</button><input ref={backupInputRef} type="file" accept="application/json,.json" hidden onChange={(event) => void importWorkspace(event.target.files?.[0])} /></div>
        <p className="backup-warning">Keep backup files somewhere safe. This browser backup does not include connected PostgreSQL records. Use `npm run db:backup` for a database dump. Importing a backup updates matching local records and cannot be automatically undone.</p>
      </section>
      <div className="admin-demo-notice"><strong>Storage and security</strong><p>In Local Demo Mode, records are stored in this browser. In Server Mode, connected records are shared through PostgreSQL. Browser preferences remain local. Keep browser JSON exports and PostgreSQL database dumps private because they may contain customer contact details and internal notes.</p></div>
    </>}
  </div>
}
export default AdminSettingsPage
