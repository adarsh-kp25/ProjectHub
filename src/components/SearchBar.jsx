import { Search, X } from 'lucide-react'

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search projects by title, skill, or keyword...',
  buttonLabel,
}) {
  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit?.(value)
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <Search size={18} color="#64748B" aria-hidden="true" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onChange('')}
          aria-label="Clear search"
          style={{ padding: 6, border: 'none', borderRadius: 6, display: 'inline-flex' }}
        >
          <X size={16} />
        </button>
      )}
      {buttonLabel && (
        <button type="submit" className="btn btn-primary btn-sm">
          {buttonLabel}
        </button>
      )}
    </form>
  )
}
