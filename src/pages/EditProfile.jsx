import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Upload } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { uploadImage } from '../services/storageService'
import { SUGGESTED_SKILLS } from '../constants/projectOptions'
import { isValidHttpUrl, validateImageFile } from '../utils/validators'
import Avatar from '../components/Avatar'
import TagInput from '../components/TagInput'

export default function EditProfile() {
  const { user, profile, updateProfile } = useAuth()
  const navigate = useNavigate()

  const hydratedRef = useRef(false)
  const blobUrlRef = useRef(null)

  const [displayName, setDisplayName] = useState(profile?.displayName || user?.displayName || '')
  const [college, setCollege] = useState(profile?.college || '')
  const [course, setCourse] = useState(profile?.course || '')
  const [bio, setBio] = useState(profile?.bio || '')
  const [skills, setSkills] = useState(profile?.skills || [])
  const [interests, setInterests] = useState(profile?.interests || [])
  const [githubUrl, setGithubUrl] = useState(profile?.githubUrl || '')
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedinUrl || '')
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolioUrl || '')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(profile?.photoURL || user?.photoURL || '')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Sync form state once profile finishes loading (e.g., direct refresh on /profile/edit)
  useEffect(() => {
    if (!profile || hydratedRef.current) return
    hydratedRef.current = true
    setDisplayName(profile.displayName || user?.displayName || '')
    setCollege(profile.college || '')
    setCourse(profile.course || '')
    setBio(profile.bio || '')
    setSkills(Array.isArray(profile.skills) ? profile.skills : [])
    setInterests(Array.isArray(profile.interests) ? profile.interests : [])
    setGithubUrl(profile.githubUrl || '')
    setLinkedinUrl(profile.linkedinUrl || '')
    setPortfolioUrl(profile.portfolioUrl || '')
    if (!blobUrlRef.current) {
      setPhotoPreview(profile.photoURL || user?.photoURL || '')
    }
  }, [profile, user?.displayName, user?.photoURL])

  // Revoke any object URL created for local preview
  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
    }
  }, [])

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const check = validateImageFile(file)
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, photo: check.error }))
      return
    }
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
    }
    const nextUrl = URL.createObjectURL(file)
    blobUrlRef.current = nextUrl
    setErrors((prev) => ({ ...prev, photo: undefined }))
    setPhotoFile(file)
    setPhotoPreview(nextUrl)
  }

  const validate = () => {
    const next = {}
    if (!displayName.trim()) next.displayName = 'Full name is required.'
    if (githubUrl && !isValidHttpUrl(githubUrl)) {
      next.githubUrl = 'Enter a valid URL starting with https:// or http://'
    }
    if (linkedinUrl && !isValidHttpUrl(linkedinUrl)) {
      next.linkedinUrl = 'Enter a valid URL starting with https:// or http://'
    }
    if (portfolioUrl && !isValidHttpUrl(portfolioUrl)) {
      next.portfolioUrl = 'Enter a valid URL starting with https:// or http://'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSaved(false)
    if (!validate()) return

    setSubmitting(true)
    try {
      let photoURL = profile?.photoURL || ''
      if (photoFile) {
        photoURL = await uploadImage({
          file: photoFile,
          folder: 'profiles',
          userId: user.uid,
          onProgress: setUploadProgress,
        })
      }

      await updateProfile({
        displayName: displayName.trim(),
        college: college.trim(),
        course: course.trim(),
        bio: bio.trim(),
        skills,
        interests,
        githubUrl: githubUrl.trim(),
        linkedinUrl: linkedinUrl.trim(),
        portfolioUrl: portfolioUrl.trim(),
        photoURL,
      })
      setPhotoFile(null)
      setSaved(true)
    } catch (err) {
      setFormError(err.message || 'Could not save profile changes.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container-narrow">
        <div className="page-header">
          <div>
            <h1>Edit Profile</h1>
            <p className="page-subtitle">
              Keep your student profile up to date so teammates can learn about your background and
              skills.
            </p>
          </div>
        </div>

        <form className="card form-grid" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{formError}</span>
            </div>
          )}

          {saved && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} />
              <span>Profile saved and synced across your projects and posts!</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="prof-photo" className="form-label">
              Profile Picture
            </label>
            <div className="flex-row flex-wrap" style={{ gap: 16 }}>
              <Avatar name={displayName} src={photoPreview} size="lg" />
              <div style={{ flex: 1, minWidth: 220 }}>
                <label
                  className="btn btn-secondary btn-sm"
                  htmlFor="prof-photo"
                  style={{ cursor: 'pointer' }}
                >
                  <Upload size={15} />
                  Choose Image
                </label>
                <input
                  id="prof-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
                <p className="form-hint mt-2">JPEG, PNG, WebP, or GIF — max 5 MB.</p>
                {errors.photo && <span className="form-error">{errors.photo}</span>}
                {submitting && uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="progress-bar-track mt-2">
                    <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }} />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="prof-name" className="form-label">
              Full Name<span className="form-required">*</span>
            </label>
            <input
              id="prof-name"
              type="text"
              className="form-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            {errors.displayName && <span className="form-error">{errors.displayName}</span>}
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="prof-college" className="form-label">
                College / University
              </label>
              <input
                id="prof-college"
                type="text"
                className="form-input"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="e.g., State University of Technology"
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-course" className="form-label">
                Course / Department
              </label>
              <input
                id="prof-course"
                type="text"
                className="form-input"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="e.g., B.Des Graphic Design or B.Tech CS"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="prof-bio" className="form-label">
              Short Bio
            </label>
            <textarea
              id="prof-bio"
              className="form-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other students what you enjoy building, designing, or researching..."
              rows={3}
              maxLength={1000}
            />
          </div>

          <TagInput
            id="prof-skills"
            label="Skills"
            value={skills}
            onChange={setSkills}
            placeholder="e.g., React, Figma, Arduino, Academic Writing"
            suggestions={SUGGESTED_SKILLS}
          />

          <TagInput
            id="prof-interests"
            label="Interests"
            value={interests}
            onChange={setInterests}
            placeholder="e.g., Sustainability, EdTech, Robotics"
          />

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="prof-github" className="form-label">
                GitHub URL
              </label>
              <input
                id="prof-github"
                type="url"
                className="form-input"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username"
              />
              {errors.githubUrl && <span className="form-error">{errors.githubUrl}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="prof-linkedin" className="form-label">
                LinkedIn URL
              </label>
              <input
                id="prof-linkedin"
                type="url"
                className="form-input"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/username"
              />
              {errors.linkedinUrl && <span className="form-error">{errors.linkedinUrl}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="prof-portfolio" className="form-label">
              Portfolio / Personal Website URL
            </label>
            <input
              id="prof-portfolio"
              type="url"
              className="form-input"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://your-portfolio.com"
            />
            {errors.portfolioUrl && <span className="form-error">{errors.portfolioUrl}</span>}
          </div>

          <div className="flex-row flex-wrap mt-2">
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => navigate(`/profile/${user.uid}`)}
            >
              View Profile
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
