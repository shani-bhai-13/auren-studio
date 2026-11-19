
import { useEffect, useMemo, useState } from 'react'
import { inquiryService } from '../../services/inquiries/InquiryService'
import type { Inquiry, InquiryStatus, InquiryPriority } from '../../types/inquiry'
import { apiConfig } from '../../services/api/ApiClient'

const statusOptions: InquiryStatus[] = [
  'new',
  'reviewing',
  'accepted',
  'completed',
  'archived',
]

function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notesDraft, setNotesDraft] = useState('')
  const [priorityDraft, setPriorityDraft] = useState<InquiryPriority>('normal')
  const [isSavingDetails, setIsSavingDetails] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const pageSize = 50
  const [bulkStatus, setBulkStatus] = useState<InquiryStatus>('reviewing')
  const [isBulkUpdating, setIsBulkUpdating] = useState(false)

  async function loadInquiries() {
    setIsLoading(true)
    setError('')

    try {
      const result = await inquiryService.getPage({ page, limit: pageSize, search, status: statusFilter === 'all' ? undefined : statusFilter, priority: priorityFilter === 'all' ? undefined : priorityFilter })
      setInquiries(result.data)
      setTotalCount(result.total)

      const refreshed = selectedInquiry
        ? result.data.find((item) => item.id === selectedInquiry.id) ?? null
        : null
      setSelectedInquiry(refreshed)
      if (refreshed) {
        setNotesDraft(refreshed.internalNotes ?? '')
        setPriorityDraft(refreshed.priority ?? 'normal')
      }
    } catch {
      setError(apiConfig.isConfigured ? 'Could not load inquiries from the API. Check your server session and connection.' : 'Could not load inquiries from the local database.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadInquiries()
  }, [page, search, statusFilter, priorityFilter])

  const filteredInquiries = useMemo(() => inquiries, [inquiries])

  const toggleSelected = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const toggleAllFiltered = () => {
    const filteredIds = filteredInquiries.map((item) => item.id)
    const allSelected = filteredIds.length > 0 && filteredIds.every((id) => selectedIds.includes(id))
    setSelectedIds((current) =>
      allSelected
        ? current.filter((id) => !filteredIds.includes(id))
        : Array.from(new Set([...current, ...filteredIds])),
    )
  }

  async function handleBulkStatusUpdate() {
    if (selectedIds.length === 0) return
    setIsBulkUpdating(true)
    setError('')
    try {
      await Promise.all(selectedIds.map((id) => inquiryService.updateStatus(id, bulkStatus)))
      setSelectedIds([])
      await loadInquiries()
    } catch {
      setError('Some inquiries could not be updated. Refresh the list and try again.')
    } finally {
      setIsBulkUpdating(false)
    }
  }

  const exportCsv = async () => {
    if (apiConfig.isConfigured) {
      try {
        const query = new URLSearchParams()
        if (statusFilter !== 'all') query.set('status', statusFilter)
        if (priorityFilter !== 'all') query.set('priority', priorityFilter)
        if (search.trim()) query.set('search', search.trim())
        const response = await fetch(`${apiConfig.baseUrl}/api/admin/inquiries/export.csv${query.size ? `?${query}` : ''}`, { credentials: 'include', headers: { Accept: 'text/csv' } })
        if (!response.ok) {
          const payload = await response.json().catch(() => null) as { message?: string } | null
          throw new Error(payload?.message ?? `Export failed (${response.status}).`)
        }
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = `auren-inquiries-${new Date().toISOString().slice(0, 10)}.csv`
        anchor.click()
        URL.revokeObjectURL(url)
        return
      } catch (exportError) {
        setError(exportError instanceof Error ? exportError.message : 'Could not export server inquiries.')
        return
      }
    }
    const columns = ['Name', 'Email', 'Company', 'Project Type', 'Budget', 'Status', 'Priority', 'Message', 'Internal Notes', 'Created At']
    const rows = filteredInquiries.map((item) => [item.name, item.email, item.company, item.projectType, item.budget, item.status, item.priority ?? 'normal', item.message, item.internalNotes ?? '', item.createdAt])
    const csv = [columns, ...rows].map((row) => row.map((value) => `\"${String(value ?? '').replace(/\"/g, '\"\"')}\"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `auren-inquiries-${new Date().toISOString().slice(0, 10)}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }


  const formatDate = (value: string) =>
    new Intl.DateTimeFormat('en', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value))

  async function handleStatusChange(
    id: string,
    status: InquiryStatus,
  ) {
    try {
      await inquiryService.updateStatus(id, status)
      await loadInquiries()
    } catch {
      setError('Could not update inquiry status.')
    }
  }

  async function handleSaveDetails() {
    if (!selectedInquiry) return
    setIsSavingDetails(true)
    try {
      await inquiryService.updateDetails(selectedInquiry.id, { priority: priorityDraft, internalNotes: notesDraft })
      await loadInquiries()
    } catch { setError('Could not save priority and internal notes.') }
    finally { setIsSavingDetails(false) }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this inquiry?',
    )

    if (!confirmed) return

    try {
      await inquiryService.delete(id)
      setSelectedInquiry(null)
      await loadInquiries()
    } catch {
      setError('Could not delete this inquiry.')
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">WORKSPACE / COMMUNICATION</span>
          <h1>Inquiries</h1>
          <p>{apiConfig.isConfigured ? 'Review and manage project inquiries stored on the connected server.' : 'Review and manage project inquiries saved in this browser.'}</p>
        </div>

        <div className="admin-heading-actions">
          <button type="button" className="admin-secondary-button" onClick={() => void exportCsv()} disabled={filteredInquiries.length === 0}>↓ Export visible CSV</button>
          <button type="button" className="admin-secondary-button" onClick={() => void loadInquiries()}>↻ Refresh</button>
        </div>
      </div>

      <div className="inquiry-toolbar">
        <label className="inquiry-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search name, email, company..."
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); setSelectedIds([]) }}
            aria-label="Search inquiries"
          />
        </label>

        <label className="inquiry-filter">
          <span className="visually-hidden">Filter by status</span>
          <select
            value={statusFilter}
            onChange={(event) => { setStatusFilter(event.target.value); setPage(1); setSelectedIds([]) }}
          >
            <option value="all">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </label>

        <label className="inquiry-filter">
          <span className="visually-hidden">Filter by priority</span>
          <select value={priorityFilter} onChange={(event) => { setPriorityFilter(event.target.value); setPage(1); setSelectedIds([]) }}>
            <option value="all">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
        </label>
      </div>

      {error && <p className="admin-error">{error}</p>}

      <div className="inquiry-bulk-toolbar">
        <label className="inquiry-select-all">
          <input
            type="checkbox"
            checked={filteredInquiries.length > 0 && filteredInquiries.every((item) => selectedIds.includes(item.id))}
            onChange={toggleAllFiltered}
            disabled={filteredInquiries.length === 0}
          />
          Select all visible
        </label>
        <span>{selectedIds.length} selected</span>
        <select
          aria-label="Bulk status to apply"
          value={bulkStatus}
          onChange={(event) => setBulkStatus(event.target.value as InquiryStatus)}
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
          ))}
        </select>
        <button
          type="button"
          className="admin-secondary-button"
          onClick={() => void handleBulkStatusUpdate()}
          disabled={selectedIds.length === 0 || isBulkUpdating}
        >
          {isBulkUpdating ? 'Updating…' : 'Apply to selected'}
        </button>
        {selectedIds.length > 0 && (
          <button type="button" className="inquiry-clear-selection" onClick={() => setSelectedIds([])}>Clear</button>
        )}
      </div>

      <div className="inquiry-workspace">
        <section className="admin-panel inquiry-table-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-eyebrow">INCOMING PROJECTS</span>
              <h2>All inquiries <span>({totalCount})</span></h2>
            </div>
          </div>

          {isLoading ? (
            <p className="admin-empty">Loading inquiries...</p>
          ) : filteredInquiries.length === 0 ? (
            <div className="admin-empty">
              <span className="admin-empty-icon">⌕</span>
              <h3>No matching inquiries</h3>
              <p>Try another search or change the status filter.</p>
            </div>
          ) : (
            <div className="inquiry-list">
              {filteredInquiries.map((inquiry) => (
                <div className="inquiry-list-row" key={inquiry.id}>
                  <input
                    className="inquiry-row-checkbox"
                    type="checkbox"
                    checked={selectedIds.includes(inquiry.id)}
                    onChange={() => toggleSelected(inquiry.id)}
                    aria-label={`Select inquiry from ${inquiry.name}`}
                  />
                  <button
                    type="button"
                    className={`inquiry-list-item ${
                      selectedInquiry?.id === inquiry.id ? 'is-selected' : ''
                    }`}
                    onClick={() => { setSelectedInquiry(inquiry); setNotesDraft(inquiry.internalNotes ?? ''); setPriorityDraft(inquiry.priority ?? 'normal') }}
                  >
                    <span className="inquiry-avatar">
                      {inquiry.name.trim().charAt(0).toUpperCase()}
                    </span>
                    <span className="inquiry-list-main">
                      <strong>{inquiry.name}</strong>
                      <span>{inquiry.projectType}</span>
                      <small>{inquiry.email}</small>
                    </span>
                    <span className={`admin-status status-${inquiry.status}`}>
                      {inquiry.status}
                    </span>
                    {(inquiry.priority === 'high' || inquiry.priority === 'urgent') && <span className={`inquiry-priority priority-${inquiry.priority}`}>{inquiry.priority}</span>}
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="activity-pagination inquiry-pagination"><button type="button" className="admin-secondary-button" disabled={page <= 1 || isLoading} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><span>Page {page} of {Math.max(1, Math.ceil(totalCount / pageSize))} · {filteredInquiries.length} shown</span><button type="button" className="admin-secondary-button" disabled={isLoading || page * pageSize >= totalCount} onClick={() => setPage((value) => value + 1)}>Next</button></div>
        </section>

        <aside className="admin-panel inquiry-detail-panel">
          {selectedInquiry ? (
            <>
              <div className="admin-panel-heading">
                <div>
                  <span className="admin-eyebrow">INQUIRY DETAILS</span>
                  <h2>Project request</h2>
                </div>
                <button
                  type="button"
                  className="inquiry-close"
                  onClick={() => setSelectedInquiry(null)}
                  aria-label="Close inquiry details"
                >
                  ×
                </button>
              </div>

              <div className="inquiry-detail-person">
                <span className="inquiry-avatar inquiry-avatar-large">
                  {selectedInquiry.name.charAt(0).toUpperCase()}
                </span>
                <div>
                  <h3>{selectedInquiry.name}</h3>
                  <a href={`mailto:${selectedInquiry.email}`}>
                    {selectedInquiry.email}
                  </a>
                </div>
              </div>

              <div className="inquiry-detail-fields">
                <div>
                  <span>COMPANY</span>
                  <strong>{selectedInquiry.company || 'Not provided'}</strong>
                </div>
                <div>
                  <span>PROJECT TYPE</span>
                  <strong>{selectedInquiry.projectType}</strong>
                </div>
                <div>
                  <span>ESTIMATED BUDGET</span>
                  <strong>{selectedInquiry.budget || 'Not specified'}</strong>
                </div>
                <div>
                  <span>SUBMITTED</span>
                  <strong>{formatDate(selectedInquiry.createdAt)}</strong>
                </div>
              </div>

              <div className="inquiry-message">
                <span>PROJECT DESCRIPTION</span>
                <p>{selectedInquiry.message}</p>
              </div>

              <label className="inquiry-status-control">
                <span>UPDATE STATUS</span>
                <select
                  value={selectedInquiry.status}
                  onChange={(event) =>
                    void handleStatusChange(
                      selectedInquiry.id,
                      event.target.value as InquiryStatus,
                    )
                  }
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="inquiry-internal-controls">
                <label className="inquiry-status-control">
                  <span>INTERNAL PRIORITY</span>
                  <select value={priorityDraft} onChange={(event) => setPriorityDraft(event.target.value as InquiryPriority)}>
                    <option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option>
                  </select>
                </label>
                <label className="inquiry-status-control">
                  <span>PRIVATE TEAM NOTES (NOT SENT TO CLIENT)</span>
                  <textarea rows={4} maxLength={5000} value={notesDraft} onChange={(event) => setNotesDraft(event.target.value)} placeholder="Add context, next steps, or follow-up notes..." />
                  <small>{notesDraft.length}/5000 characters</small>
                </label>
                <button type="button" className="admin-secondary-button" onClick={() => void handleSaveDetails()} disabled={isSavingDetails}>{isSavingDetails ? 'Saving...' : 'Save priority & notes'}</button>
              </div>

              <div className="inquiry-detail-actions">
                <a
                  className="admin-primary-button"
                  href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                    `Regarding your ${selectedInquiry.projectType} inquiry`,
                  )}`}
                >
                  Reply by email ↗
                </a>

                <button
                  type="button"
                  className="admin-danger-button"
                  onClick={() => void handleDelete(selectedInquiry.id)}
                >
                  Delete inquiry
                </button>
              </div>
            </>
          ) : (
            <div className="admin-empty inquiry-detail-empty">
              <span className="admin-empty-icon">↖</span>
              <h3>Select an inquiry</h3>
              <p>Choose an inquiry from the list to view its details.</p>
            </div>
          )}
        </aside>
      </div>

      <div className="admin-demo-notice">
        <strong>Data storage notice</strong>
        <p>
          {apiConfig.isConfigured ? 'Inquiries are stored in the connected PostgreSQL database. Use database backups and access controls to protect them.' : 'Inquiries are stored locally in IndexedDB. Clearing browser site data or using another device will not preserve these records.'}
        </p>
      </div>
    </div>
  )
}

export default AdminInquiriesPage
