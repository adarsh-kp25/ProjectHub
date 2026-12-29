import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'
import { readDemoDb, writeDemoDb, generateDemoId } from './demoStore'
import { toMillis } from '../utils/validators'
import { createNotification } from './notificationService'

export async function getOpportunities() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'collaborationPosts'), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  }

  const demo = readDemoDb()
  return [...demo.collaborationPosts].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
}

export async function getOpportunityById(opportunityId) {
  if (!opportunityId) return null

  if (isFirebaseConfigured && db) {
    const snap = await getDoc(doc(db, 'collaborationPosts', opportunityId))
    if (!snap.exists()) return null
    return { id: snap.id, ...snap.data() }
  }

  const demo = readDemoDb()
  return demo.collaborationPosts.find((p) => p.id === opportunityId) || null
}

export async function getOpportunitiesByOwner(ownerId) {
  if (!ownerId) return []

  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'collaborationPosts'), where('ownerId', '==', ownerId))
    const snap = await getDocs(q)
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
  }

  const demo = readDemoDb()
  return demo.collaborationPosts
    .filter((p) => p.ownerId === ownerId)
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
}

export async function createOpportunity(data, user) {
  if (!user?.uid) throw new Error('You must be signed in to post a collaboration opportunity.')

  const payload = {
    title: String(data.title || '').trim(),
    description: String(data.description || '').trim(),
    category: String(data.category || '').trim(),
    requiredSkills: Array.isArray(data.requiredSkills) ? data.requiredSkills : [],
    teamSize: Math.max(1, Math.min(20, Number(data.teamSize) || 1)),
    additionalInfo: String(data.additionalInfo || '').trim(),
    status: data.status === 'closed' ? 'closed' : 'open',
    ownerId: user.uid,
    ownerName: user.displayName || 'Student Creator',
    ownerPhoto: user.photoURL || '',
  }

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'collaborationPosts'), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { id: ref.id, ...payload, createdAt: new Date().toISOString() }
  }

  const demo = readDemoDb()
  const record = {
    id: generateDemoId('collab'),
    ...payload,
    isDemo: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  demo.collaborationPosts.unshift(record)
  writeDemoDb(demo)
  return record
}

export async function updateOpportunity(opportunityId, data, currentUserId) {
  if (!currentUserId) throw new Error('You must be signed in to edit this opportunity.')

  const existing = await getOpportunityById(opportunityId)
  if (!existing) throw new Error('Opportunity not found.')
  if (existing.ownerId !== currentUserId) {
    throw new Error('Only the opportunity owner can edit this opportunity.')
  }

  const updates = {
    title: String(data.title || '').trim(),
    description: String(data.description || '').trim(),
    category: String(data.category || '').trim(),
    requiredSkills: Array.isArray(data.requiredSkills) ? data.requiredSkills : [],
    teamSize: Math.max(1, Math.min(20, Number(data.teamSize) || 1)),
    additionalInfo: String(data.additionalInfo || '').trim(),
    status: data.status === 'closed' ? 'closed' : 'open',
    ownerName: existing.ownerName || 'Student Creator',
    ownerPhoto: existing.ownerPhoto || '',
  }

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'collaborationPosts', opportunityId), {
      ...updates,
      updatedAt: serverTimestamp(),
    })
    return getOpportunityById(opportunityId)
  }

  const demo = readDemoDb()
  const idx = demo.collaborationPosts.findIndex((p) => p.id === opportunityId)
  if (idx === -1) throw new Error('Opportunity not found.')
  demo.collaborationPosts[idx] = {
    ...demo.collaborationPosts[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  writeDemoDb(demo)
  return demo.collaborationPosts[idx]
}

export async function updateOpportunityStatus(opportunityId, status, currentUserId) {
  const existing = await getOpportunityById(opportunityId)
  if (!existing) throw new Error('Opportunity not found.')
  if (existing.ownerId !== currentUserId) {
    throw new Error('Only the opportunity owner can change its status.')
  }
  const nextStatus = status === 'closed' ? 'closed' : 'open'

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'collaborationPosts', opportunityId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    })
    return { ...existing, status: nextStatus }
  }

  const demo = readDemoDb()
  const idx = demo.collaborationPosts.findIndex((p) => p.id === opportunityId)
  if (idx === -1) throw new Error('Opportunity not found.')
  demo.collaborationPosts[idx].status = nextStatus
  demo.collaborationPosts[idx].updatedAt = new Date().toISOString()
  writeDemoDb(demo)
  return demo.collaborationPosts[idx]
}

export async function deleteOpportunity(opportunityId, currentUserId) {
  const existing = await getOpportunityById(opportunityId)
  if (!existing) throw new Error('Opportunity not found.')
  if (existing.ownerId !== currentUserId) {
    throw new Error('Only the opportunity owner can delete this opportunity.')
  }

  if (isFirebaseConfigured && db) {
    const reqQuery = query(
      collection(db, 'collaborationRequests'),
      where('opportunityId', '==', opportunityId),
      where('opportunityOwnerId', '==', currentUserId)
    )
    const reqSnap = await getDocs(reqQuery)

    const batch = writeBatch(db)
    reqSnap.docs.forEach((d) => batch.delete(d.ref))
    batch.delete(doc(db, 'collaborationPosts', opportunityId))
    await batch.commit()
    return true
  }

  const demo = readDemoDb()
  demo.collaborationPosts = demo.collaborationPosts.filter((p) => p.id !== opportunityId)
  demo.collaborationRequests = demo.collaborationRequests.filter(
    (r) => r.opportunityId !== opportunityId
  )
  writeDemoDb(demo)
  return true
}

// =========================================
// COLLABORATION REQUESTS
// Deterministic ID prevents duplicate requests
// =========================================

export async function getRequestsForOpportunity(opportunityId, currentUserId) {
  if (!opportunityId || !currentUserId) return []

  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'collaborationRequests'),
      where('opportunityId', '==', opportunityId),
      where('opportunityOwnerId', '==', currentUserId)
    )
    const snap = await getDocs(q)
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
  }

  const demo = readDemoDb()
  return demo.collaborationRequests
    .filter((r) => r.opportunityId === opportunityId && r.opportunityOwnerId === currentUserId)
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
}

export async function getMyRequestForOpportunity(opportunityId, requesterId) {
  if (!opportunityId || !requesterId) return null
  const reqId = `${opportunityId}_${requesterId}`

  if (isFirebaseConfigured && db) {
    const snap = await getDoc(doc(db, 'collaborationRequests', reqId))
    if (!snap.exists()) return null
    return { id: snap.id, ...snap.data() }
  }

  const demo = readDemoDb()
  return demo.collaborationRequests.find((r) => r.id === reqId) || null
}

export async function getReceivedRequests(ownerId) {
  if (!ownerId) return []

  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'collaborationRequests'),
      where('opportunityOwnerId', '==', ownerId)
    )
    const snap = await getDocs(q)
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
  }

  const demo = readDemoDb()
  return demo.collaborationRequests
    .filter((r) => r.opportunityOwnerId === ownerId)
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
}

export async function getSentRequests(requesterId) {
  if (!requesterId) return []

  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'collaborationRequests'),
      where('requesterId', '==', requesterId)
    )
    const snap = await getDocs(q)
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
  }

  const demo = readDemoDb()
  return demo.collaborationRequests
    .filter((r) => r.requesterId === requesterId)
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
}

export async function createJoinRequest(opportunity, requester, message = '') {
  if (!requester?.uid) throw new Error('You must be signed in to request to join.')
  if (!opportunity?.id) throw new Error('Invalid collaboration opportunity.')
  if (opportunity.ownerId === requester.uid) {
    throw new Error('You cannot send a join request to your own opportunity.')
  }
  if (opportunity.status !== 'open') {
    throw new Error('This opportunity is currently closed.')
  }

  const reqId = `${opportunity.id}_${requester.uid}`
  const existing = await getMyRequestForOpportunity(opportunity.id, requester.uid)
  if (existing) {
    throw new Error('You have already requested to join this opportunity.')
  }

  const payload = {
    opportunityId: opportunity.id,
    opportunityTitle: String(opportunity.title || '').slice(0, 120),
    opportunityOwnerId: opportunity.ownerId,
    requesterId: requester.uid,
    requesterName: String(requester.displayName || 'Student').slice(0, 100),
    requesterSkills: Array.isArray(requester.skills) ? requester.skills.slice(0, 40) : [],
    message: String(message || '').trim().slice(0, 1000),
    status: 'pending',
  }

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'collaborationRequests', reqId), {
      ...payload,
      createdAt: serverTimestamp(),
    })
  } else {
    const demo = readDemoDb()
    demo.collaborationRequests.unshift({
      id: reqId,
      ...payload,
      createdAt: new Date().toISOString(),
    })
    writeDemoDb(demo)
  }

  const notifyResult = await createNotification({
    userId: opportunity.ownerId,
    actorId: requester.uid,
    type: 'collaboration_request',
    title: 'New collaboration request',
    message: `${payload.requesterName} requested to join "${opportunity.title}".`,
    link: `/teammates/${opportunity.id}`,
  })

  return {
    id: reqId,
    ...payload,
    createdAt: new Date().toISOString(),
    notificationSent: Boolean(notifyResult?.sent),
  }
}

export async function deleteJoinRequest(requestId, currentUserId) {
  if (!requestId || !currentUserId) throw new Error('You must be signed in to withdraw a request.')

  if (isFirebaseConfigured && db) {
    const ref = doc(db, 'collaborationRequests', requestId)
    const snap = await getDoc(ref)
    if (!snap.exists()) return true
    const data = snap.data()
    if (data.requesterId !== currentUserId) {
      throw new Error('You can only withdraw your own join request.')
    }
    if (data.status !== 'pending') {
      throw new Error('Only pending join requests can be withdrawn.')
    }
    await deleteDoc(ref)
    return true
  }

  const demo = readDemoDb()
  const found = demo.collaborationRequests.find((r) => r.id === requestId)
  if (!found) return true
  if (found.requesterId !== currentUserId) {
    throw new Error('You can only withdraw your own join request.')
  }
  if (found.status !== 'pending') {
    throw new Error('Only pending join requests can be withdrawn.')
  }
  demo.collaborationRequests = demo.collaborationRequests.filter((r) => r.id !== requestId)
  writeDemoDb(demo)
  return true
}

export async function respondToRequest(request, action, currentUser) {
  if (!currentUser?.uid) throw new Error('You must be signed in.')
  if (request.opportunityOwnerId !== currentUser.uid) {
    throw new Error('Only the opportunity owner can respond to this request.')
  }
  if (action !== 'accepted' && action !== 'rejected') {
    throw new Error('Invalid response action.')
  }

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'collaborationRequests', request.id), {
      status: action,
      respondedAt: serverTimestamp(),
    })
  } else {
    const demo = readDemoDb()
    const idx = demo.collaborationRequests.findIndex((r) => r.id === request.id)
    if (idx === -1) throw new Error('Request not found.')
    demo.collaborationRequests[idx].status = action
    demo.collaborationRequests[idx].respondedAt = new Date().toISOString()
    writeDemoDb(demo)
  }

  const notifyResult = await createNotification({
    userId: request.requesterId,
    actorId: currentUser.uid,
    type: action === 'accepted' ? 'request_accepted' : 'request_rejected',
    title: action === 'accepted' ? 'Join request accepted!' : 'Join request declined',
    message:
      action === 'accepted'
        ? `${currentUser.displayName || 'The project owner'} accepted your request to join "${request.opportunityTitle}".`
        : `Your request to join "${request.opportunityTitle}" was not accepted at this time.`,
    link: `/teammates/${request.opportunityId}`,
  })

  return {
    ...request,
    status: action,
    notificationSent: Boolean(notifyResult?.sent),
  }
}
