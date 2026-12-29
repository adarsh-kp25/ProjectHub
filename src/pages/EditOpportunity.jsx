import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getOpportunityById, updateOpportunity } from '../services/collaborationService'
import OpportunityForm from '../components/OpportunityForm'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

export default function EditOpportunity() {
  const { opportunityId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [opportunity, setOpportunity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const data = await getOpportunityById(opportunityId)
        if (active) setOpportunity(data)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [opportunityId])

  if (loading) return <Loading message="Loading collaboration opportunity..." />

  if (!opportunity) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            title="Opportunity not found"
            description="The collaboration opportunity you are trying to edit does not exist."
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

  if (opportunity.ownerId !== user?.uid) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            icon={ShieldAlert}
            title="Permission denied"
            description="Only the student who posted this opportunity can edit it."
            action={
              <Link to={`/teammates/${opportunity.id}`} className="btn btn-primary">
                View Opportunity
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  const handleSubmit = async (formData) => {
    setSubmitting(true)
    try {
      await updateOpportunity(opportunity.id, formData, user.uid)
      navigate(`/teammates/${opportunity.id}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container-narrow">
        <div className="page-header">
          <div>
            <h1>Edit Opportunity</h1>
            <p className="page-subtitle">
              Update the description, required skills, team size, or open/closed status.
            </p>
          </div>
        </div>

        <OpportunityForm
          initialValues={opportunity}
          submitLabel="Save Changes"
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/teammates/${opportunity.id}`)}
          submitting={submitting}
        />
      </div>
    </section>
  )
}
