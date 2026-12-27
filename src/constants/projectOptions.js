export const PROJECT_CATEGORIES = [
  'Programming & Software',
  'Web Development',
  'App Development',
  'UI/UX Design',
  'Graphic & Creative Design',
  'AI & Machine Learning',
  'IoT & Hardware',
  'Electronics & Robotics',
  'Research & Academic',
  'Other Innovative Projects',
]

export const PROJECT_STATUSES = [
  { value: 'completed', label: 'Completed' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'prototype', label: 'Prototype' },
  { value: 'idea', label: 'Concept / Idea' },
]

export const SUGGESTED_SKILLS = [
  'React',
  'JavaScript',
  'Python',
  'Node.js',
  'Firebase',
  'Flutter',
  'UI/UX Design',
  'Figma',
  'Adobe Illustrator',
  'Branding',
  'Machine Learning',
  'Data Analysis',
  'Arduino',
  'ESP32',
  'CAD / 3D Modeling',
  'Robotics',
  'Academic Writing',
  'Video Editing',
  'HTML & CSS',
  'Java',
]

export const CATEGORY_COLORS = {
  'Programming & Software': { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
  'Web Development': { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' },
  'App Development': { bg: '#F5F3FF', text: '#6D28D9', border: '#DDD6FE' },
  'UI/UX Design': { bg: '#FDF2F8', text: '#BE185D', border: '#FBCFE8' },
  'Graphic & Creative Design': { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA' },
  'AI & Machine Learning': { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' },
  'IoT & Hardware': { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
  'Electronics & Robotics': { bg: '#F0FDFA', text: '#0F766E', border: '#99F6E4' },
  'Research & Academic': { bg: '#F8FAFC', text: '#334155', border: '#CBD5E1' },
  'Other Innovative Projects': { bg: '#FEFCE8', text: '#A16207', border: '#FEF08A' },
}

export function getCategoryStyle(category) {
  return (
    CATEGORY_COLORS[category] || {
      bg: '#EFF6FF',
      text: '#2563EB',
      border: '#BFDBFE',
    }
  )
}

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
