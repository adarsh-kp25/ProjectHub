import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createProject } from '../services/projectService'
import { uploadImage } from '../services/storageService'
import ProjectForm from '../components/ProjectForm'

export default function CreateProject() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleSubmit = async (formData, coverFile) => {
    setSubmitting(true)
    setUploadProgress(0)
    try {
      let coverImage = ''
      if (coverFile) {
        coverImage = await uploadImage({
          file: coverFile,
          folder: 'projects',
          userId: user.uid,
          onProgress: setUploadProgress,
        })
      }

      const created = await createProject({ ...formData, coverImage }, user)
      navigate(`/projects/${created.id}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container-narrow">
        <div className="page-header">
          <div>
            <h1>Share Your Project</h1>
            <p className="page-subtitle">
              Showcase what you have built—software, design case studies, hardware prototypes, or
              academic research.
            </p>
          </div>
        </div>

        <ProjectForm
          submitLabel="Publish Project"
          onSubmit={handleSubmit}
          onCancel={() => navigate('/projects')}
          submitting={submitting}
          uploadProgress={uploadProgress}
        />
      </div>
    </section>
  )
}
