import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../services/firebase'
import {
  getUserProfile,
  createUserProfile,
  updateUserProfile as saveUserProfile,
} from '../services/userService'
import { subscribeToNotifications } from '../services/notificationService'
import {
  readDemoDb,
  writeDemoDb,
  getDemoSessionUid,
  setDemoSessionUid,
  generateDemoId,
  hashPassword,
} from '../services/demoStore'

const AuthContext = createContext(null)

function friendlyAuthError(error) {
  const code = error?.code || ''
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/user-disabled':
      return 'This account has been disabled.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please check and try again.'
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try logging in instead.'
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 6 characters).'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.'
    default:
      return error?.message || 'Something went wrong. Please try again.'
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          setUser(firebaseUser)
          try {
            const userProfile = await getUserProfile(firebaseUser.uid)
            setProfile(
              userProfile || {
                uid: firebaseUser.uid,
                displayName: firebaseUser.displayName || 'Student',
                email: firebaseUser.email || '',
                photoURL: firebaseUser.photoURL || '',
                skills: [],
                interests: [],
              }
            )
          } catch {
            setProfile({
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || 'Student',
              email: firebaseUser.email || '',
              photoURL: firebaseUser.photoURL || '',
              skills: [],
              interests: [],
            })
          }
        } else {
          setUser(null)
          setProfile(null)
        }
        setLoading(false)
      })
      return () => unsubscribe()
    }

    // Local Demo Mode session restore
    const sessionUid = getDemoSessionUid()
    if (sessionUid) {
      const demo = readDemoDb()
      const found = demo.users.find((u) => u.uid === sessionUid)
      if (found) {
        setUser({ uid: found.uid, email: found.email, displayName: found.displayName, photoURL: found.photoURL || '' })
        setProfile(found)
      } else {
        setDemoSessionUid(null)
      }
    }
    setLoading(false)
  }, [])

  // Subscribe to real-time notifications for signed-in user (cleans up automatically)
  useEffect(() => {
    if (!user?.uid) {
      setNotifications([])
      return undefined
    }
    const unsubscribe = subscribeToNotifications(user.uid, (items) => {
      setNotifications(items)
    })
    return () => unsubscribe()
  }, [user?.uid])

  const unreadCount = notifications.filter((n) => !n.read).length

  const login = useCallback(async (email, password) => {
    const cleanEmail = String(email || '').trim().toLowerCase()
    try {
      if (isFirebaseConfigured && auth) {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password)
        const userProfile = await getUserProfile(cred.user.uid)
        setProfile(userProfile)
        return cred.user
      }

      // Local Demo Mode login (checks SHA-256 hash; never stores plaintext passwords)
      const demo = readDemoDb()
      const found = demo.users.find((u) => u.email.toLowerCase() === cleanEmail)
      if (!found) {
        throw new Error('No local demo account found with this email. Please sign up first.')
      }
      const storedHash = demo.authCredentials?.[found.uid]
      if (!storedHash) {
        throw new Error(
          'Seeded sample profiles are view-only. Please create your own demo account on the Sign Up page.'
        )
      }
      const inputHash = await hashPassword(password)
      if (inputHash !== storedHash) {
        throw new Error('Incorrect email or password. Please check and try again.')
      }
      setDemoSessionUid(found.uid)
      const demoUser = {
        uid: found.uid,
        email: found.email,
        displayName: found.displayName,
        photoURL: found.photoURL || '',
      }
      setUser(demoUser)
      setProfile(found)
      return demoUser
    } catch (error) {
      throw new Error(friendlyAuthError(error))
    }
  }, [])

  const signup = useCallback(async ({ displayName, email, password, college, course }) => {
    const cleanEmail = String(email || '').trim().toLowerCase()
    const cleanName = String(displayName || '').trim()
    try {
      if (isFirebaseConfigured && auth) {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password)
        await firebaseUpdateProfile(cred.user, { displayName: cleanName })
        const newProfile = await createUserProfile(cred.user.uid, {
          displayName: cleanName,
          email: cleanEmail,
          college,
          course,
          bio: '',
          skills: [],
          interests: [],
          photoURL: '',
          githubUrl: '',
          linkedinUrl: '',
          portfolioUrl: '',
        })
        setUser(cred.user)
        setProfile(newProfile)
        return cred.user
      }

      // Local Demo Mode signup (password hashed before storing)
      const demo = readDemoDb()
      const duplicate = demo.users.find((u) => u.email.toLowerCase() === cleanEmail)
      if (duplicate) {
        throw new Error('An account with this email already exists in local demo mode.')
      }
      const uid = generateDemoId('user')
      const hashed = await hashPassword(password)
      demo.authCredentials = demo.authCredentials || {}
      demo.authCredentials[uid] = hashed
      writeDemoDb(demo)

      const newProfile = await createUserProfile(uid, {
        displayName: cleanName,
        email: cleanEmail,
        college,
        course,
        bio: '',
        skills: [],
        interests: [],
        photoURL: '',
        githubUrl: '',
        linkedinUrl: '',
        portfolioUrl: '',
      })
      setDemoSessionUid(uid)
      const demoUser = { uid, email: cleanEmail, displayName: cleanName, photoURL: '' }
      setUser(demoUser)
      setProfile(newProfile)
      return demoUser
    } catch (error) {
      throw new Error(friendlyAuthError(error))
    }
  }, [])

  const logout = useCallback(async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth)
    } else {
      setDemoSessionUid(null)
    }
    setUser(null)
    setProfile(null)
    setNotifications([])
  }, [])

  const resetPassword = useCallback(async (email) => {
    const cleanEmail = String(email || '').trim().toLowerCase()
    try {
      if (isFirebaseConfigured && auth) {
        await sendPasswordResetEmail(auth, cleanEmail)
        return { mode: 'firebase' }
      }
      // Honest response in demo mode — no fake email is claimed
      return { mode: 'demo' }
    } catch (error) {
      throw new Error(friendlyAuthError(error))
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!user?.uid) return null
    const fresh = await getUserProfile(user.uid)
    if (fresh) setProfile(fresh)
    return fresh
  }, [user?.uid])

  const updateProfile = useCallback(
    async (updates) => {
      if (!user?.uid) throw new Error('You must be signed in to update your profile.')
      const updated = await saveUserProfile(user.uid, updates)
      if (isFirebaseConfigured && auth?.currentUser) {
        try {
          await firebaseUpdateProfile(auth.currentUser, {
            displayName: updated.displayName,
            photoURL: updated.photoURL || '',
          })
        } catch {
          // Non-blocking: Firestore profile is the source of truth
        }
      }
      setUser((prev) =>
        prev
          ? {
              ...prev,
              displayName: updated.displayName,
              photoURL: updated.photoURL || '',
            }
          : prev
      )
      setProfile(updated)
      return updated
    },
    [user?.uid]
  )

  const currentUser = user
    ? {
        uid: user.uid,
        email: user.email || profile?.email || '',
        displayName: profile?.displayName || user.displayName || 'Student',
        photoURL: profile?.photoURL || user.photoURL || '',
        skills: profile?.skills || [],
      }
    : null

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        profile,
        loading,
        isAuthenticated: Boolean(currentUser),
        isFirebaseConfigured,
        notifications,
        unreadCount,
        login,
        signup,
        logout,
        resetPassword,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return ctx
}
