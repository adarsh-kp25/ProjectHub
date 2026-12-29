import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { PROJECT_CATEGORIES, SUGGESTED_SKILLS } from '../constants/projectOptions'
import TagInput from './TagInput'

export default function OpportunityForm({
  initialValues,
  submitLabel = 'Publish Opportunity',
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const [title, setTitle] = useState(initialValues?.title || '')
  const [description, setDescription] = useState(initialValues?.description || '')
  const [category, setCategory] = useState(initialValues?.category || PROJECT_CATEGORIES[0])
  const [requiredSkills, setRequiredSkills] = useState(initialValues?.requiredSkills || [])
  const [teamSize, setTeamSize] = useState(initialValues?.teamSize || 2)
  const [additionalInfo, setAdditionalInfo] = useState(initialValues?.additionalInfo || '')
  const [status, setStatus] = useState(initialValues?.status || 'open')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const validate = () => {
    const next = {}
    if (!title.trim()) next.title = 'Opportunity title is required.'
    if (title.trim().length > 120) next.title = 'Title must be 120 characters or fewer.'
    if (!description.trim()) next.description = 'Project description is required.'
    if (requiredSkills.length === 0) {
      next.requiredSkills = 'Add at least one skill you are looking for.'
    }
    const size = Number(teamSize)
    if (!Number.isInteger(size) || size < 1 || size > 20) {
      next.teamSize = 'Enter a whole number between 1 and 20.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!validate()) return

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        requiredSkills,
        teamSize: Number(teamSize),
        additionalInfo: additionalInfo.trim(),
        status,
      })
    } catch (err) {
      setFormError(err.message || 'Could not save collaboration opportunity.')
    }
  }

  return (
    <form className="card form-grid" onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{formError}</span>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="opp-title" className="form-label">
          Opportunity Title<span className="form-required">*</span>
        </label>
        <input
          id="opp-title"
          type="text"
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Looking for a UI/UX Designer for a Campus Events App"
          maxLength={120}
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="opp-category" className="form-label">
            Category<span className="form-required">*</span>
          </label>
          <select
            id="opp-category"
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
        </div>

        <div className="form-group">
          <label htmlFor="opp-size" className="form-label">
            Teammates Needed<span className="form-required">*</span>
          </label>
          <input
            id="opp-size"
            type="number"
            min={1}
            max={20}
            className="form-input"
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
          />
          {errors.teamSize && <span className="form-error">{errors.teamSize}</span>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="opp-desc" className="form-label">
          Project Description<span className="form-required">*</span>
        </label>
        <textarea
          id="opp-desc"
          className="form-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Explain the idea, current progress, and how teammates will contribute..."
          rows={4}
        />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <TagInput
        id="opp-skills"
        label="Required Skills"
        value={requiredSkills}
        onChange={setRequiredSkills}
        placeholder="e.g., Figma, React, Hardware Prototyping"
        suggestions={SUGGESTED_SKILLS}
        required
        error={errors.requiredSkills}
      />

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="opp-status" className="form-label">
            Status
          </label>
          <select
            id="opp-status"
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="open">Open (Accepting Requests)</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="opp-extra" className="form-label">
          Additional Information (optional)
        </label>
        <textarea
          id="opp-extra"
          className="form-textarea"
          value={additionalInfo}
          onChange={(e) => setAdditionalInfo(e.target.value)}
          placeholder="Time commitment, hackathon deadline, preferred meeting schedule..."
          rows={3}
        />
      </div>

      <div className="flex-row flex-wrap mt-2">
        <button type="submit" className="btn btn-accent btn-lg" disabled={submitting}>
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
