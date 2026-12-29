import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, RotateCcw, SearchX } from 'lucide-react'
import { PROJECT_STATUSES } from '../constants/projectOptions'
import { getProjects } from '../services/projectService'
import { toMillis } from '../utils/validators'
import SearchBar from '../components/SearchBar'
import CategoryFilter from '../components/CategoryFilter'
import ProjectCard from '../components/ProjectCard'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

const PAGE_SIZE = 6

export default function ExploreProjects() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Single source of truth: URL query parameters
  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || 'all'
  const technology = searchParams.get('tech') || 'all'
  const status = searchParams.get('status') || 'all'
  const sortBy = searchParams.get('sort') || 'newest'

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const list = await getProjects()
        if (active) setProjects(list)
      } catch (err) {
        if (active) setError(err.message || 'Failed to load projects.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const updateParam = (key, value, defaultValue = 'all') => {
    const next = new URLSearchParams(searchParams)
    const trimmed = typeof value === 'string' ? value : ''
    if (!trimmed || trimmed === defaultValue) {
      next.delete(key)
    } else {
      next.set(key, trimmed)
    }
    setSearchParams(next, { replace: true })
    setVisibleCount(PAGE_SIZE)
  }

  const allTechnologies = useMemo(() => {
    const set = new Set()
    projects.forEach((p) => {
      ;(p.technologies || []).forEach((t) => set.add(t))
    })
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [projects])

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = projects.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (status !== 'all' && p.status !== status) return false
      if (technology !== 'all') {
        const hasTech = (p.technologies || []).some(
          (t) => t.toLowerCase() === technology.toLowerCase()
        )
        if (!hasTech) return false
      }
      if (q) {
        const haystack = [
          p.title,
          p.shortDescription,
          p.category,
          p.ownerName,
          ...(p.technologies || []),
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })

    const sorted = [...filtered]
    if (sortBy === 'oldest') {
      sorted.sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt))
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')))
    } else {
      sorted.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
    }
    return sorted
  }, [projects, query, category, technology, status, sortBy])

  const clearFilters = () => {
    setVisibleCount(PAGE_SIZE)
    setSearchParams({}, { replace: true })
  }

  const hasActiveFilters =
    Boolean(query.trim()) || category !== 'all' || technology !== 'all' || status !== 'all'

  const shownProjects = filteredProjects.slice(0, visibleCount)

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Explore Projects</h1>
            <p className="page-subtitle">
              Discover work created by students in software, design, AI, hardware, research, and
              more.
            </p>
          </div>
          <Link to="/projects/create" className="btn btn-primary">
            <Plus size={18} />
            Share Your Project
          </Link>
        </div>

        <div className="filter-panel">
          <div className="filter-controls-row">
            <SearchBar
              value={query}
              onChange={(val) => updateParam('q', val, '')}
              placeholder="Search by title, keyword, or creator..."
            />

            <select
              className="form-select"
              value={technology}
              onChange={(e) => updateParam('tech', e.target.value, 'all')}
              aria-label="Filter by technology"
            >
              <option value="all">All Technologies</option>
              {allTechnologies.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              value={status}
              onChange={(e) => updateParam('status', e.target.value, 'all')}
              aria-label="Filter by project status"
            >
              <option value="all">All Statuses</option>
              {PROJECT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value, 'newest')}
              aria-label="Sort projects"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearFilters}
              disabled={!hasActiveFilters && sortBy === 'newest'}
            >
              <RotateCcw size={15} />
              Clear
            </button>
          </div>

          <CategoryFilter
            selected={category}
            onChange={(nextCategory) => updateParam('category', nextCategory, 'all')}
          />
        </div>

        {loading ? (
          <Loading message="Loading student projects..." />
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : shownProjects.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching projects found"
            description="Try adjusting your search keywords, changing the category, or clearing the filters."
            action={
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear Filters
              </button>
            }
          />
        ) : (
          <>
            <p className="text-muted text-sm mb-4">
              Showing {shownProjects.length} of {filteredProjects.length}{' '}
              {filteredProjects.length === 1 ? 'project' : 'projects'}
            </p>
            <div className="grid-3">
              {shownProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>

            {visibleCount < filteredProjects.length && (
              <div className="text-center mt-6">
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  Load More Projects ({filteredProjects.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
