import { Link } from 'react-router-dom'
import { ArrowRight, Layers } from 'lucide-react'
import { getCategoryStyle } from '../constants/projectOptions'
import Avatar from './Avatar'

export default function ProjectCard({ project }) {
  const catStyle = getCategoryStyle(project.category)
  const techList = Array.isArray(project.technologies) ? project.technologies : []

  return (
    <article className="project-card">
      <Link to={`/projects/${project.id}`} className="project-card-media" aria-label={project.title}>
        {project.coverImage ? (
          <img src={project.coverImage} alt={`${project.title} cover`} loading="lazy" />
        ) : (
          <div className="project-card-placeholder">
            <Layers size={32} aria-hidden="true" />
            <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{project.category}</span>
          </div>
        )}
      </Link>

      <div className="project-card-body">
        <div className="project-card-meta">
          <span
            className="badge"
            style={{
              backgroundColor: catStyle.bg,
              color: catStyle.text,
              borderColor: catStyle.border,
            }}
          >
            {project.category}
          </span>
          {project.isDemo && (
            <span className="badge badge-warning" title="Sample item shown in Local Demo Mode">
              Demo
            </span>
          )}
        </div>

        <h3 className="project-card-title">
          <Link to={`/projects/${project.id}`}>{project.title}</Link>
        </h3>

        <p className="project-card-desc">{project.shortDescription}</p>

        {techList.length > 0 && (
          <div className="tag-list">
            {techList.slice(0, 3).map((tech) => (
              <span key={tech} className="tag-chip">
                {tech}
              </span>
            ))}
            {techList.length > 3 && <span className="tag-chip">+{techList.length - 3}</span>}
          </div>
        )}

        <div className="project-card-footer">
          <Link
            to={`/profile/${project.ownerId}`}
            className="creator-mini"
            style={{ textDecoration: 'none' }}
          >
            <Avatar name={project.ownerName} src={project.ownerPhoto} size="sm" />
            <span>{project.ownerName || 'Student Creator'}</span>
          </Link>

          <Link
            to={`/projects/${project.id}`}
            className="flex-row"
            style={{ fontSize: '0.86rem', fontWeight: 600, gap: 4, flexShrink: 0 }}
          >
            Details
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  )
}
