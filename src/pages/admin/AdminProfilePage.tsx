import { useEffect, useState, type FormEvent } from 'react'
import { profileService } from '../../services/profile/ProfileService'
import { apiConfig } from '../../services/api/ApiClient'
import { useToast } from '../../contexts/ToastContext'
import { defaultSiteProfile, type SiteProfile } from '../../hooks/useSiteProfile'

const listFields = [
  { key: 'skills', label: 'Skills & technologies', hint: 'One skill per line, e.g. React.js' },
  { key: 'education', label: 'Education', hint: 'One entry per line. Add institution, qualification and dates only when accurate.' },
  { key: 'experience', label: 'Experience', hint: 'One role or experience per line. Do not add unverified claims.' },
  { key: 'achievements', label: 'Achievements', hint: 'One achievement per line. Use only verifiable accomplishments.' },
] as const

function AdminProfilePage() {
  const { notify } = useToast()
  const [profile, setProfile] = useState<SiteProfile>(defaultSiteProfile)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    let active = true
    profileService.get(defaultSiteProfile)
      .then((value) => { if (active) setProfile({ ...defaultSiteProfile, ...value }) })
      .catch(() => notify('Could not load profile data.', 'error'))
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [notify])
  function update<K extends keyof SiteProfile>(key: K, value: SiteProfile[K]) { setProfile((current) => ({ ...current, [key]: value })) }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      const clean = { ...profile, skills: profile.skills.filter(Boolean), education: profile.education.filter(Boolean), experience: profile.experience.filter(Boolean), achievements: profile.achievements.filter(Boolean) }
      await profileService.save(clean)
      notify(apiConfig.isConfigured ? 'Professional profile saved to the connected workspace.' : 'Professional profile saved. Public About and Expertise pages use this browser data.')
    } catch { notify('Could not save profile data.', 'error') }
    finally { setSaving(false) }
  }
  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="admin-eyebrow">PUBLIC CONTENT / PROFILE</span><h1>Professional profile</h1><p>Manage the information displayed on your public About and Expertise pages.</p></div></div>
    {loading ? <section className="admin-panel"><p className="admin-empty">Loading profile...</p></section> : <form className="admin-panel content-editor-form profile-manager" onSubmit={(event) => void save(event)}>
      <div className="admin-panel-heading"><div><span className="admin-eyebrow">INTRODUCTION</span><h2>Professional identity</h2></div></div>
      <label>Professional role<input value={profile.professionalRole} onChange={(event) => update('professionalRole', event.target.value)} placeholder="Frontend Developer / Creative Engineer" /></label>
      <label>Short introduction<textarea rows={4} value={profile.introduction} onChange={(event) => update('introduction', event.target.value)} placeholder="A concise introduction visitors should see on the About page." /></label>
      <label>Professional summary<textarea rows={5} value={profile.professionalSummary} onChange={(event) => update('professionalSummary', event.target.value)} placeholder="Describe your professional focus, strengths and the kind of work you do." /></label>
      <div className="profile-list-editor-grid">{listFields.map((field) => <label key={field.key}>{field.label}<textarea rows={7} value={profile[field.key].join('\n')} onChange={(event) => update(field.key, event.target.value.split('\n').map((line) => line.trim()).filter(Boolean))} placeholder={field.hint} /><small>Enter one item per line.</small></label>)}</div>
      <button className="admin-primary-button" type="submit" disabled={saving}>{saving ? 'Saving profile...' : 'Save professional profile'}</button>
      <p className="content-local-note">Only add real education, experience and achievements. {apiConfig.isConfigured ? 'These records are saved to the connected workspace and appear on public pages.' : 'These records are saved locally in this browser and are not synchronized to a server.'}</p>
    </form>}
  </div>
}
export default AdminProfilePage
