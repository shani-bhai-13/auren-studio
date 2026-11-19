import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiConfig } from '../../services/api/ApiClient'
import { activityService, type ActivityItem } from '../../services/activity/ActivityService'

function AdminActivityPage() {
  const [items, setItems] = useState<ActivityItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const pageSize = 30

  useEffect(() => {
    let active = true
    setLoading(true)
    activityService.getAll(page, pageSize).then((result) => {
      if (!active) return
      setItems(result.items)
      setTotal(result.total)
    }).catch(() => {
      if (active) setError('Activity history could not be loaded.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [page])

  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="admin-eyebrow">WORKSPACE / AUDIT</span><h1>Activity Log</h1><p>A chronological record of key changes made in the connected workspace.</p></div><span className="admin-count-chip">{total} events</span></div>
    {!apiConfig.isConfigured && <div className="admin-demo-notice"><strong>Server feature</strong><p>Activity history is recorded by the connected API. Local demo actions are not included. Configure the API to use the audit log.</p></div>}
    {error && <p className="admin-error">{error}</p>}
    <section className="admin-panel">
      {loading ? <p className="admin-empty">Loading activity...</p> : items.length === 0 ? <div className="admin-empty"><h3>No recorded activity</h3><p>Inquiry submissions and admin changes will appear here when the server is connected.</p><Link to="/admin/inquiries">Open inquiries ↗</Link></div> : <div className="activity-log-list">{items.map((item) => <article className="activity-log-item" key={item.id}><span className="activity-log-marker" aria-hidden="true"/><div className="activity-log-copy"><strong>{item.summary}</strong><span>{item.action.replaceAll('.', ' ')} · {item.entityType}</span><time dateTime={item.createdAt}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.createdAt))}</time></div></article>)}</div>}
      <div className="activity-pagination"><button type="button" className="admin-secondary-button" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><span>Page {page} of {Math.max(1, Math.ceil(total / pageSize))}</span><button type="button" className="admin-secondary-button" disabled={loading || page * pageSize >= total} onClick={() => setPage((value) => value + 1)}>Next</button></div>
    </section>
  </div>
}

export default AdminActivityPage
