import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '../constants/projectOptions'

export function isValidHttpUrl(value) {
  if (!value || !value.trim()) return true
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function normalizeUrl(value) {
  if (!value || !value.trim()) return ''
  const trimmed = value.trim()
  if (isValidHttpUrl(trimmed)) return trimmed
  return ''
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

export function validateImageFile(file) {
  if (!file) return { valid: true }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Please upload a JPEG, PNG, WebP, or GIF image.',
    }
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image must be smaller than 5 MB.',
    }
  }
  return { valid: true }
}

export function parseTagList(input) {
  if (Array.isArray(input)) {
    return [...new Set(input.map((item) => String(item).trim()).filter(Boolean))]
  }
  return [
    ...new Set(
      String(input || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    ),
  ]
}

export function formatDate(value) {
  if (!value) return 'Recently'
  let date
  if (typeof value?.toDate === 'function') {
    date = value.toDate()
  } else if (value?.seconds) {
    date = new Date(value.seconds * 1000)
  } else {
    date = new Date(value)
  }
  if (Number.isNaN(date.getTime())) return 'Recently'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function toMillis(value) {
  if (!value) return 0
  if (typeof value?.toMillis === 'function') return value.toMillis()
  if (value?.seconds) return value.seconds * 1000
  const parsed = new Date(value).getTime()
  return Number.isNaN(parsed) ? 0 : parsed
}

export function getInitials(name) {
  if (!name) return 'S'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Failed to read the selected image.'))
    reader.readAsDataURL(file)
  })
}
