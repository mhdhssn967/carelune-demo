import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { OFFICIAL_ACCOUNTS } from '../data/accounts'
import { hashPin } from '../lib/crypto'

let authUnsub = null

function withTimeout(promise, ms = 3000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), ms)),
  ])
}

async function resolveUserProfile(fbUser) {
  let claimRole = null
  try {
    const tokenRes = await fbUser.getIdTokenResult()
    claimRole = tokenRes?.claims?.role || null
  } catch {
    // ignore token claim fetch failure
  }

  const email = (fbUser.email || '').toLowerCase()
  const seedMatch = OFFICIAL_ACCOUNTS.find(a => a.email.toLowerCase() === email)

  let fsProfile = null
  if (seedMatch) {
    // Fast-path known official clinical accounts while syncing /users/{uid} in background
    hashPin(seedMatch.defaultPin || '1234').then(pinHash => {
      const syncDoc = {
        uid: fbUser.uid,
        email: seedMatch.email,
        name: seedMatch.name,
        role: claimRole || seedMatch.role,
        staffId: seedMatch.staffId || null,
        patientId: seedMatch.patientId || null,
        specialty: seedMatch.specialty || null,
        senior: seedMatch.senior || null,
        status: seedMatch.status || 'Active',
        pinHash: seedMatch.defaultPin ? pinHash : null,
      }
      setDoc(doc(db, 'users', fbUser.uid), syncDoc, { merge: true }).catch(() => {})
    })
  } else {
    try {
      const snap = await withTimeout(getDoc(doc(db, 'users', fbUser.uid)), 2500)
      if (snap.exists()) fsProfile = snap.data()
    } catch {}
  }

  const role = claimRole || fsProfile?.role || seedMatch?.role || 'patient'
  return {
    uid: fbUser.uid,
    email: fbUser.email,
    name: fsProfile?.name || fbUser.displayName || seedMatch?.name || fbUser.email?.split('@')[0] || 'User',
    role,
    staffId: fsProfile?.staffId || seedMatch?.staffId || null,
    patientId: fsProfile?.patientId || seedMatch?.patientId || null,
    specialty: fsProfile?.specialty || seedMatch?.specialty || null,
    senior: fsProfile?.senior || seedMatch?.senior || null,
    status: fsProfile?.status || seedMatch?.status || 'Active',
    pinHash: fsProfile?.pinHash || null,
    authMode: 'firebase',
  }
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      role: null,
      loading: true,
      authError: null,
      authProviderMode: 'firebase', // 'firebase' | 'local-fallback'

      initAuthListener: () => {
        if (authUnsub) return authUnsub
        authUnsub = onAuthStateChanged(auth, async fbUser => {
          if (fbUser) {
            const profile = await resolveUserProfile(fbUser)
            set({ user: profile, role: profile.role, loading: false, authError: null, authProviderMode: 'firebase' })
          } else {
            // Keep local-fallback session only if explicitly active
            const current = get().user
            if (current?.authMode === 'local-fallback') {
              set({ loading: false })
            } else {
              set({ user: null, role: null, loading: false })
            }
          }
        })
        return authUnsub
      },

      clearError: () => set({ authError: null }),

      login: async (emailInput, password) => {
        const email = String(emailInput || '').trim().toLowerCase()
        set({ authError: null, loading: true })
        const seedMatch = OFFICIAL_ACCOUNTS.find(a => a.email.toLowerCase() === email)

        try {
          const cred = await signInWithEmailAndPassword(auth, email, password)
          const profile = await resolveUserProfile(cred.user)
          set({ user: profile, role: profile.role, loading: false, authError: null, authProviderMode: 'firebase' })
          return profile
        } catch (err) {
          const code = err?.code || ''
          // Auto-provision official seed account in Firebase Auth on first login if not yet registered
          if (
            seedMatch &&
            password === seedMatch.password &&
            (code === 'auth/user-not-found' || code === 'auth/invalid-credential' || code === 'auth/invalid-login-credentials')
          ) {
            try {
              const created = await createUserWithEmailAndPassword(auth, email, password)
              await updateProfile(created.user, { displayName: seedMatch.name })
              const profile = await resolveUserProfile(created.user)
              set({ user: profile, role: profile.role, loading: false, authError: null, authProviderMode: 'firebase' })
              return profile
            } catch (createErr) {
              const cCode = createErr?.code || ''
              if (cCode === 'auth/configuration-not-found' || cCode === 'auth/operation-not-allowed') {
                return await get()._fallbackOfficialLogin(seedMatch, cCode)
              }
              if (cCode === 'auth/email-already-in-use') {
                const msg = 'Invalid email or password.'
                set({ loading: false, authError: msg })
                throw new Error(msg)
              }
              const msg = createErr?.message || 'Unable to sign in.'
              set({ loading: false, authError: msg })
              throw new Error(msg)
            }
          }

          // If Email/Password provider is not yet toggled on in Firebase Console, allow verified official account fallback while surfacing notice
          if (
            seedMatch &&
            password === seedMatch.password &&
            (code === 'auth/configuration-not-found' || code === 'auth/operation-not-allowed')
          ) {
            return await get()._fallbackOfficialLogin(seedMatch, code)
          }

          const friendly =
            code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found'
              ? 'Invalid email or password.'
              : code === 'auth/too-many-requests'
                ? 'Too many failed attempts. Please wait a moment or reset your password.'
                : err?.message || 'Authentication failed.'
          set({ loading: false, authError: friendly })
          throw new Error(friendly)
        }
      },

      _fallbackOfficialLogin: async (seedMatch, reasonCode) => {
        const pinHash = seedMatch.defaultPin ? await hashPin(seedMatch.defaultPin) : null
        const fallbackUser = {
          uid: `seed_${seedMatch.role}_${seedMatch.staffId || seedMatch.patientId}`,
          email: seedMatch.email,
          name: seedMatch.name,
          role: seedMatch.role,
          staffId: seedMatch.staffId || null,
          patientId: seedMatch.patientId || null,
          specialty: seedMatch.specialty || null,
          senior: seedMatch.senior || null,
          status: seedMatch.status || 'Active',
          pinHash,
          authMode: 'local-fallback',
          fallbackReason: reasonCode,
        }
        withTimeout(
          setDoc(
            doc(db, 'users', fallbackUser.uid),
            { ...fallbackUser, updatedAt: serverTimestamp() },
            { merge: true }
          ),
          1500
        ).catch(() => {})
        set({
          user: fallbackUser,
          role: fallbackUser.role,
          loading: false,
          authError: null,
          authProviderMode: 'local-fallback',
        })
        return fallbackUser
      },

      resetPassword: async emailInput => {
        const email = String(emailInput || '').trim().toLowerCase()
        await sendPasswordResetEmail(auth, email)
      },

      logout: async () => {
        try {
          await signOut(auth)
        } catch {
          // ignore signOut errors
        }
        set({ user: null, role: null, authError: null })
      },
    }),
    {
      name: 'cl_auth_session',
      partialize: state => ({
        user: state.user,
        role: state.role,
        authProviderMode: state.authProviderMode,
      }),
      onRehydrateStorage: () => state => {
        if (state?.user) {
          state.loading = false
        }
      },
    }
  )
)
