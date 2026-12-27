import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'
import { readDemoDb, writeDemoDb } from './demoStore'
import { normalizeUrl } from '../utils/validators'

export async function getUserProfile(uid) {
  if (!uid) return null

  if (isFirebaseConfigured && db) {
    const snap = await getDoc(doc(db, 'users', uid))
    if (!snap.exists()) return null
    return { uid: snap.id, ...snap.data() }
  }

  const demo = readDemoDb()
  return demo.users.find((u) => u.uid === uid) || null
}

export async function createUserProfile(uid, profileData) {
  const cleanProfile = {
    uid,
    displayName: String(profileData.displayName || '').trim(),
    email: String(profileData.email || '').trim().toLowerCase(),
    college: String(profileData.college || '').trim(),
    course: String(profileData.course || '').trim(),
    bio: String(profileData.bio || '').trim(),
    skills: Array.isArray(profileData.skills) ? profileData.skills : [],
    interests: Array.isArray(profileData.interests) ? profileData.interests : [],
    photoURL: profileData.photoURL || '',
    githubUrl: normalizeUrl(profileData.githubUrl),
    linkedinUrl: normalizeUrl(profileData.linkedinUrl),
    portfolioUrl: normalizeUrl(profileData.portfolioUrl),
  }

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'users', uid), {
      ...cleanProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { ...cleanProfile, createdAt: new Date().toISOString() }
  }

  const demo = readDemoDb()
  const existingIdx = demo.users.findIndex((u) => u.uid === uid)
  const record = {
    ...cleanProfile,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  if (existingIdx >= 0) {
    demo.users[existingIdx] = record
  } else {
    demo.users.push(record)
  }
  writeDemoDb(demo)
  return record
}

export async function updateUserProfile(uid, updates) {
  if (!uid) throw new Error('User ID is required to update profile.')

  const cleanUpdates = {
    displayName: String(updates.displayName || '').trim(),
    college: String(updates.college || '').trim(),
    course: String(updates.course || '').trim(),
    bio: String(updates.bio || '').trim(),
    skills: Array.isArray(updates.skills) ? updates.skills : [],
    interests: Array.isArray(updates.interests) ? updates.interests : [],
    githubUrl: normalizeUrl(updates.githubUrl),
    linkedinUrl: normalizeUrl(updates.linkedinUrl),
    portfolioUrl: normalizeUrl(updates.portfolioUrl),
  }

  if (updates.photoURL !== undefined) {
    cleanUpdates.photoURL = updates.photoURL
  }

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'users', uid), {
      ...cleanUpdates,
      updatedAt: serverTimestamp(),
    })
    return getUserProfile(uid)
  }

  const demo = readDemoDb()
  const idx = demo.users.findIndex((u) => u.uid === uid)
  if (idx === -1) throw new Error('User profile not found.')
  demo.users[idx] = {
    ...demo.users[idx],
    ...cleanUpdates,
    updatedAt: new Date().toISOString(),
  }
  writeDemoDb(demo)
  return demo.users[idx]
}

export function calculateProfileCompletion(profile) {
  if (!profile) return { percent: 0, missing: ['Profile details'] }
  const checks = [
    { label: 'Full name', done: Boolean(profile.displayName?.trim()) },
    { label: 'College / university', done: Boolean(profile.college?.trim()) },
    { label: 'Course / department', done: Boolean(profile.course?.trim()) },
    { label: 'Short bio', done: Boolean(profile.bio?.trim()) },
    { label: 'At least one skill', done: Array.isArray(profile.skills) && profile.skills.length > 0 },
    { label: 'Profile picture', done: Boolean(profile.photoURL) },
    {
      label: 'A social or portfolio link',
      done: Boolean(profile.githubUrl || profile.linkedinUrl || profile.portfolioUrl),
    },
  ]
  const doneCount = checks.filter((c) => c.done).length
  return {
    percent: Math.round((doneCount / checks.length) * 100),
    missing: checks.filter((c) => !c.done).map((c) => c.label),
  }
}
