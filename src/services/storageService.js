import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import { storage, isFirebaseConfigured } from './firebase'
import { validateImageFile, fileToDataUrl } from '../utils/validators'

export async function uploadImage({ file, folder, userId, onProgress }) {
  if (!file) return ''

  const validation = validateImageFile(file)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  if (isFirebaseConfigured && storage) {
    const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
    const storageRef = ref(storage, `${folder}/${userId}/${safeName}`)
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    })

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          onProgress?.(pct)
        },
        (error) => {
          reject(new Error(error.message || 'Image upload failed.'))
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref)
          onProgress?.(100)
          resolve(url)
        }
      )
    })
  }

  // Local Demo Mode fallback: convert to data URL
  onProgress?.(35)
  const dataUrl = await fileToDataUrl(file)
  onProgress?.(100)
  return dataUrl
}
