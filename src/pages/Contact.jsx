import { useState } from 'react'
import { AlertCircle, CheckCircle2, Info, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { submitFeedback } from '../services/feedbackService'
import { isValidEmail } from '../utils/validators'

export default function Contact() {
  const { user, isFirebaseConfigured } = useAuth()

  const [name, setName] = useState(user?.displayName || '')
  const [email, setEmail] = useState(user?.email || '')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (!name.trim()) next.name = 'Your name is required.'
    if (!isValidEmail(email)) next.email = 'Please enter a valid email address.'
    if (!subject.trim()) next.subject = 'Please add a short subject.'
    if (message.trim().length < 10) {
      next.message = 'Please enter at least 10 characters in your message.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSuccess(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const result = await submitFeedback({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        userId: user?.uid || '',
      })
      setSuccess(result.storage)
      setSubject('')
      setMessage('')
    } catch (err) {
      setFormError(err.message || 'Could not submit feedback right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container-narrow">
        <div className="page-header">
          <div>
            <h1>Contact &amp; Feedback</h1>
            <p className="page-subtitle">
              Share feature suggestions, report bugs, or tell us how ProjectHub can better support
              students.
            </p>
          </div>
        </div>

        <div className="alert alert-info mb-4" role="note">
          <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span className="text-sm">
            {isFirebaseConfigured
              ? 'Email delivery is not configured on this app. Messages submitted here are saved securely to the Cloud Firestore feedback collection.'
              : 'Email delivery is not configured and Firebase is not connected yet. Messages submitted right now are saved locally in Demo Mode.'}
          </span>
        </div>

        <form className="card form-grid" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{formError}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} />
              <span>
                {success === 'firestore'
                  ? 'Thank you! Your feedback has been saved to the Firestore database.'
                  : 'Thank you! Your feedback was saved locally in Demo Mode.'}
              </span>
            </div>
          )}

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="contact-name" className="form-label">
                Name<span className="form-required">*</span>
              </label>
              <input
                id="contact-name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="contact-email" className="form-label">
                Email<span className="form-required">*</span>
              </label>
              <input
                id="contact-email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="contact-subject" className="form-label">
              Subject<span className="form-required">*</span>
            </label>
            <input
              id="contact-subject"
              type="text"
              className="form-input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Suggestion for project filters"
              maxLength={150}
            />
            {errors.subject && <span className="form-error">{errors.subject}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="contact-message" className="form-label">
              Message<span className="form-required">*</span>
            </label>
            <textarea
              id="contact-message"
              className="form-textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your feedback or question here..."
              rows={5}
              maxLength={2000}
            />
            {errors.message && <span className="form-error">{errors.message}</span>}
          </div>

          <div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <Send size={16} />
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
