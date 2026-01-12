import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()

  const firebaseApp = initializeApp(config.public.firebase)

  const auth = getAuth(firebaseApp)
  const firestore = getFirestore(firebaseApp)
  const storage = getStorage(firebaseApp)

  // Initialize auth state listener
  const user = useState('firebase-user', () => null)
  const authReady = useState('firebase-auth-ready', () => false)

  onAuthStateChanged(auth, (firebaseUser) => {
    user.value = firebaseUser
    authReady.value = true
  })

  return {
    provide: {
      firebase: firebaseApp,
      auth,
      firestore,
      storage
    }
  }
})
