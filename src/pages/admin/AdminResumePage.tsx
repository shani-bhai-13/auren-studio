import { useRef, useState, type ChangeEvent } from 'react'
import { preferenceRepository } from '../../database/repositories/PreferenceRepository'
import { useToast } from '../../contexts/ToastContext'
import { useResumeDocument, type ResumeDocument } from '../../hooks/useResumeDocument'
import { apiClient, apiConfig } from '../../services/api/ApiClient'

const MAX_FILE_SIZE = 5 * 1024 * 1024

function AdminResumePage() {
  const { notify } = useToast()
  const { resume, loading, setResume } = useResumeDocument()
  const [saving, setSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      notify('Please select a PDF file.', 'error')
      event.target.value = ''
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      notify('PDF must be 5 MB or smaller.', 'error')
      event.target.value = ''
      return
    }
    setSaving(true)
    try {
      let next: ResumeDocument
      if (apiConfig.isConfigured) {
        const response = await apiClient.uploadPdf<{ data: Omit<ResumeDocument, 'dataUrl'> }>('/api/admin/resume', file)
        next = { ...response.data, fileUrl: `${apiConfig.baseUrl}/api/resume/file` }
        notify('PDF résumé uploaded to the connected server.')
      } else {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read PDF.'))
          reader.onerror = () => reject(reader.error ?? new Error('Could not read PDF.'))
          reader.readAsDataURL(file)
        })
        next = { name: file.name, size: file.size, uploadedAt: new Date().toISOString(), dataUrl }
        await preferenceRepository.set('resume-document', next)
        notify('PDF résumé saved in this browser.')
      }
      setResume(next)
    } catch {
      notify(apiConfig.isConfigured ? 'Could not upload the PDF. Check the server connection and session.' : 'Could not save the PDF. Browser storage may be full.', 'error')
    } finally {
      setSaving(false)
      event.target.value = ''
    }
  }

  async function removeResume() {
    setSaving(true)
    try {
      if (apiConfig.isConfigured) { await apiClient.delete('/api/admin/resume'); notify('PDF résumé removed from the server.') }
      else { await preferenceRepository.set<ResumeDocument | null>('resume-document', null); notify('Saved PDF removed from this browser.') }
      setResume(null)
    } catch { notify('Could not remove the PDF.', 'error') }
    finally { setSaving(false) }
  }

  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="admin-eyebrow">PUBLIC CONTENT / DOCUMENTS</span><h1>Résumé manager</h1><p>Upload a PDF for the public résumé page. Maximum file size: 5 MB. {apiConfig.isConfigured ? 'Stored on the connected server.' : 'Stored locally in this browser.'}</p></div></div>
    <section className="admin-panel resume-admin-panel">
      <div className="admin-panel-heading"><div><span className="admin-eyebrow">PDF DOCUMENT</span><h2>{resume ? 'Current résumé' : 'Add your résumé'}</h2></div></div>
      {loading ? <p className="admin-empty">Loading résumé...</p> : resume ? <div className="resume-file-row"><div className="resume-file-icon">PDF</div><div className="resume-file-info"><strong>{resume.name}</strong><span>{(resume.size / 1024 / 1024).toFixed(2)} MB · Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}</span></div><a className="button button--outline button--sm" href={resume.fileUrl ? `${resume.fileUrl}?download=1` : resume.dataUrl} download={resume.name}>Download</a></div> : <p className="resume-empty-note">No PDF uploaded. The public résumé page can still display the profile details you have entered.</p>}
      <div className="resume-admin-actions">
        <input ref={inputRef} className="visually-hidden" type="file" accept="application/pdf,.pdf" onChange={(event) => void handleFile(event)} aria-label="Choose PDF résumé" />
        <button className="admin-primary-button" type="button" disabled={saving || loading} onClick={() => inputRef.current?.click()}>{saving ? 'Saving...' : resume ? 'Replace PDF résumé' : 'Upload PDF résumé'}</button>
        {resume && <button className="admin-danger-button" type="button" disabled={saving} onClick={() => void removeResume()}>Remove PDF</button>}
        <a className="admin-secondary-button" href="/resume" target="_blank" rel="noreferrer">Preview public résumé ↗</a>
      </div>
      {resume && <div className="resume-preview-wrap"><div className="resume-preview-heading"><span>PDF PREVIEW</span><a href={resume.fileUrl ? `${resume.fileUrl}?download=1` : resume.dataUrl} download={resume.name}>Download file ↗</a></div><iframe title="Résumé PDF preview" src={resume.fileUrl ?? resume.dataUrl} /> </div>}
      <p className="content-local-note">{apiConfig.isConfigured ? 'The PDF is stored in PostgreSQL for this starter setup. For larger production media libraries, move file bytes to private object storage.' : 'The PDF is stored in IndexedDB on this browser only. It is not uploaded to a server or automatically visible to visitors using another device. Include it in a workspace backup if you need to move it.'}</p>
    </section>
  </div>
}

export default AdminResumePage
