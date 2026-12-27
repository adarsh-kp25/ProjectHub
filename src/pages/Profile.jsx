import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  BookOpen,
  Briefcase,
  Code2,
  Edit3,
  ExternalLink,
  GraduationCap,
  User,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getUserProfile } from '../services/userService'
import { getProjectsByOwner } from '../services/projectService'
import { getOpportunitiesByOwner } from '../services/collaborationService'
import { isValidHttpUrl } from '../utils/validators'
import Avatar from '../components/Avatar'
import ProjectCard from '../components/ProjectCard'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

export default function Profile() {
  const { userId } = useParams()
  const { user } = useAuth()

  const [profileData, setProfileData] = useState(null)
  const [projects, setProjects] = useState([])
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const isOwnProfile = Boolean(user?.uid && user.uid === userId)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const [prof, projs, opps] = await Promise.all([
          getUserProfile(userId),
          getProjectsByOwner(userId),
          getOpportunitiesByOwner(userId),
        ])
        if (!active) return
        setProfileData(prof)
        setProjects(projs)
        setOpportunities(opps)
      } catch (err) {
        if (active) setError(err.message || 'Could not load student profile.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [userId])

  if (loading) return <Loading message="Loading profile..." />

  if (!profileData) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            icon={User}
            title="Profile not found"
            description="We could not find a student profile matching this link."
            action={
              <Link to="/projects" className="btn btn-primary">
                Explore Projects
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  return (
    <section className="page-section">
      <div className="container">
        {error && <div className="alert alert-error mb-4">{error}</div>}

        <div className="card mb-6">
          <div className="flex-between flex-wrap" style={{ alignItems: 'flex-start', gap: 20 }}>
            <div className="flex-row flex-wrap" style={{ alignItems: 'flex-start', gap: 20 }}>
              <Avatar name={profileData.displayName} src={profileData.photoURL} size="lg" />
              <div>
                <div className="flex-row flex-wrap">
                  <h1 style={{ fontSize: '1.85rem' }}>{profileData.displayName}</h1>
                  {profileData.isDemo && <span className="badge badge-warning">Demo Profile</span>}
                </div>
                {(profileData.course || profileData.college) && (
                  <div className="flex-row flex-wrap text-muted text-sm mt-2" style={{ gap: 14 }}>
                    {profileData.course && (
                      <span className="flex-row" style={{ gap: 5 }}>
                        <BookOpen size={15} />
                        {profileData.course}
                      </span>
                    )}
                    {profileData.college && (
                      <span className="flex-row" style={{ gap: 5 }}>
                        <GraduationCap size={15} />
                        {profileData.college}
                      </span>
                    )}
                  </div>
                )}
                {profileData.bio && (
                  <p className="text-muted mt-3" style={{ maxWidth: 650 }}>
                    {profileData.bio}
                  </p>
                )}

                <div className="flex-row flex-wrap mt-4">
                  {profileData.githubUrl && isValidHttpUrl(profileData.githubUrl) && (
                    <a
                      href={profileData.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <Code2 size={15} />
                      GitHub
                    </a>
                  )}
                  {profileData.linkedinUrl && isValidHttpUrl(profileData.linkedinUrl) && (
                    <a
                      href={profileData.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <Briefcase size={15} />
                      LinkedIn
                    </a>
                  )}
                  {profileData.portfolioUrl && isValidHttpUrl(profileData.portfolioUrl) && (
                    <a
                      href={profileData.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <ExternalLink size={15} />
                      Portfolio
                    </a>
                  )}
                </div>
              </div>
            </div>

            {isOwnProfile && (
              <Link to="/profile/edit" className="btn btn-primary btn-sm">
                <Edit3 size={15} />
                Edit Profile
              </Link>
            )}
          </div>

          {(profileData.skills?.length > 0 || profileData.interests?.length > 0) && (
            <div className="grid-2 mt-6" style={{ paddingTop: 20, borderTop: '1px solid var(--color-border)' }}>
              {profileData.skills?.length > 0 && (
                <div>
                  <h2 style={{ fontSize: '0.95rem', marginBottom: 8 }}>Skills</h2>
                  <div className="tag-list">
                    {profileData.skills.map((skill) => (
                      <span key={skill} className="tag-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {profileData.interests?.length > 0 && (
                <div>
                  <h2 style={{ fontSize: '0.95rem', marginBottom: 8 }}>Interests</h2>
                  <div className="tag-list">
                    {profileData.interests.map((item) => (
                      <span key={item} className="badge badge-neutral">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Projects */}
        <div className="mb-6">
          <div className="section-header">
            <h2>Projects ({projects.length})</h2>
            {isOwnProfile && (
              <Link to="/projects/create" className="btn btn-primary btn-sm">
                Share New Project
              </Link>
            )}
          </div>
          {projects.length === 0 ? (
            <EmptyState
              title="No projects published yet"
              description={
                isOwnProfile
                  ? 'Showcase your first project to build your student portfolio.'
                  : 'This student has not published any projects yet.'
              }
            />
          ) : (
            <div className="grid-3">
              {projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>

        {/* Collaboration Opportunities */}
        <div>
          <div className="section-header">
            <h2>Collaboration Opportunities ({opportunities.length})</h2>
            {isOwnProfile && (
              <Link to="/teammates/create" className="btn btn-accent btn-sm">
                Post Opportunity
              </Link>
            )}
          </div>
          {opportunities.length === 0 ? (
            <EmptyState
              title="No collaboration posts yet"
              description="No teammate opportunities have been posted by this student."
            />
          ) : (
            <div className="list-stack">
              {opportunities.map((opp) => (
                <div key={opp.id} className="list-item-row">
                  <div>
                    <Link to={`/teammates/${opp.id}`} style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                      {opp.title}
                    </Link>
                    <p className="text-muted text-sm mt-2">{opp.description}</p>
                  </div>
                  <div className="flex-row">
                    <span className={`badge ${opp.status === 'open' ? 'badge-success' : 'badge-neutral'}`}>
                      {opp.status === 'open' ? 'Open' : 'Closed'}
                    </span>
                    <Link to={`/teammates/${opp.id}`} className="btn btn-secondary btn-sm">
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
