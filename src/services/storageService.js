import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { storage, isFirebaseConfigured } from './firebase'
import { validateImageFile, fileToDataUrl } from '../utils/validators'

const DEMO_MAX_DIMENSION = 960
const DEMO_MAX_ENCODED_CHARS = 500 * 1024 // ~375 KB raw image safely inside localStorage

async function compressImageForDemo(file) {
  // GIFs lose animation if redrawn to canvas; allow only small GIFs in Demo Mode
  if (file.type === 'image/gif') {
    const raw = await fileToDataUrl(file)
    if (raw.length > DEMO_MAX_ENCODED_CHARS) {
      throw new Error(
        'In Local Demo Mode, GIF images must be smaller than 350 KB (connect Firebase Storage for larger uploads up to 5 MB).'
      )
    }
    return raw
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        URL.revokeObjectURL(objectUrl)
        const scale = Math.min(1, DEMO_MAX_DIMENSION / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Could not process image in this browser.'))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)

        let quality = 0.78
        let output = canvas.toDataURL('image/webp', quality)
        if (!output.startsWith('data:image/webp')) {
          output = canvas.toDataURL('image/jpeg', quality)
        }

        while (output.length > DEMO_MAX_ENCODED_CHARS && quality > 0.42) {
          quality -= 0.12
          output = canvas.toDataURL('image/jpeg', quality)
        }

        if (output.length > DEMO_MAX_ENCODED_CHARS) {
          reject(
            new Error(
              'Image is too large for Local Demo Mode storage. Please choose a smaller image (connect Firebase Storage for up to 5 MB).'
            )
          )
          return
        }
        resolve(output)
      } catch {
        reject(new Error('Failed to compress image for preview.'))
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Could not read the selected image file.'))
    }
    img.src = objectUrl
  })
}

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

  // Local Demo Mode: compress image before saving in localStorage to avoid QuotaExceededError
  onProgress?.(30)
  const compressed = await compressImageForDemo(file)
  onProgress?.(100)
  return compressed
}

export async function deleteStorageFileByUrl(fileUrl) {
  if (!isFirebaseConfigured || !storage || !fileUrl) return false
  if (!fileUrl.includes('firebasestorage.googleapis.com')) return false

  try {
    const fileRef = ref(storage, fileUrl)
    await deleteObject(fileRef)
    return true
  } catch {
    // Non-fatal: file may already be deleted or stored externally
    return false
  }
}
