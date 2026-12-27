import { getInitials } from '../utils/validators'

export default function Avatar({ name, src, size = 'sm' }) {
  const sizeClass = size === 'lg' ? 'avatar-lg' : size === 'md' ? 'avatar-md' : 'avatar-sm'

  if (src) {
    return (
      <img
        src={src}
        alt={name ? `${name}'s avatar` : 'User avatar'}
        className={`avatar ${sizeClass}`}
      />
    )
  }

  return (
    <span className={`avatar ${sizeClass}`} aria-hidden="true">
      {getInitials(name)}
    </span>
  )
}
