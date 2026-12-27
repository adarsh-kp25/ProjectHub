import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { PROJECT_CATEGORIES, SUGGESTED_SKILLS } from '../constants/projectOptions'
import { useAuth } from '../context/AuthContext'
import { createOpportunity } from '../services/collaborationService'
import TagInput from '../components/TagInput'

export default function CreateOpportunity() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(PROJECT_CATEGORIES[0])
  const [requiredSkills, setRequiredSkills] = useState([])
  const [teamSize, setTeamSize] = useState(2)
  const [additionalInfo, setAdditionalInfo] = useState('')
  const [status, setStatus] = useState('open')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (!title.trim()) next.title = 'Opportunity title is required.'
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

    setSubmitting(true)
    try {
      const created = await createOpportunity(
        {
          title: title.trim(),
          description: description.trim(),
          category,
          requiredSkills,
          teamSize: Number(teamSize),
          additionalInfo: additionalInfo.trim(),
          status,
        },
        user
      )
      navigate(`/teammates/${created.id}`)
    } catch (err) {
      setFormError(err.message || 'Could not create collaboration opportunity.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container-narrow">
        <div className="page-header">
          <div>
            <h1>Post Collaboration Opportunity</h1>
            <p className="page-subtitle">
              Describe your project idea and the skills you are looking for in teammates.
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
              {submitting ? 'Publishing...' : 'Publish Opportunity'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => navigate('/teammates')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
