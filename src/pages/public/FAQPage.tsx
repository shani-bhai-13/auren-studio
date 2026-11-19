
import { useState } from 'react'
import PageHero from '../../components/shared/PageHero'
import Container from '../../components/layout/Container'

const questions = [
  {
    category: 'GENERAL',
    question: 'What is AUREN Studio?',
    answer:
      'AUREN Studio is a fictional digital product and creative engineering studio created as a portfolio concept. Its website demonstrates a premium studio experience, product thinking, and frontend engineering capabilities.',
  },
  {
    category: 'SERVICES',
    question: 'What kind of projects does the studio focus on?',
    answer:
      'The concept focuses on frontend development, UI/UX design, creative websites, responsive interfaces and interactive web experiences.',
  },
  {
    category: 'PROCESS',
    question: 'How does a typical project work?',
    answer:
      'The proposed process moves through discovery, definition, design and development, then refinement and delivery. The exact workflow would depend on project requirements.',
  },
  {
    category: 'TECHNOLOGY',
    question: 'Which technologies are part of the toolkit?',
    answer:
      'The showcased toolkit is frontend-first: React, TypeScript, JavaScript, modern CSS, responsive design, accessibility and motion. No paid backend is required for the showcase experience.',
  },
  {
    category: 'PROJECTS',
    question: 'Are the projects shown on this website real client projects?',
    answer:
      'No. NOVA, PULSE, and ATELIER are concept projects created to demonstrate design and engineering approaches. They are not presented as paid client engagements or commercial products.',
  },
  {
    category: 'CONTACT',
    question: 'How can I discuss a project?',
    answer:
      'The contact page provides an inquiry form that prepares an email in the visitor’s email application. This portfolio demo does not have a connected server-side inquiry system.',
  },
]

function FAQPage() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(0)

  return (
    <>
      <PageHero
        index="07"
        eyebrow="A FEW ANSWERS"
        title="Questions,"
        accent="clarified."
        description="A little more context about the studio concept, its approach, and the work presented across this experience."
      />

      <section className="faq-page-section">
        <Container>
          <div className="faq-layout">
            <div className="faq-intro">
              <span className="section-label">FREQUENTLY ASKED</span>
              <h2>
                The details
                <span className="editorial-text"> matter.</span>
              </h2>
              <p>
                Can't find what you're looking for? Get in touch
                and start a conversation.
              </p>
              <a className="text-link" href="/contact">
                Contact the studio <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="faq-list">
              {questions.map((item, index) => {
                const isOpen = openQuestion === index
                const panelId = `faq-answer-${index}`

                return (
                  <article className="faq-item" key={item.question}>
                    <button
                      type="button"
                      className="faq-question"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() =>
                        setOpenQuestion(isOpen ? null : index)
                      }
                    >
                      <span className="faq-question-content">
                        <span className="faq-category">
                          {item.category}
                        </span>
                        <span className="faq-question-title">
                          {item.question}
                        </span>
                      </span>
                      <span className="faq-toggle" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="faq-answer" id={panelId}>
                        <p>{item.answer}</p>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}

export default FAQPage
