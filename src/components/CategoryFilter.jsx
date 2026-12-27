import { PROJECT_CATEGORIES } from '../constants/projectOptions'

export default function CategoryFilter({ selected, onChange }) {
  return (
    <div className="category-pills" role="group" aria-label="Filter by category">
      <button
        type="button"
        className={`category-pill ${selected === 'all' ? 'active' : ''}`}
        onClick={() => onChange('all')}
      >
        All Categories
      </button>
      {PROJECT_CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          className={`category-pill ${selected === category ? 'active' : ''}`}
          onClick={() => onChange(category)}
        >
          {category}
        </button>
      ))}
    </div>
  )
}
