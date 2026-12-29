import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Upload } from 'lucide-react'
import { PROJECT_CATEGORIES, PROJECT_STATUSES, SUGGESTED_SKILLS } from '../constants/projectOptions'
import { isValidHttpUrl, validateImageFile } from '../utils/validators'
import TagInput from './TagInput'

export default function ProjectForm({
  initialValues,
  submitLabel = 'Publish Project',
  onSubmit,
  onCancel,
  uploadProgress = 0,
  submitting = false,
}) {
  const [title, setTitle] = useState(initialValues?.title || '')
  const [shortDescription, setShortDescription] = useState(initialValues?.shortDescription || '')
  const [fullDescription, setFullDescription] = useState(initialValues?.fullDescription || '')
  const [problemStatement, setProblemStatement] = useState(initialValues?.problemStatement || '')
  const [proposedSolution, setProposedSolution] = useState(initialValues?.proposedSolution || '')
  const [category, setCategory] = useState(initialValues?.category || PROJECT_CATEGORIES[0])
  const [technologies, setTechnologies] = useState(initialValues?.technologies || [])
  const [status, setStatus] = useState(initialValues?.status || 'completed')
  const [githubUrl, setGithubUrl] = useState(initialValues?.githubUrl || '')
  const [liveDemoUrl, setLiveDemoUrl] = useState(initialValues?.liveDemoUrl || '')
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState(initialValues?.coverImage || '')
  const blobUrlRef = useRef(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
    }
  }, [])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const check = validateImageFile(file)
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, coverImage: check.error }))
      return
    }
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
    }
    const nextUrl = URL.createObjectURL(file)
    blobUrlRef.current = nextUrl
    setErrors((prev) => ({ ...prev, coverImage: undefined }))
    setCoverFile(file)
    setCoverPreview(nextUrl)
  }

  const validate = () => {
    const next = {}
    if (!title.trim()) next.title = 'Project title is required.'
    if (title.trim().length > 120) next.title = 'Title must be 120 characters or fewer.'
    if (!shortDescription.trim()) next.shortDescription = 'Short description is required.'
    if (shortDescription.trim().length > 300) {
      next.shortDescription = 'Short description must be 300 characters or fewer.'
    }
    if (!fullDescription.trim()) next.fullDescription = 'Full description is required.'
    if (!category) next.category = 'Please choose a category.'
    if (technologies.length === 0) {
      next.technologies = 'Add at least one technology, tool, or skill used.'
    }
    if (githubUrl && !isValidHttpUrl(githubUrl)) {
      next.githubUrl = 'Enter a valid URL starting with https:// or http://'
    }
    if (liveDemoUrl && !isValidHttpUrl(liveDemoUrl)) {
      next.liveDemoUrl = 'Enter a valid URL starting with https:// or http://'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!validate()) return

    try {
      await onSubmit(
        {
          title: title.trim(),
          shortDescription: shortDescription.trim(),
          fullDescription: fullDescription.trim(),
          problemStatement: problemStatement.trim(),
          proposedSolution: proposedSolution.trim(),
          category,
          technologies,
          status,
          githubUrl: githubUrl.trim(),
          liveDemoUrl: liveDemoUrl.trim(),
        },
        coverFile
      )
    } catch (err) {
      setFormError(err.message || 'Could not save the project. Please try again.')
    }
  }

  return (
    <form className="card form-grid" onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{formError}</span>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="proj-title" className="form-label">
          Project Title<span className="form-required">*</span>
        </label>
        <input
          id="proj-title"
          type="text"
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Campus Study Space Finder"
          maxLength={120}
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="proj-category" className="form-label">
            Category<span className="form-required">*</span>
          </label>
          <select
            id="proj-category"
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {PROJECT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="proj-status" className="form-label">
            Project Status
          </label>
          <select
            id="proj-status"
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {PROJECT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="proj-short" className="form-label">
          Short Description<span className="form-required">*</span>
        </label>
        <input
          id="proj-short"
          type="text"
          className="form-input"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="A 1–2 sentence summary shown on project cards"
          maxLength={300}
        />
        <span className="form-hint">{shortDescription.length}/300 characters</span>
        {errors.shortDescription && <span className="form-error">{errors.shortDescription}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="proj-full" className="form-label">
          Full Description<span className="form-required">*</span>
        </label>
        <textarea
          id="proj-full"
          className="form-textarea"
          value={fullDescription}
          onChange={(e) => setFullDescription(e.target.value)}
          placeholder="Explain how the project works, who it helps, and what you learned..."
          rows={5}
        />
        {errors.fullDescription && <span className="form-error">{errors.fullDescription}</span>}
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="proj-problem" className="form-label">
            Problem Statement
          </label>
          <textarea
            id="proj-problem"
            className="form-textarea"
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            placeholder="What problem does your project address?"
            rows={3}
          />
        </div>

        <div className="form-group">
          <label htmlFor="proj-solution" className="form-label">
            Proposed Solution
          </label>
          <textarea
            id="proj-solution"
            className="form-textarea"
            value={proposedSolution}
            onChange={(e) => setProposedSolution(e.target.value)}
            placeholder="How does your project solve or improve it?"
            rows={3}
          />
        </div>
      </div>

      <TagInput
        id="proj-tech"
        label="Technologies / Tools / Skills Used"
        value={technologies}
        onChange={setTechnologies}
        placeholder="e.g., React, Figma, Arduino, Python"
        suggestions={SUGGESTED_SKILLS}
        required
        error={errors.technologies}
      />

      <div className="form-group">
        <label htmlFor="proj-cover" className="form-label">
          Cover Image (JPEG, PNG, WebP, or GIF — max 5 MB)
        </label>
        <div className="upload-dropzone">
          {coverPreview && (
            <img src={coverPreview} alt="Cover preview" className="upload-preview mb-2" />
          )}
          <Upload size={22} color="#64748B" aria-hidden="true" />
          <input
            id="proj-cover"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="form-input"
            style={{ maxWidth: 340 }}
          />
          {errors.coverImage && <span className="form-error">{errors.coverImage}</span>}
          {submitting && uploadProgress > 0 && uploadProgress < 100 && (
            <div style={{ width: '100%', maxWidth: 340 }}>
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }} />
              </div>
              <span className="form-hint">Uploading image: {uploadProgress}%</span>
            </div>
          )}
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="proj-github" className="form-label">
            GitHub / Source URL (optional)
          </label>
          <input
            id="proj-github"
            type="url"
            className="form-input"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/username/project"
          />
          {errors.githubUrl && <span className="form-error">{errors.githubUrl}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="proj-demo" className="form-label">
            Live Demo / Showcase URL (optional)
          </label>
          <input
            id="proj-demo"
            type="url"
            className="form-input"
            value={liveDemoUrl}
            onChange={(e) => setLiveDemoUrl(e.target.value)}
            placeholder="https://your-project-demo.com"
          />
          {errors.liveDemoUrl && <span className="form-error">{errors.liveDemoUrl}</span>}
        </div>
      </div>

      <div className="flex-row flex-wrap mt-2">
        <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
