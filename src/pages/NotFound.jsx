import { Link } from 'react-router-dom'
import { Home, SearchX } from 'lucide-react'

export default function NotFound() {
  return (
    <section className="page-section">
      <div className="container-narrow">
        <div className="empty-state" style={{ padding: '64px 24px' }}>
          <div className="empty-state-icon" aria-hidden="true">
            <SearchX size={28} />
          </div>
          <h1 style={{ fontSize: '2.5rem' }}>404</h1>
          <h2 style={{ fontSize: '1.3rem' }}>Page Not Found</h2>
          <p>
            The page you are looking for does not exist or may have been moved. Let&apos;s get you
            back to exploring student projects.
          </p>
          <div className="flex-row flex-wrap mt-2">
            <Link to="/" className="btn btn-primary">
              <Home size={16} />
              Return Home
            </Link>
            <Link to="/projects" className="btn btn-secondary">
              Explore Projects
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
