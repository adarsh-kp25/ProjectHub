import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, FolderKanban } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isValidEmail } from '../utils/validators'

export default function Signup() {
  const { signup, isFirebaseConfigured } = useAuth()
  const navigate = useNavigate()

  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [college, setCollege] = useState('')
  const [course, setCourse] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (!displayName.trim()) next.displayName = 'Full name is required.'
    if (!isValidEmail(email)) next.email = 'Please enter a valid email address.'
    if (!college.trim()) next.college = 'College or university name is required.'
    if (!course.trim()) next.course = 'Course or field of study is required.'
    if (password.length < 6) next.password = 'Password must be at least 6 characters.'
    if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      await signup({
        displayName: displayName.trim(),
        email: email.trim(),
        password,
        college: college.trim(),
        course: course.trim(),
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setFormError(err.message || 'Could not create your account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-header">
          <span className="brand-mark" style={{ margin: '0 auto' }}>
            <FolderKanban size={20} />
          </span>
          <h1>Create Your Account</h1>
          <p>Join students across disciplines showcasing projects and building together.</p>
        </div>

        {!isFirebaseConfigured && (
          <div className="alert alert-warning mb-4" role="note">
            <span className="text-sm">
              <strong>Local Demo Mode:</strong> Accounts created now are saved locally in this
              browser for testing (passwords are hashed, never stored as plain text).
            </span>
          </div>
        )}

        {formError && (
          <div className="alert alert-error mb-4" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{formError}</span>
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="signup-name" className="form-label">
              Full Name<span className="form-required">*</span>
            </label>
            <input
              id="signup-name"
              type="text"
              className="form-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your full name"
              autoComplete="name"
            />
            {errors.displayName && <span className="form-error">{errors.displayName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="signup-email" className="form-label">
              Email Address<span className="form-required">*</span>
            </label>
            <input
              id="signup-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu"
              autoComplete="email"
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="signup-college" className="form-label">
                College / University<span className="form-required">*</span>
              </label>
              <input
                id="signup-college"
                type="text"
                className="form-input"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="Your college or university"
              />
              {errors.college && <span className="form-error">{errors.college}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="signup-course" className="form-label">
                Course / Field of Study<span className="form-required">*</span>
              </label>
              <input
                id="signup-course"
                type="text"
                className="form-input"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="e.g., B.Des, B.Tech CS, M.Sc Physics"
              />
              {errors.course && <span className="form-error">{errors.course}</span>}
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="signup-password" className="form-label">
                Password<span className="form-required">*</span>
              </label>
              <div className="password-wrapper">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="signup-confirm" className="form-label">
                Confirm Password<span className="form-required">*</span>
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                autoComplete="new-password"
              />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}
