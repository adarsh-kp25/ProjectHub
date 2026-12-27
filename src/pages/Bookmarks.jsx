import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getBookmarkedProjects, toggleBookmark } from '../services/projectService'
import ProjectCard from '../components/ProjectCard'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

export default function Bookmarks() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const list = await getBookmarkedProjects(user.uid)
        if (active) setProjects(list)
      } catch (err) {
        if (active) setError(err.message || 'Could not load bookmarks.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [user.uid])

  const handleRemove = async (projectId) => {
    setError('')
    try {
      await toggleBookmark(user.uid, projectId)
      setProjects((prev) => prev.filter((p) => p.id !== projectId))
    } catch (err) {
      setError(err.message || 'Could not remove bookmark.')
    }
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Bookmarked Projects</h1>
            <p className="page-subtitle">Projects you saved for inspiration, study, or reference.</p>
          </div>
          <Link to="/projects" className="btn btn-secondary">
            Explore More Projects
          </Link>
        </div>

        {error && <div className="alert alert-error mb-4">{error}</div>}

        {loading ? (
          <Loading message="Loading your saved projects..." />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No bookmarked projects yet"
            description="Click the Bookmark button on any project details page to save it here."
            action={
              <Link to="/projects" className="btn btn-primary">
                Explore Projects
              </Link>
            }
          />
        ) : (
          <div className="grid-3">
            {projects.map((project) => (
              <div key={project.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <ProjectCard project={project} />
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm btn-full"
                  onClick={() => handleRemove(project.id)}
                >
                  <Trash2 size={14} />
                  Remove Bookmark
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
