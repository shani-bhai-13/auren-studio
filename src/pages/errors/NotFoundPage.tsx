
import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <span className="section-kicker">ERROR / 404</span>

      <h1>
        This page
        <span> doesn't exist.</span>
      </h1>

      <p>
        The page you're looking for may have moved or no longer exists.
      </p>

      <Link className="button button--primary button--md" to="/">
        Back to homepage <span aria-hidden="true">↗</span>
      </Link>
    </main>
  )
}

export default NotFoundPage
