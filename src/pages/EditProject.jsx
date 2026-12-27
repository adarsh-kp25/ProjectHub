import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getProjectById, updateProject } from '../services/projectService'
import { uploadImage } from '../services/storageService'
import ProjectForm from '../components/ProjectForm'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

export default function EditProject() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const data = await getProjectById(projectId)
        if (active) setProject(data)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [projectId])

  if (loading) return <Loading message="Loading project..." />

  if (!project) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            title="Project not found"
            description="The project you are trying to edit does not exist."
            action={
              <Link to="/projects" className="btn btn-primary">
                Back to Explore Projects
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  if (project.ownerId !== user?.uid) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            icon={ShieldAlert}
            title="Permission denied"
            description="Only the student who created this project can edit it."
            action={
              <Link to={`/projects/${project.id}`} className="btn btn-primary">
                View Project
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  const handleSubmit = async (formData, coverFile) => {
    setSubmitting(true)
    setUploadProgress(0)
    try {
      let coverImage = project.coverImage || ''
      if (coverFile) {
        coverImage = await uploadImage({
          file: coverFile,
          folder: 'projects',
          userId: user.uid,
          onProgress: setUploadProgress,
        })
      }

      await updateProject(project.id, { ...formData, coverImage }, user.uid)
      navigate(`/projects/${project.id}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container-narrow">
        <div className="page-header">
          <div>
            <h1>Edit Project</h1>
            <p className="page-subtitle">Update details, technologies, or replace the cover image.</p>
          </div>
        </div>

        <ProjectForm
          initialValues={project}
          submitLabel="Save Changes"
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/projects/${project.id}`)}
          submitting={submitting}
          uploadProgress={uploadProgress}
        />
      </div>
    </section>
  )
}
