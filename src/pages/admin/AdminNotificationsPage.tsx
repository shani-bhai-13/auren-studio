import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { inquiryService } from '../../services/inquiries/InquiryService'
import { apiClient, apiConfig } from '../../services/api/ApiClient'
import type { Inquiry } from '../../types/inquiry'

function AdminNotificationsPage() {
  const [items, setItems] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const refresh = async () => {
    setLoading(true)
    try {
      if (apiConfig.isConfigured) {
        const response = await apiClient.get<{ data: Inquiry[]; unread: number }>('/api/admin/notifications')
        setItems(response.data)
      } else setItems((await inquiryService.getAll()).filter((item) => item.status === 'new'))
    }
    catch { setError('Notifications could not be loaded.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void refresh() }, [])
  const markReviewed = async (id: string) => {
    try { await inquiryService.updateStatus(id, 'reviewing'); await refresh() }
    catch { setError('Could not update this inquiry.') }
  }
  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="admin-eyebrow">WORKSPACE / ACTIVITY</span><h1>Notifications</h1><p>New inquiry alerts from the connected or local contact workflow.</p></div><span className="admin-count-chip">{items.length} unread</span></div>
    {error && <p className="admin-error">{error}</p>}
    <section className="admin-panel">
      {loading ? <p className="admin-empty">Checking for new activity...</p> : items.length === 0 ? <div className="admin-empty"><h3>You're all caught up</h3><p>New contact form submissions will appear here.</p></div> : <div className="notification-list">
        {items.map((item) => <article className="notification-item" key={item.id}><span className="notification-dot" /><div className="notification-main"><span className="admin-eyebrow">NEW PROJECT INQUIRY</span><h3>{item.name} sent a request</h3><p>{item.projectType} · {item.message.slice(0, 150)}{item.message.length > 150 ? '…' : ''}</p><time dateTime={item.createdAt}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.createdAt))}</time></div><div className="notification-actions"><Link to="/admin/inquiries" className="admin-secondary-button">Open inbox</Link><button type="button" className="admin-primary-button" onClick={() => void markReviewed(item.id)}>Mark reviewed</button></div></article>)}
      </div>}
    </section>
    <div className="admin-demo-notice"><strong>{apiConfig.isConfigured ? 'Server notifications' : 'Local notifications'}</strong><p>{apiConfig.isConfigured ? 'Alerts are derived from new server-side inquiries and are shared by admins using this backend. They are not browser push notifications.' : 'Alerts are derived from inquiries with New status. They are not push notifications and do not sync across devices.'}</p></div>
  </div>
}
export default AdminNotificationsPage
