import { initializeApp, getApps } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAn-TFVNWFZBqvO01a_ZRrJs7P2jhwC1fY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'care-lune.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'care-lune',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'care-lune.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '437718412039',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:437718412039:web:971dba0c772586fad5b3a2',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-MQVERRC18B',
}

export const app = getApps().find(a => a.name === '[DEFAULT]') || initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)

// Secondary Firebase app instance used by Super Admin user creation so onboarding a user doesn't sign out the current session
export function getSecondaryAuth() {
  const secondary = getApps().find(a => a.name === 'Secondary') || initializeApp(firebaseConfig, 'Secondary')
  return getAuth(secondary)
}

export let analytics = null
if (typeof window !== 'undefined') {
  isSupported()
    .then(ok => {
      if (ok) analytics = getAnalytics(app)
    })
    .catch(() => {})
}
