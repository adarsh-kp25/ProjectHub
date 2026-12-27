import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus, RotateCcw, Users } from 'lucide-react'
import { PROJECT_CATEGORIES, getCategoryStyle } from '../constants/projectOptions'
import { getOpportunities } from '../services/collaborationService'
import Avatar from '../components/Avatar'
import SearchBar from '../components/SearchBar'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

export default function FindTeammates() {
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [skill, setSkill] = useState('all')
  const [onlyOpen, setOnlyOpen] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const list = await getOpportunities()
        if (active) setOpportunities(list)
      } catch (err) {
        if (active) setError(err.message || 'Could not load collaboration opportunities.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const allSkills = useMemo(() => {
    const set = new Set()
    opportunities.forEach((o) => {
      ;(o.requiredSkills || []).forEach((s) => set.add(s))
    })
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [opportunities])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return opportunities.filter((o) => {
      if (onlyOpen && o.status !== 'open') return false
      if (category !== 'all' && o.category !== category) return false
      if (skill !== 'all') {
        const hasSkill = (o.requiredSkills || []).some(
          (s) => s.toLowerCase() === skill.toLowerCase()
        )
        if (!hasSkill) return false
      }
      if (q) {
        const text = [o.title, o.description, o.category, o.ownerName, ...(o.requiredSkills || [])]
          .join(' ')
          .toLowerCase()
        if (!text.includes(q)) return false
      }
      return true
    })
  }, [opportunities, query, category, skill, onlyOpen])

  const clearFilters = () => {
    setQuery('')
    setCategory('all')
    setSkill('all')
    setOnlyOpen(false)
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Find Teammates</h1>
            <p className="page-subtitle">
              Join student-led projects or post an open call for designers, developers, hardware
              builders, and researchers.
            </p>
          </div>
          <Link to="/teammates/create" className="btn btn-accent">
            <Plus size={18} />
            Post Opportunity
          </Link>
        </div>

        <div className="filter-panel">
          <div className="filter-controls-row" style={{ gridTemplateColumns: '2fr 1.1fr 1.1fr auto auto' }}>
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search ideas, skills, or creators..."
            />

            <select
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {PROJECT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              aria-label="Filter by required skill"
            >
              <option value="all">All Required Skills</option>
              {allSkills.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <label
              className="flex-row text-sm"
              style={{
                cursor: 'pointer',
                userSelect: 'none',
                fontWeight: 500,
                whiteSpace: 'nowrap',
              }}
            >
              <input
                type="checkbox"
                checked={onlyOpen}
                onChange={(e) => setOnlyOpen(e.target.checked)}
              />
              Open only
            </label>

            <button type="button" className="btn btn-secondary" onClick={clearFilters}>
              <RotateCcw size={15} />
              Clear
            </button>
          </div>
        </div>

        {loading ? (
          <Loading message="Loading collaboration opportunities..." />
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No collaboration opportunities found"
            description="Try removing some filters or post a new opportunity to invite teammates."
            action={
              <div className="flex-row flex-wrap" style={{ justifyContent: 'center' }}>
                <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                  Clear Filters
                </button>
                <Link to="/teammates/create" className="btn btn-accent">
                  Post Opportunity
                </Link>
              </div>
            }
          />
        ) : (
          <div className="grid-2">
            {filtered.map((opp) => {
              const catStyle = getCategoryStyle(opp.category)
              return (
                <article key={opp.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="flex-between flex-wrap">
                    <span
                      className="badge"
                      style={{
                        backgroundColor: catStyle.bg,
                        color: catStyle.text,
                        borderColor: catStyle.border,
                      }}
                    >
                      {opp.category}
                    </span>
                    <div className="flex-row" style={{ gap: 6 }}>
                      {opp.isDemo && <span className="badge badge-warning">Demo</span>}
                      <span className={`badge ${opp.status === 'open' ? 'badge-success' : 'badge-neutral'}`}>
                        {opp.status === 'open' ? 'Open' : 'Closed'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 style={{ fontSize: '1.2rem' }}>
                      <Link to={`/teammates/${opp.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {opp.title}
                      </Link>
                    </h2>
                    <p className="text-muted text-sm mt-2">{opp.description}</p>
                  </div>

                  <div className="text-sm" style={{ fontWeight: 600, color: 'var(--color-text)' }}>
                    Teammates needed: {opp.teamSize}
                  </div>

                  {opp.requiredSkills?.length > 0 && (
                    <div className="tag-list">
                      {opp.requiredSkills.map((s) => (
                        <span key={s} className="tag-chip">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="project-card-footer" style={{ paddingTop: 14 }}>
                    <Link
                      to={`/profile/${opp.ownerId}`}
                      className="creator-mini"
                      style={{ textDecoration: 'none' }}
                    >
                      <Avatar name={opp.ownerName} src={opp.ownerPhoto} size="sm" />
                      <span>{opp.ownerName || 'Student'}</span>
                    </Link>

                    <Link to={`/teammates/${opp.id}`} className="btn btn-primary btn-sm">
                      {opp.status === 'open' ? 'View & Join' : 'View Details'}
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
