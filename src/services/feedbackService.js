import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'
import { readDemoDb, writeDemoDb, generateDemoId } from './demoStore'

export async function submitFeedback({ name, email, subject, message, userId = '' }) {
  const payload = {
    name: String(name || '').trim(),
    email: String(email || '').trim().toLowerCase(),
    subject: String(subject || '').trim(),
    message: String(message || '').trim(),
    userId: userId || '',
  }

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'feedback'), {
      ...payload,
      createdAt: serverTimestamp(),
    })
    return { id: ref.id, storage: 'firestore' }
  }

  const demo = readDemoDb()
  const record = {
    id: generateDemoId('fb'),
    ...payload,
    createdAt: new Date().toISOString(),
  }
  demo.feedback.push(record)
  writeDemoDb(demo)
  return { id: record.id, storage: 'demo' }
}
