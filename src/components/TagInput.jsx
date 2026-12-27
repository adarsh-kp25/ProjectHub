import { useState } from 'react'
import { Plus, X } from 'lucide-react'

export default function TagInput({
  id,
  label,
  value = [],
  onChange,
  placeholder = 'Type a skill or tool and press Enter',
  suggestions = [],
  required = false,
  error,
}) {
  const [input, setInput] = useState('')

  const addTag = (raw) => {
    const clean = String(raw || '').trim()
    if (!clean) return
    if (value.some((tag) => tag.toLowerCase() === clean.toLowerCase())) {
      setInput('')
      return
    }
    onChange([...value, clean])
    setInput('')
  }

  const removeTag = (tagToRemove) => {
    onChange(value.filter((tag) => tag !== tagToRemove))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(input)
    }
  }

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={id} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <div className="flex-row">
        <input
          id={id}
          type="text"
          className="form-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => addTag(input)}
          aria-label="Add tag"
        >
          <Plus size={16} />
          Add
        </button>
      </div>

      {value.length > 0 && (
        <div className="tag-list mt-2">
          {value.map((tag) => (
            <span key={tag} className="tag-chip tag-chip-removable">
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Remove ${tag}`}
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="tag-list mt-2">
          {suggestions
            .filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()))
            .slice(0, 8)
            .map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="tag-chip"
                style={{ border: '1px solid var(--color-border)', cursor: 'pointer' }}
                onClick={() => addTag(suggestion)}
              >
                + {suggestion}
              </button>
            ))}
        </div>
      )}

      {error && <span className="form-error">{error}</span>}
    </div>
  )
}
