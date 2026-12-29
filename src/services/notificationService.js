import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  query,
  where,
  onSnapshot,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'
import { readDemoDb, writeDemoDb, generateDemoId } from './demoStore'
import { toMillis } from '../utils/validators'

const DEMO_NOTIFY_EVENT = 'projecthub_notifications_updated'
const ALLOWED_TYPES = [
  'collaboration_request',
  'request_accepted',
  'request_rejected',
  'project_activity',
]

function emitDemoNotificationUpdate() {
  window.dispatchEvent(new Event(DEMO_NOTIFY_EVENT))
}

function sanitizeInternalLink(link) {
  const value = String(link || '/notifications').trim()
  if (/^\/[a-zA-Z0-9/_-]*$/.test(value)) return value
  return '/notifications'
}

export async function getUserNotifications(userId) {
  if (!userId) return []

  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'notifications'), where('userId', '==', userId))
    const snap = await getDocs(q)
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
  }

  const demo = readDemoDb()
  return demo.notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
}

export function subscribeToNotifications(userId, callback) {
  if (!userId) {
    callback([])
    return () => {}
  }

  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'notifications'), where('userId', '==', userId))
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
        callback(list)
      },
      () => {
        callback([])
      }
    )
  }

  const loadDemo = () => {
    const demo = readDemoDb()
    const list = demo.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
    callback(list)
  }

  loadDemo()
  window.addEventListener(DEMO_NOTIFY_EVENT, loadDemo)
  return () => window.removeEventListener(DEMO_NOTIFY_EVENT, loadDemo)
}

export async function createNotification({
  userId,
  actorId,
  type,
  title,
  message,
  link = '/notifications',
}) {
  if (!userId || userId === actorId) {
    return { sent: false, reason: 'skipped' }
  }

  const safeType = ALLOWED_TYPES.includes(type) ? type : 'project_activity'
  const payload = {
    userId,
    actorId: actorId || '',
    type: safeType,
    title: String(title || '').trim().slice(0, 120),
    message: String(message || '').trim().slice(0, 500),
    link: sanitizeInternalLink(link),
    read: false,
  }

  if (isFirebaseConfigured && db) {
    try {
      const ref = await addDoc(collection(db, 'notifications'), {
        ...payload,
        createdAt: serverTimestamp(),
      })
      return { sent: true, id: ref.id }
    } catch (error) {
      return { sent: false, error: error?.message || 'Could not deliver notification.' }
    }
  }

  try {
    const demo = readDemoDb()
    const record = {
      id: generateDemoId('notif'),
      ...payload,
      createdAt: new Date().toISOString(),
    }
    demo.notifications.unshift(record)
    writeDemoDb(demo)
    emitDemoNotificationUpdate()
    return { sent: true, id: record.id }
  } catch (error) {
    return { sent: false, error: error?.message || 'Could not deliver notification.' }
  }
}

export async function markNotificationRead(notificationId, userId) {
  if (!notificationId || !userId) return

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true })
    return
  }

  const demo = readDemoDb()
  const item = demo.notifications.find((n) => n.id === notificationId && n.userId === userId)
  if (item) {
    item.read = true
    writeDemoDb(demo)
    emitDemoNotificationUpdate()
  }
}

export async function markAllNotificationsRead(userId) {
  if (!userId) return

  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false)
    )
    const snap = await getDocs(q)
    if (snap.empty) return
    const batch = writeBatch(db)
    snap.docs.forEach((d) => batch.update(d.ref, { read: true }))
    await batch.commit()
    return
  }

  const demo = readDemoDb()
  let changed = false
  demo.notifications.forEach((n) => {
    if (n.userId === userId && !n.read) {
      n.read = true
      changed = true
    }
  })
  if (changed) {
    writeDemoDb(demo)
    emitDemoNotificationUpdate()
  }
}
