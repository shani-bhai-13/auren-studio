import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { contentService } from '../../services/content/ContentService'
import type { ContentInput, ContentKind, ContentRecord } from '../../types/content'
import { useToast } from '../../contexts/ToastContext'
import { apiConfig } from '../../services/api/ApiClient'

type Props = { kind: ContentKind }
const emptyForm: ContentInput = { kind: 'portfolio', title: '', slug: '', summary: '', category: '', technologies: [], url: '', imageUrl: '', isPublished: false, isFeatured: false }

function AdminContentPage({ kind }: Props) {
  const { notify } = useToast()
  const [records, setRecords] = useState<ContentRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState<ContentInput>({ ...emptyForm, kind })
  const [isSaving, setIsSaving] = useState(false)
  const title = kind === 'portfolio' ? 'Portfolio' : 'Services'

  async function load() {
    try { setRecords(await contentService.getAll(kind)) }
    catch { notify(`Could not load ${title.toLowerCase()} records.`, 'error') }
    finally { setIsLoading(false) }
  }
  useEffect(() => { void load() }, [kind])

  const filtered = useMemo(() => records.filter((record) => `${record.title} ${record.summary} ${record.category}`.toLowerCase().includes(query.toLowerCase())), [records, query])
  const update = (field: keyof ContentInput, value: string | boolean | string[]) => setForm((current) => ({ ...current, [field]: value }))
  function beginCreate() { setEditing(null); setForm({ ...emptyForm, kind }); }
  function beginEdit(record: ContentRecord) {
    setEditing(record.id)
    setForm({ kind, title: record.title, slug: record.slug, summary: record.summary, category: record.category, technologies: record.technologies, url: record.url, imageUrl: record.imageUrl ?? '', isPublished: record.isPublished, isFeatured: record.isFeatured })
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.title.trim() || !form.slug.trim() || !form.summary.trim()) { notify('Title, slug and summary are required.', 'error'); return }
    setIsSaving(true)
    try {
      const imageUrl = form.imageUrl?.trim() ?? ''
      if (imageUrl && !/^https?:\/\//i.test(imageUrl)) { notify('Image URL must start with https:// or http://.', 'error'); setIsSaving(false); return }
      await contentService.save({ ...form, imageUrl, title: form.title.trim(), slug: form.slug.trim().toLowerCase().replace(/\s+/g, '-'), summary: form.summary.trim() }, editing ?? undefined)
      setEditing(null); beginCreate(); await load(); notify(`${title.slice(0, -1)} ${editing ? 'updated' : 'created'}.`)
    } catch { notify(`Could not save ${title.toLowerCase()} record.`, 'error') }
    finally { setIsSaving(false) }
  }
  async function handleDelete(record: ContentRecord) {
    if (!window.confirm(`Delete “${record.title}”? This cannot be undone.`)) return
    try { await contentService.remove(kind, record.id); await load(); notify('Record deleted.') }
    catch { notify('Could not delete this record.', 'error') }
  }
  async function togglePublish(record: ContentRecord) {
    const input: ContentInput = { kind, title: record.title, slug: record.slug, summary: record.summary, category: record.category, technologies: record.technologies, url: record.url, imageUrl: record.imageUrl ?? '', isPublished: !record.isPublished, isFeatured: record.isFeatured }
    try { await contentService.save(input, record.id); await load(); notify(apiConfig.isConfigured ? (input.isPublished ? 'Record published.' : 'Record moved to draft.') : (input.isPublished ? 'Record published locally.' : 'Record moved to draft.')) }
    catch { notify('Could not update publishing status.', 'error') }
  }

  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="admin-eyebrow">CONTENT / MANAGEMENT</span><h1>{title}</h1><p>Manage your {kind === 'portfolio' ? 'work showcase entries' : 'studio service catalogue'} in {apiConfig.isConfigured ? 'the connected workspace' : 'this browser'}.</p></div><button className="admin-primary-button" type="button" onClick={beginCreate}>＋ Add {kind === 'portfolio' ? 'project' : 'service'}</button></div>
    <div className="content-manager-layout">
      <section className="admin-panel content-list-panel">
        <div className="content-search"><input aria-label={`Search ${title}`} placeholder={`Search ${title.toLowerCase()}...`} value={query} onChange={(event) => setQuery(event.target.value)} /><span>{filtered.length} records</span></div>
        {isLoading ? <p className="admin-empty">Loading records...</p> : filtered.length === 0 ? <div className="admin-empty"><span className="admin-empty-icon">＋</span><h3>No {title.toLowerCase()} yet</h3><p>Create your first record using the button above.</p></div> : <div className="content-record-list">{filtered.map((record) => <article className={`content-record${editing === record.id ? ' is-editing' : ''}`} key={record.id}><div className="content-record-top"><div><span className="admin-eyebrow">{record.category || 'UNCATEGORIZED'}</span><h3>{record.title}</h3></div><span className={`admin-status ${record.isPublished ? 'status-accepted' : 'status-archived'}`}>{record.isPublished ? 'Published' : 'Draft'}</span></div><p>{record.summary}</p><div className="content-record-actions"><button className="admin-secondary-button" type="button" onClick={() => beginEdit(record)}>Edit</button><button className="admin-secondary-button" type="button" onClick={() => void togglePublish(record)}>{record.isPublished ? 'Unpublish' : 'Publish'}</button><button className="admin-danger-button" type="button" onClick={() => void handleDelete(record)}>Delete</button></div></article>)}</div>}
      </section>
      <section className="admin-panel content-editor-panel">
        <div className="admin-panel-heading"><div><span className="admin-eyebrow">{editing ? 'UPDATE ENTRY' : 'NEW ENTRY'}</span><h2>{editing ? 'Edit record' : 'Create record'}</h2></div>{editing && <button type="button" className="inquiry-close" onClick={beginCreate} aria-label="Cancel editing">×</button>}</div>
        <form className="content-editor-form" onSubmit={(event) => void handleSubmit(event)}>
          <label>Title<input required value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Brand identity system" /></label>
          <label>Slug<input required value={form.slug} onChange={(event) => update('slug', event.target.value)} placeholder="brand-identity-system" /></label>
          <label>Category<input value={form.category} onChange={(event) => update('category', event.target.value)} placeholder="Design / Development" /></label>
          <label>Short summary<textarea required rows={4} value={form.summary} onChange={(event) => update('summary', event.target.value)} placeholder="Describe this entry clearly..." /></label>
          <label>Technologies / tags<input value={form.technologies.join(', ')} onChange={(event) => update('technologies', event.target.value.split(',').map((item) => item.trim()).filter(Boolean))} placeholder="React, TypeScript, UI Design" /></label>
          <label>Image URL<input type="url" value={form.imageUrl ?? ''} onChange={(event) => update('imageUrl', event.target.value)} placeholder="https://images.example.com/project.jpg" /></label>
          {form.imageUrl && /^https?:\/\//i.test(form.imageUrl) && <div className="content-image-preview"><img src={form.imageUrl} alt="Content preview" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} /><span>Image preview</span></div>}
          <label>External URL<input type="url" value={form.url} onChange={(event) => update('url', event.target.value)} placeholder="https://..." /></label>
          <div className="content-checks"><label><input type="checkbox" checked={form.isPublished} onChange={(event) => update('isPublished', event.target.checked)} /> Published</label><label><input type="checkbox" checked={form.isFeatured} onChange={(event) => update('isFeatured', event.target.checked)} /> Featured</label></div>
          <button className="admin-primary-button" type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : editing ? 'Save changes' : 'Create entry'}</button>
        </form>
        <p className="content-local-note">Published entries appear on the public website. Use a publicly accessible HTTPS image URL for visual previews. When an API URL is configured, records are shared through the server; otherwise they remain local to this browser.</p>
      </section>
    </div>
  </div>
}
export default AdminContentPage
