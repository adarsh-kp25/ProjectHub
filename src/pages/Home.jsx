import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  Globe,
  Palette,
  PenTool,
  Rocket,
  Smartphone,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'
import { PROJECT_CATEGORIES, getCategoryStyle } from '../constants/projectOptions'
import { getProjects } from '../services/projectService'
import { toMillis } from '../utils/validators'
import SearchBar from '../components/SearchBar'
import ProjectCard from '../components/ProjectCard'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

const CATEGORY_ICONS = {
  'Programming & Software': Code2,
  'Web Development': Globe,
  'App Development': Smartphone,
  'UI/UX Design': PenTool,
  'Graphic & Creative Design': Palette,
  'AI & Machine Learning': Sparkles,
  'IoT & Hardware': Cpu,
  'Electronics & Robotics': Zap,
  'Research & Academic': BookOpen,
  'Other Innovative Projects': Rocket,
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const list = await getProjects()
        if (active) setProjects(list)
      } catch (err) {
        if (active) setError(err.message || 'Could not load projects right now.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const handleSearch = (query) => {
    const trimmed = String(query || '').trim()
    navigate(trimmed ? `/projects?q=${encodeURIComponent(trimmed)}` : '/projects')
  }

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3)
  const recentProjects = [...projects]
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
    .slice(0, 3)

  return (
    <>
      {/* HERO */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-inner">
            <span className="hero-eyebrow">
              <Rocket size={15} />
              For students across every discipline
            </span>
            <h1 className="hero-title">
              Discover. Showcase. <span className="hero-title-accent">Collaborate.</span>
            </h1>
            <p className="hero-description">
              ProjectHub brings together student builders, designers, researchers, and engineers to
              share real work, explore ideas across fields, and find teammates for their next big
              project.
            </p>
            <div className="hero-ctas">
              <Link to="/projects" className="btn btn-primary btn-lg">
                Explore Projects
                <ArrowRight size={18} />
              </Link>
              <Link to="/projects/create" className="btn btn-secondary btn-lg">
                Share Your Project
              </Link>
            </div>
            <div className="hero-search-form">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={handleSearch}
                placeholder="Search projects (e.g., React, Figma, Arduino, AI)..."
                buttonLabel="Search"
              />
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Explore by Category</h2>
              <p>Projects from coding, design, hardware, research, and creative fields.</p>
            </div>
            <Link to="/projects" className="btn btn-ghost btn-sm">
              View all projects
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="category-grid">
            {PROJECT_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category] || Rocket
              const style = getCategoryStyle(category)
              return (
                <Link
                  key={category}
                  to={`/projects?category=${encodeURIComponent(category)}`}
                  className="category-card"
                >
                  <span
                    className="category-icon-box"
                    style={{ backgroundColor: style.bg, color: style.text }}
                  >
                    <Icon size={20} />
                  </span>
                  <span className="category-card-name">{category}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="home-section home-section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Featured Projects</h2>
              <p>Highlighted work shared by students across different backgrounds.</p>
            </div>
            <Link to="/projects" className="btn btn-secondary btn-sm">
              Browse All
            </Link>
          </div>

          {loading ? (
            <Loading message="Loading projects..." />
          ) : error ? (
            <div className="alert alert-error">{error}</div>
          ) : featuredProjects.length > 0 ? (
            <div className="grid-3">
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : recentProjects.length > 0 ? (
            <div className="grid-3">
              {recentProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No projects yet"
              description="Be the first student to publish a project on ProjectHub."
              action={
                <Link to="/projects/create" className="btn btn-primary">
                  Share Your Project
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* RECENTLY ADDED */}
      {!loading && !error && recentProjects.length > 0 && (
        <section className="home-section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2>Recently Added</h2>
                <p>The latest projects published by students.</p>
              </div>
              <Link to="/projects?sort=newest" className="btn btn-ghost btn-sm">
                See latest
                <ArrowRight size={15} />
              </Link>
            </div>
            <div className="grid-3">
              {recentProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FIND TEAMMATES PROMO */}
      <section className="home-section home-section-alt">
        <div className="container">
          <div className="collab-promo-card">
            <div>
              <span className="badge badge-accent mb-4">
                <Users size={14} />
                Cross-Field Collaboration
              </span>
              <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', marginBottom: 12 }}>
                Have an idea? Find teammates with the skills you need.
              </h2>
              <p className="text-muted" style={{ maxWidth: 520, marginBottom: 20 }}>
                Great student projects rarely come from one discipline alone. Pair developers with
                UI/UX designers, hardware builders with researchers, and writers with creators.
              </p>
              <div className="flex-row flex-wrap">
                <Link to="/teammates" className="btn btn-accent">
                  Find Teammates
                  <ArrowRight size={16} />
                </Link>
                <Link to="/teammates/create" className="btn btn-secondary">
                  Post an Opportunity
                </Link>
              </div>
            </div>
            <div className="card" style={{ background: 'var(--color-bg)' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>Who collaborates on ProjectHub?</h3>
              <ul className="form-grid" style={{ gap: 10 }}>
                <li className="text-sm text-muted">
                  <strong style={{ color: 'var(--color-text)' }}>Developers &amp; Engineers</strong>{' '}
                  building web, mobile, and embedded systems
                </li>
                <li className="text-sm text-muted">
                  <strong style={{ color: 'var(--color-text)' }}>Designers &amp; Creatives</strong>{' '}
                  crafting UI/UX, branding, and visual storytelling
                </li>
                <li className="text-sm text-muted">
                  <strong style={{ color: 'var(--color-text)' }}>Researchers &amp; Analysts</strong>{' '}
                  contributing data, experiments, and academic writing
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>How ProjectHub Works</h2>
              <p>Three simple steps from idea to showcase.</p>
            </div>
          </div>
          <div className="steps-grid">
            <div className="step-card">
              <span className="step-number">1</span>
              <h3>Create Your Profile</h3>
              <p className="text-muted text-sm">
                Add your college, field of study, skills, and portfolio links so other students know
                what you build.
              </p>
            </div>
            <div className="step-card">
              <span className="step-number">2</span>
              <h3>Showcase Your Work</h3>
              <p className="text-muted text-sm">
                Publish completed projects, prototypes, design case studies, or research work with
                clear problem-and-solution writeups.
              </p>
            </div>
            <div className="step-card">
              <span className="step-number">3</span>
              <h3>Build Together</h3>
              <p className="text-muted text-sm">
                Post open collaboration opportunities, receive join requests, and manage your team
                with built-in notifications.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
