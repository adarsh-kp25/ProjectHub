import { Link } from 'react-router-dom'
import { FolderKanban } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const year = CURRENT_YEAR

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-link">
              <span className="brand-mark" aria-hidden="true">
                <FolderKanban size={18} />
              </span>
              <span>ProjectHub</span>
            </Link>
            <p className="text-muted text-sm mt-3" style={{ maxWidth: 320 }}>
              Discover. Showcase. Collaborate. A home for student projects across software, design,
              AI, hardware, research, and creative fields.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Platform</h3>
            <ul className="footer-links">
              <li>
                <Link to="/projects">Explore Projects</Link>
              </li>
              <li>
                <Link to="/teammates">Find Teammates</Link>
              </li>
              <li>
                <Link to="/projects/create">Share a Project</Link>
              </li>
              <li>
                <Link to="/teammates/create">Post Collaboration</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Account</h3>
            <ul className="footer-links">
              <li>
                <Link to="/dashboard">Dashboard</Link>
              </li>
              <li>
                <Link to="/bookmarks">Bookmarks</Link>
              </li>
              <li>
                <Link to="/notifications">Notifications</Link>
              </li>
              <li>
                <Link to="/login">Login / Sign Up</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Information</h3>
            <ul className="footer-links">
              <li>
                <Link to="/about">About ProjectHub</Link>
              </li>
              <li>
                <Link to="/contact">Contact &amp; Feedback</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {year} ProjectHub. Built for students across every field.</span>
          <span>Discover. Showcase. Collaborate.</span>
        </div>
      </div>
    </footer>
  )
}
