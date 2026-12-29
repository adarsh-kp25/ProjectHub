import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'
import { readDemoDb, writeDemoDb } from './demoStore'
import { normalizeUrl } from '../utils/validators'

const BATCH_LIMIT = 450

function stripPrivateFields(data) {
  if (!data) return null
  const { email: _ignoredEmail, password: _ignoredPwd, passwordHash: _ignoredHash, ...publicData } =
    data
  return publicData
}

export async function getUserProfile(uid) {
  if (!uid) return null

  if (isFirebaseConfigured && db) {
    const snap = await getDoc(doc(db, 'users', uid))
    if (!snap.exists()) return null
    return { uid: snap.id, ...stripPrivateFields(snap.data()) }
  }

  const demo = readDemoDb()
  const found = demo.users.find((u) => u.uid === uid)
  return found ? stripPrivateFields(found) : null
}

export async function getPrivateAccount(uid) {
  if (!uid) return null

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'users', uid, 'private', 'account'))
      if (!snap.exists()) return null
      return snap.data()
    } catch {
      return null
    }
  }

  const demo = readDemoDb()
  const found = demo.users.find((u) => u.uid === uid)
  return found ? { email: found.email || '' } : null
}

export async function createUserProfile(uid, profileData) {
  const email = String(profileData.email || '').trim().toLowerCase()
  const publicProfile = {
    uid,
    displayName: String(profileData.displayName || '').trim(),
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
    const batch = writeBatch(db)
    batch.set(doc(db, 'users', uid), {
      ...publicProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    if (email) {
      batch.set(doc(db, 'users', uid, 'private', 'account'), {
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }
    await batch.commit()
    return { ...publicProfile, createdAt: new Date().toISOString() }
  }

  const demo = readDemoDb()
  const existingIdx = demo.users.findIndex((u) => u.uid === uid)
  const record = {
    ...publicProfile,
    email,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  if (existingIdx >= 0) {
    demo.users[existingIdx] = record
  } else {
    demo.users.push(record)
  }
  writeDemoDb(demo)
  return stripPrivateFields(record)
}

async function syncOwnerMetadata(uid, displayName, photoURL) {
  if (!uid) return

  if (isFirebaseConfigured && db) {
    const [projSnap, collabSnap] = await Promise.all([
      getDocs(query(collection(db, 'projects'), where('ownerId', '==', uid))),
      getDocs(query(collection(db, 'collaborationPosts'), where('ownerId', '==', uid))),
    ])

    const allRefs = [...projSnap.docs, ...collabSnap.docs].map((d) => d.ref)
    for (let i = 0; i < allRefs.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db)
      allRefs.slice(i, i + BATCH_LIMIT).forEach((ref) => {
        batch.update(ref, {
          ownerName: displayName,
          ownerPhoto: photoURL || '',
          updatedAt: serverTimestamp(),
        })
      })
      await batch.commit()
    }
    return
  }

  const demo = readDemoDb()
  let changed = false
  demo.projects.forEach((p) => {
    if (p.ownerId === uid) {
      p.ownerName = displayName
      p.ownerPhoto = photoURL || ''
      changed = true
    }
  })
  demo.collaborationPosts.forEach((o) => {
    if (o.ownerId === uid) {
      o.ownerName = displayName
      o.ownerPhoto = photoURL || ''
      changed = true
    }
  })
  if (changed) writeDemoDb(demo)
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
    const userRef = doc(db, 'users', uid)
    const existingSnap = await getDoc(userRef)
    const prevData = existingSnap.exists() ? existingSnap.data() : {}

    const firestorePayload = {
      ...cleanUpdates,
      updatedAt: serverTimestamp(),
    }

    // Remove legacy public email field if present on older profiles
    if ('email' in prevData) {
      firestorePayload.email = deleteField()
      await setDoc(
        doc(db, 'users', uid, 'private', 'account'),
        { email: String(prevData.email || ''), updatedAt: serverTimestamp() },
        { merge: true }
      )
    }

    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        uid,
        ...cleanUpdates,
        photoURL: cleanUpdates.photoURL || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    } else {
      await updateDoc(userRef, firestorePayload)
    }

    const nextName = cleanUpdates.displayName
    const nextPhoto =
      cleanUpdates.photoURL !== undefined ? cleanUpdates.photoURL : prevData.photoURL || ''
    if (nextName !== prevData.displayName || nextPhoto !== (prevData.photoURL || '')) {
      await syncOwnerMetadata(uid, nextName, nextPhoto)
    }

    return getUserProfile(uid)
  }

  const demo = readDemoDb()
  const idx = demo.users.findIndex((u) => u.uid === uid)
  if (idx === -1) throw new Error('User profile not found.')
  const prev = demo.users[idx]
  demo.users[idx] = {
    ...prev,
    ...cleanUpdates,
    updatedAt: new Date().toISOString(),
  }
  writeDemoDb(demo)

  const nextPhoto =
    cleanUpdates.photoURL !== undefined ? cleanUpdates.photoURL : prev.photoURL || ''
  if (cleanUpdates.displayName !== prev.displayName || nextPhoto !== (prev.photoURL || '')) {
    await syncOwnerMetadata(uid, cleanUpdates.displayName, nextPhoto)
  }

  return stripPrivateFields(demo.users[idx])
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
