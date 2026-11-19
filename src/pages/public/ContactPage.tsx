
import { useState, type FormEvent } from 'react'
import Container from '../../components/layout/Container'
import PageHero from '../../components/shared/PageHero'
import { inquiryService } from '../../services/inquiries/InquiryService'
import { useSiteProfile } from '../../hooks/useSiteProfile'

type ContactForm = {
  name: string
  email: string
  company: string
  projectType: string
  budget: string
  message: string
}

const initialForm: ContactForm = {
  name: '',
  email: '',
  company: '',
  projectType: '',
  budget: '',
  message: '',
}

function ContactPage() {
  const [form, setForm] = useState<ContactForm>(initialForm)
  const profile = useSiteProfile()
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const updateField = (field: keyof ContactForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (form.message.trim().length < 20) {
      setError('Please provide at least 20 characters about your project.')
      return
    }

    setIsSubmitting(true)

    try {
      await inquiryService.create(form)
      setIsSubmitted(true)
      setForm(initialForm)
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <PageHero
        index="06"
        eyebrow="START A CONVERSATION"
        title="Have an idea?"
        accent="Let's build it."
        description="Tell us what you're working on, what you're trying to solve, and where you want to go. Every meaningful project starts with a conversation."
      />

      <section className="contact-page-section">
        <Container>
          <div className="contact-page-grid">
            <aside className="contact-information">
              <span className="section-label">GET IN TOUCH</span>
              <h2>
                Good work begins with
                <span className="editorial-text"> a good conversation.</span>
              </h2>
              <p>
                Share a little about your idea. Your inquiry is saved locally in this browser for this portfolio demonstration.
              </p>

              <div className="contact-detail">
                <span className="contact-detail-label">EMAIL</span>
                <a href={`mailto:${profile.contactEmail}`}>
                  {profile.contactEmail}
                </a>
              </div>

              {profile.phone && <div className="contact-detail"><span className="contact-detail-label">PHONE</span><a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}>{profile.phone}</a></div>}
              {profile.location && <div className="contact-detail"><span className="contact-detail-label">LOCATION</span><span>{profile.location}</span></div>}

              <div className="contact-detail">
                <span className="contact-detail-label">PROJECTS</span>
                <span>Digital products · Web experiences · Engineering</span>
              </div>

              <div className="contact-note">
                <span className="contact-note-mark" aria-hidden="true">✳</span>
                <p>
                  AUREN Studio is a portfolio concept. Inquiries submitted here are stored locally and are not delivered to a real business.
                </p>
              </div>
            </aside>

            <div className="contact-form-wrapper">
              {isSubmitted ? (
                <div className="contact-success" role="status">
                  <span className="success-symbol" aria-hidden="true">✓</span>
                  <span className="section-label">INQUIRY SAVED</span>
                  <h2>Thank you for sharing your idea.</h2>
                  <p>
                    Your inquiry has been saved in this browser's local database. It is available in the demo Admin Dashboard on this device.
                  </p>
                  <button
                    type="button"
                    className="contact-submit"
                    onClick={() => setIsSubmitted(false)}
                  >
                    Submit another inquiry
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
              ) : (
                <form className="contact-form" onSubmit={handleSubmit}>
                  <div className="form-heading">
                    <span className="section-label">PROJECT INQUIRY</span>
                    <span className="form-required">* Required fields</span>
                  </div>

                  <div className="form-row">
                    <label className="form-field">
                      <span>Your name *</span>
                      <input
                        type="text"
                        maxLength={100}
                        autoComplete="name"
                        placeholder="e.g. Alex Morgan"
                        value={form.name}
                        onChange={(event) =>
                          updateField('name', event.target.value)
                        }
                        required
                      />
                    </label>

                    <label className="form-field">
                      <span>Email address *</span>
                      <input
                        type="email"
                        maxLength={254}
                        autoComplete="email"
                        placeholder="alex@company.com"
                        value={form.email}
                        onChange={(event) =>
                          updateField('email', event.target.value)
                        }
                        required
                      />
                    </label>
                  </div>

                  <label className="form-field">
                    <span>Company or organization</span>
                    <input
                      type="text"
                      maxLength={120}
                      autoComplete="organization"
                      placeholder="Your company"
                      value={form.company}
                      onChange={(event) =>
                        updateField('company', event.target.value)
                      }
                    />
                  </label>

                  <div className="form-row">
                    <label className="form-field">
                      <span>Project type *</span>
                      <select
                        value={form.projectType}
                        onChange={(event) =>
                          updateField('projectType', event.target.value)
                        }
                        required
                      >
                        <option value="">Select a service</option>
                        <option value="Digital product development">
                          Digital product development
                        </option>
                        <option value="Frontend engineering">
                          Frontend engineering
                        </option>
                        <option value="Creative web & brand">
                          Creative web & brand
                        </option>
                        <option value="UI/UX design">UI/UX design</option>
                        <option value="Other">Something else</option>
                      </select>
                    </label>

                    <label className="form-field">
                      <span>Estimated budget</span>
                      <select
                        value={form.budget}
                        onChange={(event) =>
                          updateField('budget', event.target.value)
                        }
                      >
                        <option value="">Select a range</option>
                        <option value="Under $1,000">Under $1,000</option>
                        <option value="$1,000 – $3,000">$1,000 – $3,000</option>
                        <option value="$3,000 – $5,000">$3,000 – $5,000</option>
                        <option value="$5,000 – $10,000">$5,000 – $10,000</option>
                        <option value="$10,000+">$10,000+</option>
                        <option value="Not decided">Not decided yet</option>
                      </select>
                    </label>
                  </div>

                  <label className="form-field">
                    <span>Tell us about your project *</span>
                    <textarea
                      rows={6}
                      minLength={20}
                      maxLength={5000}
                      placeholder="What are you looking to build? What problem should it solve?"
                      value={form.message}
                      onChange={(event) =>
                        updateField('message', event.target.value)
                      }
                      required
                    />
                  </label>

                  {error && (
                    <p className="form-error" role="alert">{error}</p>
                  )}
                  <p className="form-disclaimer">{form.message.length}/5000 characters · Minimum 20 characters</p>

                  <button
                    type="submit"
                    className="contact-submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Saving inquiry...' : 'Submit project inquiry'}
                    <span aria-hidden="true">↗</span>
                  </button>

                  <p className="form-disclaimer">
                    Demo mode: your inquiry is stored locally in this
                    browser. It is not sent to a remote server.
                  </p>
                </form>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}

export default ContactPage
