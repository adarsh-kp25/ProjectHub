import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService'
import { formatDate } from '../utils/validators'
import EmptyState from '../components/EmptyState'

export default function Notifications() {
  const { user, notifications, unreadCount } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleMarkRead = async (id) => {
    setError('')
    try {
      await markNotificationRead(id, user.uid)
    } catch (err) {
      setError(err.message || 'Could not update notification.')
    }
  }

  const handleMarkAll = async () => {
    setBusy(true)
    setError('')
    try {
      await markAllNotificationsRead(user.uid)
    } catch (err) {
      setError(err.message || 'Could not mark notifications as read.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container-narrow">
        <div className="page-header">
          <div>
            <h1>Notifications</h1>
            <p className="page-subtitle">
              Real updates on your collaboration requests and project activity.
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleMarkAll}
              disabled={busy}
            >
              <CheckCheck size={16} />
              Mark all as read ({unreadCount})
            </button>
          )}
        </div>

        {error && <div className="alert alert-error mb-4">{error}</div>}

        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="You are all caught up"
            description="When someone sends a join request or responds to yours, a notification will appear here."
            action={
              <Link to="/teammates" className="btn btn-accent">
                Browse Collaboration Opportunities
              </Link>
            }
          />
        ) : (
          <div className="list-stack">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`list-item-row ${!item.read ? 'notification-unread' : ''}`}
              >
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div className="flex-row flex-wrap">
                    <span style={{ fontWeight: 700 }}>{item.title}</span>
                    {!item.read && <span className="badge badge-accent">Unread</span>}
                  </div>
                  <p className="text-sm text-muted mt-2">{item.message}</p>
                  <p className="form-hint mt-2">{formatDate(item.createdAt)}</p>
                </div>

                <div className="flex-row">
                  {!item.read && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleMarkRead(item.id)}
                    >
                      Mark read
                    </button>
                  )}
                  {item.link && (
                    <Link
                      to={item.link}
                      className="btn btn-primary btn-sm"
                      onClick={() => !item.read && handleMarkRead(item.id)}
                    >
                      Open
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
