import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createOpportunity } from '../services/collaborationService'
import OpportunityForm from '../components/OpportunityForm'

export default function CreateOpportunity() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (formData) => {
    setSubmitting(true)
    try {
      const created = await createOpportunity(formData, user)
      navigate(`/teammates/${created.id}`)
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

        <OpportunityForm
          submitLabel="Publish Opportunity"
          onSubmit={handleSubmit}
          onCancel={() => navigate('/teammates')}
          submitting={submitting}
        />
      </div>
    </section>
  )
}
