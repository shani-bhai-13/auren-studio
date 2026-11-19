
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { inquiryService } from '../../services/inquiries/InquiryService'
import { contentService } from '../../services/content/ContentService'
import { apiConfig } from '../../services/api/ApiClient'
import type { Inquiry, InquiryStats } from '../../types/inquiry'
import { analyticsService, type AnalyticsData } from '../../services/analytics/AnalyticsService'

const emptyStats: InquiryStats = {
  total: 0,
  new: 0,
  reviewing: 0,
  accepted: 0,
  completed: 0,
}

function AdminOverviewPage() {
  const [stats, setStats] = useState(emptyStats)
  const [recentInquiries, setRecentInquiries] = useState<Inquiry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [contentCounts, setContentCounts] = useState({ projects: 0, services: 0, published: 0 })
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadDashboard() {
      try {
        const [nextStats, inquiries, content, nextAnalytics] = await Promise.all([
          inquiryService.getStats(),
          inquiryService.getAll(),
          Promise.all([contentService.getAll('portfolio'), contentService.getAll('service')]).then(([projects, services]) => [...projects, ...services]),
          analyticsService.get(),
        ])

        if (!isMounted) return

        setStats(nextStats)
        setAnalytics(nextAnalytics)
        setRecentInquiries(inquiries.slice(0, 5))
        setContentCounts({ projects: content.filter((item) => item.kind === 'portfolio').length, services: content.filter((item) => item.kind === 'service').length, published: content.filter((item) => item.isPublished).length })
      } catch {
        if (isMounted) {
          setError('Dashboard data could not be loaded.')
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadDashboard()

    return () => {
      isMounted = false
    }
  }, [])

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat('en', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value))

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">OVERVIEW / CONTROL CENTER</span>
          <h1>Dashboard</h1>
          <p>A snapshot of your {apiConfig.isConfigured ? 'connected studio workspace' : 'local studio workspace'}.</p>
        </div>

        <Link to="/admin/inquiries" className="admin-primary-button">
          View inquiries <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {error && <p className="admin-error">{error}</p>}

      <section className="admin-stats-grid" aria-label="Inquiry statistics">
        {[
          { label: 'Total inquiries', value: stats.total },
          { label: 'New inquiries', value: stats.new },
          { label: 'Under review', value: stats.reviewing },
          { label: 'Completed', value: stats.completed },
          { label: 'Managed projects', value: contentCounts.projects },
          { label: 'Managed services', value: contentCounts.services },
        ].map((item) => (
          <article className="admin-stat-card" key={item.label}>
            <span>{item.label}</span>
            <strong>{isLoading ? '—' : item.value}</strong>
            <small>{item.label.includes('inquir') || item.label === 'Under review' || item.label === 'Completed' ? 'Inquiry records' : 'Content records'}</small>
          </article>
        ))}
      </section>

      <section className="admin-panel analytics-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">INQUIRY ANALYTICS / LAST 14 DAYS</span><h2>Inquiry activity</h2></div><span>{analytics?.totals.last30Days ?? 0} in last 30 days</span></div>
        <div className="analytics-summary"><div><small>Last 7 days</small><strong>{analytics?.totals.last7Days ?? '—'}</strong></div><div><small>Last 30 days</small><strong>{analytics?.totals.last30Days ?? '—'}</strong></div><div><small>All time</small><strong>{analytics?.totals.total ?? '—'}</strong></div></div>
        <div className="analytics-bars" role="img" aria-label="Daily inquiry counts for the last fourteen days">{(analytics?.daily ?? []).map((day) => { const max = Math.max(1, ...(analytics?.daily ?? []).map((item) => item.count)); return <div className="analytics-bar-column" key={day.date} title={`${day.date}: ${day.count} inquiries`}><span>{day.count || ''}</span><div><i style={{ height: `${Math.max(4, day.count / max * 100)}%` }} /></div><small>{new Date(`${day.date}T12:00:00`).toLocaleDateString('en', { day: 'numeric', month: 'short' })}</small></div> })}</div>
        <div className="analytics-statuses">{(analytics?.statuses ?? []).map((item) => <div key={item.status}><span>{item.status}</span><strong>{item.count}</strong></div>)}</div>
      </section>

      <section className="admin-panel dashboard-content-summary"><div className="admin-panel-heading"><div><span className="admin-eyebrow">PUBLIC CONTENT</span><h2>Publishing snapshot</h2></div><Link to="/admin/portfolio">Manage content ↗</Link></div><div className="dashboard-summary-line"><strong>{isLoading ? '—' : contentCounts.published}</strong><span>published records</span><span className="dashboard-summary-divider">/</span><strong>{isLoading ? '—' : contentCounts.projects + contentCounts.services}</strong><span>total managed records</span></div></section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span className="admin-eyebrow">LATEST ACTIVITY</span>
            <h2>Recent inquiries</h2>
          </div>
          <Link to="/admin/inquiries">View all ↗</Link>
        </div>

        {isLoading ? (
          <p className="admin-empty">Loading inquiries...</p>
        ) : recentInquiries.length === 0 ? (
          <div className="admin-empty">
            <span className="admin-empty-icon">✳</span>
            <h3>No inquiries yet</h3>
            <p>New project inquiries will appear here.</p>
            <Link to="/contact">Open contact form ↗</Link>
          </div>
        ) : (
          <div className="admin-recent-list">
            {recentInquiries.map((inquiry) => (
              <article className="admin-recent-item" key={inquiry.id}>
                <div>
                  <strong>{inquiry.name}</strong>
                  <span>{inquiry.projectType}</span>
                </div>
                <span className={`admin-status status-${inquiry.status}`}>
                  {inquiry.status}
                </span>
                <time dateTime={inquiry.createdAt}>
                  {formatDate(inquiry.createdAt)}
                </time>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="admin-demo-notice">
        <strong>{apiConfig.isConfigured ? 'Connected workspace' : 'Local demo workspace'}</strong>
        <p>
          {apiConfig.isConfigured ? 'Inquiries, portfolio, services and studio profile use the configured API. Workspace preferences and résumé files remain browser-local.' : 'This dashboard reads data stored in this browser. It does not represent a shared production admin system.'}
        </p>
      </div>
    </div>
  )
}

export default AdminOverviewPage
