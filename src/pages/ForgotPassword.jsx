import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, FolderKanban } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isValidEmail } from '../utils/validators'

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setStatus(null)
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setSubmitting(true)
    try {
      const result = await resetPassword(email)
      setStatus(result.mode)
    } catch (err) {
      setError(err.message || 'Could not send reset link.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="brand-mark" style={{ margin: '0 auto' }}>
            <FolderKanban size={20} />
          </span>
          <h1>Reset Password</h1>
          <p>Enter your account email and we&apos;ll send a password reset link.</p>
        </div>

        {error && (
          <div className="alert alert-error mb-4" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {status === 'firebase' && (
          <div className="alert alert-success mb-4" role="status">
            <CheckCircle2 size={18} />
            <span>Password reset email sent! Check your inbox and spam folder.</span>
          </div>
        )}

        {status === 'demo' && (
          <div className="alert alert-info mb-4" role="status">
            <span>
              Firebase Authentication is not connected yet, so no email was sent. Once you add your
              Firebase credentials in <code>.env</code>, real password reset emails will work
              automatically.
            </span>
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="reset-email" className="form-label">
              Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu"
              autoComplete="email"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <p className="auth-footer">
          Remembered your password? <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  )
}
