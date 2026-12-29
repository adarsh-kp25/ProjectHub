import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell,
  Bookmark,
  Check,
  Edit3,
  Plus,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { calculateProfileCompletion } from '../services/userService'
import {
  deleteProject,
  getBookmarkedProjects,
  getProjectsByOwner,
} from '../services/projectService'
import {
  deleteJoinRequest,
  deleteOpportunity,
  getOpportunitiesByOwner,
  getReceivedRequests,
  getSentRequests,
  respondToRequest,
} from '../services/collaborationService'
import { formatDate } from '../utils/validators'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'
import ProjectCard from '../components/ProjectCard'

export default function Dashboard() {
  const { user, profile, notifications, unreadCount } = useAuth()

  const [tab, setTab] = useState('projects')
  const [myProjects, setMyProjects] = useState([])
  const [myOpportunities, setMyOpportunities] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])
  const [sentRequests, setSentRequests] = useState([])
  const [bookmarks, setBookmarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!user?.uid) return
      setLoading(true)
      setError('')
      try {
        const [projs, opps, rec, sent, bms] = await Promise.all([
          getProjectsByOwner(user.uid),
          getOpportunitiesByOwner(user.uid),
          getReceivedRequests(user.uid),
          getSentRequests(user.uid),
          getBookmarkedProjects(user.uid),
        ])
        if (!active) return
        setMyProjects(projs)
        setMyOpportunities(opps)
        setReceivedRequests(rec)
        setSentRequests(sent)
        setBookmarks(bms)
      } catch (err) {
        if (active) setError(err.message || 'Could not load dashboard data.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [user?.uid])

  const completion = calculateProfileCompletion(profile)

  const handleDeleteProject = async (project) => {
    const ok = window.confirm(`Delete "${project.title}" permanently?`)
    if (!ok) return
    try {
      await deleteProject(project.id, user.uid)
      setMyProjects((prev) => prev.filter((p) => p.id !== project.id))
      setSuccess(`Deleted "${project.title}".`)
    } catch (err) {
      setError(err.message || 'Failed to delete project.')
    }
  }

  const handleDeleteOpportunity = async (opp) => {
    const ok = window.confirm(`Delete "${opp.title}" permanently?`)
    if (!ok) return
    try {
      await deleteOpportunity(opp.id, user.uid)
      setMyOpportunities((prev) => prev.filter((o) => o.id !== opp.id))
      setReceivedRequests((prev) => prev.filter((r) => r.opportunityId !== opp.id))
      setSuccess(`Deleted "${opp.title}".`)
    } catch (err) {
      setError(err.message || 'Failed to delete opportunity.')
    }
  }

  const handleRespond = async (req, action) => {
    setError('')
    setSuccess('')
    try {
      const updated = await respondToRequest(req, action, user)
      setReceivedRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
      setSuccess(
        updated.notificationSent
          ? `Request from ${req.requesterName} marked as ${action} and they were notified.`
          : `Request from ${req.requesterName} marked as ${action} (notification could not be delivered).`
      )
    } catch (err) {
      setError(err.message || 'Failed to respond to request.')
    }
  }

  const handleWithdrawSent = async (req) => {
    const ok = window.confirm(`Withdraw your pending request for "${req.opportunityTitle}"?`)
    if (!ok) return
    setError('')
    setSuccess('')
    try {
      await deleteJoinRequest(req.id, user.uid)
      setSentRequests((prev) => prev.filter((r) => r.id !== req.id))
      setSuccess(`Withdrew your request for "${req.opportunityTitle}".`)
    } catch (err) {
      setError(err.message || 'Failed to withdraw request.')
    }
  }

  if (loading) return <Loading message="Loading your dashboard..." />

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Welcome back, {user?.displayName || 'Student'}</h1>
            <p className="page-subtitle">
              Manage your projects, collaboration requests, bookmarks, and profile from one place.
            </p>
          </div>
          <div className="flex-row flex-wrap">
            <Link to="/projects/create" className="btn btn-primary btn-sm">
              <Plus size={16} />
              New Project
            </Link>
            <Link to="/teammates/create" className="btn btn-accent btn-sm">
              <Users size={16} />
              Post Opportunity
            </Link>
            <Link to="/profile/edit" className="btn btn-secondary btn-sm">
              <User size={16} />
              Edit Profile
            </Link>
          </div>
        </div>

        {error && <div className="alert alert-error mb-4">{error}</div>}
        {success && <div className="alert alert-success mb-4">{success}</div>}

        {/* Real user-specific counts */}
        <div className="grid-4 mb-6">
          <div className="stat-card">
            <span className="stat-value">{myProjects.length}</span>
            <span className="stat-label">My Projects</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{myOpportunities.length}</span>
            <span className="stat-label">Collaboration Posts</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">
              {receivedRequests.filter((r) => r.status === 'pending').length}
            </span>
            <span className="stat-label">Pending Requests</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{unreadCount}</span>
            <span className="stat-label">Unread Notifications</span>
          </div>
        </div>

        {/* Profile Completion Card */}
        {completion.percent < 100 && (
          <div className="card mb-6">
            <div className="flex-between flex-wrap mb-2">
              <div>
                <h2 style={{ fontSize: '1.05rem' }}>Profile Completion: {completion.percent}%</h2>
                <p className="text-muted text-sm mt-2">
                  Still missing: {completion.missing.slice(0, 3).join(', ')}
                  {completion.missing.length > 3 ? ` (+${completion.missing.length - 3} more)` : ''}
                </p>
              </div>
              <Link to="/profile/edit" className="btn btn-secondary btn-sm">
                Complete Profile
              </Link>
            </div>
            <div className="progress-bar-track mt-2">
              <div className="progress-bar-fill" style={{ width: `${completion.percent}%` }} />
            </div>
          </div>
        )}

        {/* Dashboard Tabs */}
        <div className="tabs" role="tablist" aria-label="Dashboard sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'projects'}
            className={`tab-btn ${tab === 'projects' ? 'active' : ''}`}
            onClick={() => setTab('projects')}
          >
            My Projects ({myProjects.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'opportunities'}
            className={`tab-btn ${tab === 'opportunities' ? 'active' : ''}`}
            onClick={() => setTab('opportunities')}
          >
            My Opportunities ({myOpportunities.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'received'}
            className={`tab-btn ${tab === 'received' ? 'active' : ''}`}
            onClick={() => setTab('received')}
          >
            Received Requests ({receivedRequests.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sent'}
            className={`tab-btn ${tab === 'sent' ? 'active' : ''}`}
            onClick={() => setTab('sent')}
          >
            Sent Requests ({sentRequests.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bookmarks'}
            className={`tab-btn ${tab === 'bookmarks' ? 'active' : ''}`}
            onClick={() => setTab('bookmarks')}
          >
            Bookmarks ({bookmarks.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'notifications'}
            className={`tab-btn ${tab === 'notifications' ? 'active' : ''}`}
            onClick={() => setTab('notifications')}
          >
            Notifications ({notifications.length})
          </button>
        </div>

        {tab === 'projects' &&
          (myProjects.length === 0 ? (
            <EmptyState
              title="You have not published any projects yet"
              description="Share your first student project to showcase your skills and build your portfolio."
              action={
                <Link to="/projects/create" className="btn btn-primary">
                  Share Your Project
                </Link>
              }
            />
          ) : (
            <div className="list-stack">
              {myProjects.map((proj) => (
                <div key={proj.id} className="list-item-row">
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <Link to={`/projects/${proj.id}`} style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                      {proj.title}
                    </Link>
                    <p className="text-muted text-sm mt-2">
                      {proj.category} · Published {formatDate(proj.createdAt)}
                    </p>
                  </div>
                  <div className="flex-row flex-wrap">
                    <Link to={`/projects/${proj.id}`} className="btn btn-secondary btn-sm">
                      View
                    </Link>
                    <Link to={`/projects/${proj.id}/edit`} className="btn btn-secondary btn-sm">
                      <Edit3 size={14} />
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => handleDeleteProject(proj)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))}

        {tab === 'opportunities' &&
          (myOpportunities.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No collaboration posts yet"
              description="Need teammates with different skills? Post an opportunity to invite collaborators."
              action={
                <Link to="/teammates/create" className="btn btn-accent">
                  Post Opportunity
                </Link>
              }
            />
          ) : (
            <div className="list-stack">
              {myOpportunities.map((opp) => (
                <div key={opp.id} className="list-item-row">
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div className="flex-row flex-wrap">
                      <Link to={`/teammates/${opp.id}`} style={{ fontWeight: 700 }}>
                        {opp.title}
                      </Link>
                      <span className={`badge ${opp.status === 'open' ? 'badge-success' : 'badge-neutral'}`}>
                        {opp.status}
                      </span>
                    </div>
                    <p className="text-muted text-sm mt-2">
                      {opp.category} · {opp.teamSize} teammate{opp.teamSize === 1 ? '' : 's'} needed
                    </p>
                  </div>
                  <div className="flex-row flex-wrap">
                    <Link to={`/teammates/${opp.id}`} className="btn btn-secondary btn-sm">
                      Manage
                    </Link>
                    <Link to={`/teammates/${opp.id}/edit`} className="btn btn-secondary btn-sm">
                      <Edit3 size={14} />
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => handleDeleteOpportunity(opp)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))}

        {tab === 'received' &&
          (receivedRequests.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No received requests yet"
              description="When students ask to join your posted collaboration opportunities, they will appear here."
            />
          ) : (
            <div className="list-stack">
              {receivedRequests.map((req) => (
                <div key={req.id} className="list-item-row">
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div className="flex-row flex-wrap">
                      <Link to={`/profile/${req.requesterId}`} style={{ fontWeight: 700 }}>
                        {req.requesterName}
                      </Link>
                      <span className="text-muted text-sm">requested to join</span>
                      <Link to={`/teammates/${req.opportunityId}`} style={{ fontWeight: 600 }}>
                        {req.opportunityTitle}
                      </Link>
                      <span
                        className={`badge ${
                          req.status === 'accepted'
                            ? 'badge-success'
                            : req.status === 'rejected'
                            ? 'badge-error'
                            : 'badge-warning'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                    {req.message && <p className="text-sm text-muted mt-2">&ldquo;{req.message}&rdquo;</p>}
                  </div>
                  {req.status === 'pending' && (
                    <div className="flex-row">
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => handleRespond(req, 'accepted')}
                      >
                        <Check size={14} />
                        Accept
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => handleRespond(req, 'rejected')}
                      >
                        <X size={14} />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}

        {tab === 'sent' &&
          (sentRequests.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No sent requests yet"
              description="Browse open collaboration opportunities and send a request to join a team."
              action={
                <Link to="/teammates" className="btn btn-accent">
                  Find Teammates
                </Link>
              }
            />
          ) : (
            <div className="list-stack">
              {sentRequests.map((req) => (
                <div key={req.id} className="list-item-row">
                  <div>
                    <Link to={`/teammates/${req.opportunityId}`} style={{ fontWeight: 700 }}>
                      {req.opportunityTitle}
                    </Link>
                    <p className="text-muted text-sm mt-2">Sent {formatDate(req.createdAt)}</p>
                  </div>
                  <div className="flex-row">
                    <span
                      className={`badge ${
                        req.status === 'accepted'
                          ? 'badge-success'
                          : req.status === 'rejected'
                          ? 'badge-error'
                          : 'badge-warning'
                      }`}
                    >
                      {req.status}
                    </span>
                    {req.status === 'pending' && (
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => handleWithdrawSent(req)}
                      >
                        <Trash2 size={14} />
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}

        {tab === 'bookmarks' &&
          (bookmarks.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No bookmarked projects"
              description="Bookmark inspiring projects while exploring so you can revisit them anytime."
              action={
                <Link to="/projects" className="btn btn-primary">
                  Explore Projects
                </Link>
              }
            />
          ) : (
            <div className="grid-3">
              {bookmarks.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          ))}

        {tab === 'notifications' &&
          (notifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications yet"
              description="Real activity such as collaboration requests and responses will show up here."
            />
          ) : (
            <div>
              <div className="flex-between mb-4">
                <p className="text-muted text-sm">Showing your latest notifications.</p>
                <Link to="/notifications" className="btn btn-secondary btn-sm">
                  Open Full Notifications Page
                </Link>
              </div>
              <div className="list-stack">
                {notifications.slice(0, 6).map((n) => (
                  <div
                    key={n.id}
                    className={`list-item-row ${!n.read ? 'notification-unread' : ''}`}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{n.title}</div>
                      <p className="text-sm text-muted mt-2">{n.message}</p>
                    </div>
                    <Link to={n.link || '/notifications'} className="btn btn-secondary btn-sm">
                      View
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
      </div>
    </section>
  )
}
