
type PagePlaceholderProps = {
  title: string
  description: string
}

function PagePlaceholder({
  title,
  description,
}: PagePlaceholderProps) {
  return (
    <section className="page-placeholder">
      <div className="container">
        <span className="section-kicker">
          AUREN STUDIO / IN PROGRESS
        </span>

        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  )
}

export default PagePlaceholder
