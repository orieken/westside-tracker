import { computed, shallowRef } from 'vue'
import { getApp, getApps, initializeApp } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseConfigured = Object.values(firebaseConfig).every(Boolean)
export const firebaseUser = shallowRef<User | null>(null)
export const firebaseAuthReady = shallowRef(!firebaseConfigured)
export const firebaseUserLabel = computed(() => firebaseUser.value?.displayName || firebaseUser.value?.email || 'Signed-in athlete')

let auth: Auth | undefined

if (firebaseConfigured) {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
  auth = getAuth(app)
  onAuthStateChanged(auth, (user) => {
    firebaseUser.value = user
    firebaseAuthReady.value = true
  })
}

export async function signInWithGoogle() {
  if (!auth) throw new Error('Firebase is not configured. Add the VITE_FIREBASE_* environment variables first.')
  await signInWithPopup(auth, new GoogleAuthProvider())
}

export async function signOutFirebase() {
  if (auth) await signOut(auth)
}

export async function getFirebaseIdToken(): Promise<string> {
  if (!firebaseUser.value) throw new Error('Sign in with Firebase before syncing cloud data.')
  return firebaseUser.value.getIdToken()
}
