import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Code2,
  Edit3,
  ExternalLink,
  Layers,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  deleteProject,
  getProjectById,
  getUserBookmarkIds,
  toggleBookmark,
} from '../services/projectService'
import { PROJECT_STATUSES, getCategoryStyle } from '../constants/projectOptions'
import { formatDate, isValidHttpUrl } from '../utils/validators'
import Avatar from '../components/Avatar'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

export default function ProjectDetails() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookmarked, setBookmarked] = useState(false)
  const [bookmarkBusy, setBookmarkBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getProjectById(projectId)
        if (!active) return
        setProject(data)
        if (data && user?.uid) {
          const ids = await getUserBookmarkIds(user.uid)
          if (active) setBookmarked(ids.includes(data.id))
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load project details.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [projectId, user?.uid])

  const isOwner = Boolean(project && user?.uid && project.ownerId === user.uid)

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/projects/${projectId}` } } })
      return
    }
    setBookmarkBusy(true)
    setFeedback('')
    try {
      const next = await toggleBookmark(user.uid, project.id)
      setBookmarked(next)
      setFeedback(next ? 'Project saved to your bookmarks.' : 'Removed from your bookmarks.')
    } catch (err) {
      setError(err.message || 'Could not update bookmark.')
    } finally {
      setBookmarkBusy(false)
    }
  }

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${project.title}"? This action cannot be undone.`
    )
    if (!confirmed) return
    setDeleting(true)
    try {
      await deleteProject(project.id, user.uid)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Failed to delete project.')
      setDeleting(false)
    }
  }

  if (loading) return <Loading message="Loading project details..." />

  if (!project) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            icon={Layers}
            title="Project not found"
            description="This project may have been removed or the link may be incorrect."
            action={
              <Link to="/projects" className="btn btn-primary">
                Back to Explore Projects
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  const catStyle = getCategoryStyle(project.category)
  const statusLabel =
    PROJECT_STATUSES.find((s) => s.value === project.status)?.label || project.status || 'Completed'
  const validGithub = project.githubUrl && isValidHttpUrl(project.githubUrl)
  const validDemo = project.liveDemoUrl && isValidHttpUrl(project.liveDemoUrl)

  return (
    <section className="page-section">
      <div className="container">
        <Link to="/projects" className="btn btn-ghost btn-sm mb-4">
          <ArrowLeft size={16} />
          Back to Explore Projects
        </Link>

        {error && <div className="alert alert-error mb-4">{error}</div>}
        {feedback && <div className="alert alert-success mb-4">{feedback}</div>}

        <div className="detail-layout">
          <div>
            {project.coverImage ? (
              <img
                src={project.coverImage}
                alt={`${project.title} cover`}
                className="detail-cover"
              />
            ) : (
              <div
                className="project-card-placeholder"
                style={{ height: 280, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}
              >
                <Layers size={42} />
                <span>{project.category}</span>
              </div>
            )}

            <div className="card mt-6">
              <div className="flex-row flex-wrap mb-2">
                <span
                  className="badge"
                  style={{
                    backgroundColor: catStyle.bg,
                    color: catStyle.text,
                    borderColor: catStyle.border,
                  }}
                >
                  {project.category}
                </span>
                <span className="badge badge-neutral">{statusLabel}</span>
                {project.isDemo && <span className="badge badge-warning">Sample Demo Data</span>}
              </div>

              <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.2rem)' }}>{project.title}</h1>
              <p className="text-muted mt-2" style={{ fontSize: '1.05rem' }}>
                {project.shortDescription}
              </p>

              <div className="flex-row mt-4 text-sm text-muted">
                <Calendar size={15} />
                <span>Published {formatDate(project.createdAt)}</span>
              </div>

              <div className="detail-block">
                <h2>About This Project</h2>
                <p className="detail-text">{project.fullDescription}</p>
              </div>

              {project.problemStatement && (
                <div className="detail-block">
                  <h2>Problem Statement</h2>
                  <p className="detail-text">{project.problemStatement}</p>
                </div>
              )}

              {project.proposedSolution && (
                <div className="detail-block">
                  <h2>Proposed Solution</h2>
                  <p className="detail-text">{project.proposedSolution}</p>
                </div>
              )}

              {project.technologies?.length > 0 && (
                <div className="detail-block">
                  <h2>Technologies &amp; Skills</h2>
                  <div className="tag-list">
                    {project.technologies.map((tech) => (
                      <span key={tech} className="tag-chip" style={{ fontSize: '0.86rem', padding: '5px 11px' }}>
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <aside className="sticky-sidebar">
            <div className="card form-grid" style={{ gap: 12 }}>
              <button
                type="button"
                className={`btn ${bookmarked ? 'btn-primary' : 'btn-secondary'} btn-full`}
                onClick={handleBookmark}
                disabled={bookmarkBusy}
              >
                <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
                {bookmarked ? 'Bookmarked' : 'Bookmark Project'}
              </button>

              {validDemo && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-accent btn-full"
                >
                  <ExternalLink size={16} />
                  Open Live Demo
                </a>
              )}

              {validGithub && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-full"
                >
                  <Code2 size={16} />
                  View Source Code
                </a>
              )}

              {isOwner && (
                <>
                  <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '4px 0' }} />
                  <p className="text-sm text-muted" style={{ fontWeight: 600 }}>
                    Owner Actions
                  </p>
                  <Link to={`/projects/${project.id}/edit`} className="btn btn-secondary btn-full">
                    <Edit3 size={16} />
                    Edit Project
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-full"
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    <Trash2 size={16} />
                    {deleting ? 'Deleting...' : 'Delete Project'}
                  </button>
                </>
              )}
            </div>

            <div className="card">
              <p className="text-sm text-muted mb-2" style={{ fontWeight: 600 }}>
                Created by
              </p>
              <Link
                to={`/profile/${project.ownerId}`}
                className="flex-row"
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <Avatar name={project.ownerName} src={project.ownerPhoto} size="md" />
                <div>
                  <div style={{ fontWeight: 700 }}>{project.ownerName || 'Student Creator'}</div>
                  <div className="text-sm text-muted">View full profile</div>
                </div>
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
