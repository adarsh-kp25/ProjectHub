import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  Check,
  Edit3,
  Lock,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  createJoinRequest,
  deleteJoinRequest,
  getMyRequestForOpportunity,
  getOpportunityById,
  getRequestsForOpportunity,
  respondToRequest,
  updateOpportunityStatus,
} from '../services/collaborationService'
import { getCategoryStyle } from '../constants/projectOptions'
import { formatDate } from '../utils/validators'
import Avatar from '../components/Avatar'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

export default function OpportunityDetails() {
  const { opportunityId } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  const [opportunity, setOpportunity] = useState(null)
  const [myRequest, setMyRequest] = useState(null)
  const [requests, setRequests] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const opp = await getOpportunityById(opportunityId)
        if (!active) return
        setOpportunity(opp)
        if (opp && user?.uid) {
          if (opp.ownerId === user.uid) {
            const list = await getRequestsForOpportunity(opp.id, user.uid)
            if (active) setRequests(list)
          } else {
            const existing = await getMyRequestForOpportunity(opp.id, user.uid)
            if (active) setMyRequest(existing)
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load collaboration details.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [opportunityId, user?.uid])

  const isOwner = Boolean(opportunity && user?.uid && opportunity.ownerId === user.uid)

  const handleJoinSubmit = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/teammates/${opportunityId}` } } })
      return
    }
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      const created = await createJoinRequest(opportunity, user, message)
      setMyRequest(created)
      setMessage('')
      setSuccess(
        created.notificationSent
          ? 'Your request to join has been sent! The owner has been notified.'
          : 'Your request to join has been sent! (In-app notification could not be delivered right now.)'
      )
    } catch (err) {
      setError(err.message || 'Could not send join request.')
    } finally {
      setBusy(false)
    }
  }

  const handleWithdraw = async () => {
    if (!myRequest || myRequest.status !== 'pending') return
    const ok = window.confirm('Withdraw your pending join request?')
    if (!ok) return
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      await deleteJoinRequest(myRequest.id, user.uid)
      setMyRequest(null)
      setSuccess('Your join request has been withdrawn.')
    } catch (err) {
      setError(err.message || 'Could not withdraw your request.')
    } finally {
      setBusy(false)
    }
  }

  const handleRespond = async (req, action) => {
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      const updated = await respondToRequest(req, action, user)
      setRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
      const notifNote = updated.notificationSent
        ? 'and sent them a notification.'
        : '(status saved, but in-app notification could not be delivered).'
      setSuccess(
        action === 'accepted'
          ? `Accepted ${req.requesterName}'s request ${notifNote}`
          : `Declined ${req.requesterName}'s request ${notifNote}`
      )
    } catch (err) {
      setError(err.message || 'Could not update request.')
    } finally {
      setBusy(false)
    }
  }

  const handleToggleStatus = async () => {
    const nextStatus = opportunity.status === 'open' ? 'closed' : 'open'
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      const updated = await updateOpportunityStatus(opportunity.id, nextStatus, user.uid)
      setOpportunity(updated)
      setSuccess(`Opportunity marked as ${nextStatus}.`)
    } catch (err) {
      setError(err.message || 'Could not update opportunity status.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loading message="Loading collaboration opportunity..." />

  if (!opportunity) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            icon={Users}
            title="Opportunity not found"
            description="This collaboration post may have been removed or closed."
            action={
              <Link to="/teammates" className="btn btn-primary">
                Back to Find Teammates
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  const catStyle = getCategoryStyle(opportunity.category)

  return (
    <section className="page-section">
      <div className="container">
        <Link to="/teammates" className="btn btn-ghost btn-sm mb-4">
          <ArrowLeft size={16} />
          Back to Find Teammates
        </Link>

        {error && <div className="alert alert-error mb-4">{error}</div>}
        {success && <div className="alert alert-success mb-4">{success}</div>}

        <div className="detail-layout">
          <div className="form-grid" style={{ gap: 20 }}>
            <div className="card">
              <div className="flex-row flex-wrap mb-2">
                <span
                  className="badge"
                  style={{
                    backgroundColor: catStyle.bg,
                    color: catStyle.text,
                    borderColor: catStyle.border,
                  }}
                >
                  {opportunity.category}
                </span>
                <span
                  className={`badge ${opportunity.status === 'open' ? 'badge-success' : 'badge-neutral'}`}
                >
                  {opportunity.status === 'open' ? 'Open' : 'Closed'}
                </span>
                {opportunity.isDemo && <span className="badge badge-warning">Sample Demo Data</span>}
              </div>

              <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.1rem)' }}>{opportunity.title}</h1>

              <div className="flex-row flex-wrap mt-3 text-sm text-muted" style={{ gap: 18 }}>
                <span className="flex-row" style={{ gap: 6 }}>
                  <Users size={15} />
                  {opportunity.teamSize} teammate{opportunity.teamSize === 1 ? '' : 's'} needed
                </span>
                <span className="flex-row" style={{ gap: 6 }}>
                  <Calendar size={15} />
                  Posted {formatDate(opportunity.createdAt)}
                </span>
              </div>

              <div className="detail-block">
                <h2>About This Opportunity</h2>
                <p className="detail-text">{opportunity.description}</p>
              </div>

              {opportunity.requiredSkills?.length > 0 && (
                <div className="detail-block">
                  <h2>Required Skills</h2>
                  <div className="tag-list">
                    {opportunity.requiredSkills.map((s) => (
                      <span key={s} className="tag-chip" style={{ fontSize: '0.86rem', padding: '5px 11px' }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {opportunity.additionalInfo && (
                <div className="detail-block">
                  <h2>Additional Information</h2>
                  <p className="detail-text">{opportunity.additionalInfo}</p>
                </div>
              )}
            </div>

            {/* Owner: View & manage received requests */}
            {isOwner && (
              <div className="card">
                <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>
                  Received Join Requests ({requests.length})
                </h2>
                {requests.length === 0 ? (
                  <p className="text-muted text-sm">
                    No join requests yet. Share this opportunity link so interested students can
                    apply.
                  </p>
                ) : (
                  <div className="list-stack">
                    {requests.map((req) => (
                      <div key={req.id} className="list-item-row" style={{ alignItems: 'flex-start' }}>
                        <div style={{ flex: 1, minWidth: 220 }}>
                          <div className="flex-row flex-wrap">
                            <Link to={`/profile/${req.requesterId}`} style={{ fontWeight: 700 }}>
                              {req.requesterName}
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
                          {req.requesterSkills?.length > 0 && (
                            <div className="tag-list mt-2">
                              {req.requesterSkills.map((s) => (
                                <span key={s} className="tag-chip">
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                          {req.message && (
                            <p className="text-sm text-muted mt-2">&ldquo;{req.message}&rdquo;</p>
                          )}
                        </div>

                        {req.status === 'pending' && (
                          <div className="flex-row">
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => handleRespond(req, 'accepted')}
                              disabled={busy}
                            >
                              <Check size={15} />
                              Accept
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              onClick={() => handleRespond(req, 'rejected')}
                              disabled={busy}
                            >
                              <X size={15} />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="sticky-sidebar">
            <div className="card">
              <p className="text-sm text-muted mb-2" style={{ fontWeight: 600 }}>
                Posted by
              </p>
              <Link
                to={`/profile/${opportunity.ownerId}`}
                className="flex-row"
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <Avatar name={opportunity.ownerName} src={opportunity.ownerPhoto} size="md" />
                <div>
                  <div style={{ fontWeight: 700 }}>{opportunity.ownerName || 'Student'}</div>
                  <div className="text-sm text-muted">View profile</div>
                </div>
              </Link>
            </div>

            {isOwner ? (
              <div className="card form-grid" style={{ gap: 10 }}>
                <h3 style={{ fontSize: '1rem' }}>Manage Opportunity</h3>
                <Link to={`/teammates/${opportunity.id}/edit`} className="btn btn-primary btn-full">
                  <Edit3 size={15} />
                  Edit Opportunity
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-full"
                  onClick={handleToggleStatus}
                  disabled={busy}
                >
                  <Lock size={15} />
                  {opportunity.status === 'open' ? 'Close Opportunity' : 'Reopen Opportunity'}
                </button>
              </div>
            ) : myRequest ? (
              <div className="card">
                <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Your Join Request</h3>
                <span
                  className={`badge ${
                    myRequest.status === 'accepted'
                      ? 'badge-success'
                      : myRequest.status === 'rejected'
                      ? 'badge-error'
                      : 'badge-warning'
                  }`}
                >
                  Status: {myRequest.status}
                </span>
                <p className="text-sm text-muted mt-2">
                  {myRequest.status === 'pending'
                    ? 'Your request is waiting for the owner to respond. You can withdraw it anytime while pending.'
                    : 'This request has already been reviewed by the opportunity owner.'}
                </p>
                {myRequest.status === 'pending' && (
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm btn-full mt-3"
                    onClick={handleWithdraw}
                    disabled={busy}
                  >
                    <Trash2 size={14} />
                    Withdraw Request
                  </button>
                )}
              </div>
            ) : opportunity.status !== 'open' ? (
              <div className="card">
                <h3 style={{ fontSize: '1rem', marginBottom: 6 }}>Opportunity Closed</h3>
                <p className="text-sm text-muted">
                  The creator is no longer accepting new join requests for this project.
                </p>
              </div>
            ) : (
              <form className="card form-grid" onSubmit={handleJoinSubmit} style={{ gap: 12 }}>
                <h3 style={{ fontSize: '1rem' }}>Request to Join</h3>
                <div className="form-group">
                  <label htmlFor="join-msg" className="form-label">
                    Short intro message (optional)
                  </label>
                  <textarea
                    id="join-msg"
                    className="form-textarea"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your skills and how you would like to contribute..."
                    maxLength={1000}
                  />
                </div>
                <button type="submit" className="btn btn-accent btn-full" disabled={busy}>
                  <Send size={15} />
                  {busy ? 'Sending...' : isAuthenticated ? 'Send Join Request' : 'Login to Request'}
                </button>
              </form>
            )}
          </aside>
        </div>
      </div>
    </section>
  )
}
