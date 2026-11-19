import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { contactService, type StudioContact } from '../../services/contacts/ContactService'
import { apiConfig } from '../../services/api/ApiClient'

function AdminContactsPage() {
  const [contacts, setContacts] = useState<StudioContact[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    contactService.getAll().then((items) => {
      if (active) setContacts(items)
    }).catch(() => {
      if (active) setError('Contacts could not be loaded from the connected workspace.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return contacts.filter((contact) => !query || `${contact.name} ${contact.email} ${contact.company}`.toLowerCase().includes(query))
  }, [contacts, search])

  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="admin-eyebrow">WORKSPACE / RELATIONSHIPS</span><h1>Contacts</h1><p>A deduplicated contact book built from submitted project inquiries.</p></div><span className="admin-count-chip">{filteredContacts.length} contacts</span></div>
    <section className="admin-panel">
      <label className="content-search"><input type="search" placeholder="Search name, email or company..." value={search} onChange={(event) => setSearch(event.target.value)} /><span>{filteredContacts.length} results</span></label>
      {error && <p className="admin-error">{error}</p>}
      {loading ? <p className="admin-empty">Loading contacts...</p> : filteredContacts.length === 0 ? <div className="admin-empty"><h3>No contacts yet</h3><p>Contacts will be created automatically when someone submits the contact form.</p><Link to="/contact">View contact page ↗</Link></div> : <div className="contact-directory">
        {filteredContacts.map((contact) => <article className="contact-directory-item" key={contact.email}>
          <span className="inquiry-avatar">{contact.name.trim().charAt(0).toUpperCase()}</span>
          <div className="contact-directory-main"><strong>{contact.name}</strong><a href={`mailto:${contact.email}`}>{contact.email}</a><small>{contact.company || 'Independent contact'} · {contact.count} {contact.count === 1 ? 'inquiry' : 'inquiries'}</small></div>
          <div className="contact-directory-meta"><span>LAST CONTACT</span><time dateTime={contact.latest}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(contact.latest))}</time></div>
        </article>)}
      </div>}
    </section>
    <div className="admin-demo-notice"><strong>Contact source</strong><p>{apiConfig.isConfigured ? 'This directory is aggregated on the server from inquiry records. It does not import contacts from email or other services.' : 'This directory is generated from local inquiry records. It does not import contacts from email or other services.'}</p></div>
  </div>
}
export default AdminContactsPage
