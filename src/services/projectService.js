import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'
import { readDemoDb, writeDemoDb, generateDemoId } from './demoStore'
import { deleteStorageFileByUrl } from './storageService'
import { normalizeUrl, toMillis } from '../utils/validators'

export async function getProjects() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  }

  const demo = readDemoDb()
  return [...demo.projects].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
}

export async function getProjectById(projectId) {
  if (!projectId) return null

  if (isFirebaseConfigured && db) {
    const snap = await getDoc(doc(db, 'projects', projectId))
    if (!snap.exists()) return null
    return { id: snap.id, ...snap.data() }
  }

  const demo = readDemoDb()
  return demo.projects.find((p) => p.id === projectId) || null
}

export async function getProjectsByOwner(ownerId) {
  if (!ownerId) return []

  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'projects'), where('ownerId', '==', ownerId))
    const snap = await getDocs(q)
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
  }

  const demo = readDemoDb()
  return demo.projects
    .filter((p) => p.ownerId === ownerId)
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
}

export async function createProject(data, user) {
  if (!user?.uid) throw new Error('You must be signed in to create a project.')

  const payload = {
    title: String(data.title || '').trim(),
    shortDescription: String(data.shortDescription || '').trim(),
    fullDescription: String(data.fullDescription || '').trim(),
    problemStatement: String(data.problemStatement || '').trim(),
    proposedSolution: String(data.proposedSolution || '').trim(),
    category: String(data.category || '').trim(),
    technologies: Array.isArray(data.technologies) ? data.technologies : [],
    status: data.status || 'completed',
    coverImage: data.coverImage || '',
    githubUrl: normalizeUrl(data.githubUrl),
    liveDemoUrl: normalizeUrl(data.liveDemoUrl),
    ownerId: user.uid,
    ownerName: user.displayName || 'Student Creator',
    ownerPhoto: user.photoURL || '',
    featured: false,
  }

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'projects'), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { id: docRef.id, ...payload, createdAt: new Date().toISOString() }
  }

  const demo = readDemoDb()
  const record = {
    id: generateDemoId('proj'),
    ...payload,
    isDemo: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  demo.projects.unshift(record)
  writeDemoDb(demo)
  return record
}

export async function updateProject(projectId, data, currentUserId) {
  if (!currentUserId) throw new Error('You must be signed in to edit a project.')

  const existing = await getProjectById(projectId)
  if (!existing) throw new Error('Project not found.')
  if (existing.ownerId !== currentUserId) {
    throw new Error('You do not have permission to edit this project.')
  }

  const nextCoverImage = data.coverImage !== undefined ? data.coverImage : existing.coverImage || ''

  const updates = {
    title: String(data.title || '').trim(),
    shortDescription: String(data.shortDescription || '').trim(),
    fullDescription: String(data.fullDescription || '').trim(),
    problemStatement: String(data.problemStatement || '').trim(),
    proposedSolution: String(data.proposedSolution || '').trim(),
    category: String(data.category || '').trim(),
    technologies: Array.isArray(data.technologies) ? data.technologies : [],
    status: data.status || existing.status || 'completed',
    coverImage: nextCoverImage,
    githubUrl: normalizeUrl(data.githubUrl),
    liveDemoUrl: normalizeUrl(data.liveDemoUrl),
    ownerName: existing.ownerName || 'Student Creator',
    ownerPhoto: existing.ownerPhoto || '',
  }

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'projects', projectId), {
      ...updates,
      updatedAt: serverTimestamp(),
    })
    if (existing.coverImage && existing.coverImage !== nextCoverImage) {
      await deleteStorageFileByUrl(existing.coverImage)
    }
    return getProjectById(projectId)
  }

  const demo = readDemoDb()
  const idx = demo.projects.findIndex((p) => p.id === projectId)
  if (idx === -1) throw new Error('Project not found.')
  demo.projects[idx] = {
    ...demo.projects[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  writeDemoDb(demo)
  return demo.projects[idx]
}

export async function deleteProject(projectId, currentUserId) {
  if (!currentUserId) throw new Error('You must be signed in to delete a project.')

  const existing = await getProjectById(projectId)
  if (!existing) throw new Error('Project not found.')
  if (existing.ownerId !== currentUserId) {
    throw new Error('You do not have permission to delete this project.')
  }

  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'projects', projectId))

    // Best-effort cleanup: remove cover image from Storage and owner's own bookmark
    if (existing.coverImage) {
      await deleteStorageFileByUrl(existing.coverImage)
    }
    try {
      await deleteDoc(doc(db, 'bookmarks', `${currentUserId}_${projectId}`))
    } catch {
      // Bookmark may not exist for the owner
    }
    return true
  }

  const demo = readDemoDb()
  demo.projects = demo.projects.filter((p) => p.id !== projectId)
  demo.bookmarks = demo.bookmarks.filter((b) => b.projectId !== projectId)
  writeDemoDb(demo)
  return true
}

// =========================================
// BOOKMARKS (persisted per user)
// =========================================

export async function getUserBookmarkIds(userId) {
  if (!userId) return []

  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'bookmarks'), where('userId', '==', userId))
    const snap = await getDocs(q)
    return snap.docs.map((d) => d.data().projectId)
  }

  const demo = readDemoDb()
  return demo.bookmarks.filter((b) => b.userId === userId).map((b) => b.projectId)
}

export async function getBookmarkedProjects(userId) {
  const ids = await getUserBookmarkIds(userId)
  if (!ids.length) return []

  const results = await Promise.all(ids.map((id) => getProjectById(id)))

  // Self-heal stale bookmarks if a project was deleted by someone else
  if (isFirebaseConfigured && db) {
    const staleIds = ids.filter((_, idx) => !results[idx])
    if (staleIds.length > 0) {
      await Promise.all(
        staleIds.map((pid) => deleteDoc(doc(db, 'bookmarks', `${userId}_${pid}`)).catch(() => {}))
      )
    }
  }

  return results.filter(Boolean)
}

export async function toggleBookmark(userId, projectId) {
  if (!userId) throw new Error('Please sign in to bookmark projects.')
  const bookmarkDocId = `${userId}_${projectId}`

  if (isFirebaseConfigured && db) {
    const ref = doc(db, 'bookmarks', bookmarkDocId)
    const snap = await getDoc(ref)
    if (snap.exists()) {
      await deleteDoc(ref)
      return false
    }
    await setDoc(ref, {
      userId,
      projectId,
      createdAt: serverTimestamp(),
    })
    return true
  }

  const demo = readDemoDb()
  const idx = demo.bookmarks.findIndex((b) => b.userId === userId && b.projectId === projectId)
  if (idx >= 0) {
    demo.bookmarks.splice(idx, 1)
    writeDemoDb(demo)
    return false
  }
  demo.bookmarks.push({
    id: bookmarkDocId,
    userId,
    projectId,
    createdAt: new Date().toISOString(),
  })
  writeDemoDb(demo)
  return true
}
