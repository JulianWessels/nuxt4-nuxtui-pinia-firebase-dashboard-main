import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  type User
} from 'firebase/auth'

export const useFirebaseAuth = () => {
  const nuxtApp = useNuxtApp()
  const user = useState<User | null>('firebase-user', () => null)
  const authReady = useState<boolean>('firebase-auth-ready', () => false)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Get auth instance safely
  const getAuthInstance = () => {
    if (!nuxtApp.$auth) {
      throw new Error(
        'Firebase auth is not initialized. Make sure the firebase plugin is loaded.'
      )
    }
    return nuxtApp.$auth
  }

  const loginWithEmail = async (email: string, password: string) => {
    loading.value = true
    error.value = null

    try {
      const auth = getAuthInstance()
      const result = await signInWithEmailAndPassword(auth, email, password)
      user.value = result.user
      return result.user
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'An error occurred'
      throw err
    } finally {
      loading.value = false
    }
  }

  const loginWithGoogle = async () => {
    loading.value = true
    error.value = null

    try {
      const auth = getAuthInstance()
      const provider = new GoogleAuthProvider()
      const result = await signInWithPopup(auth, provider)
      user.value = result.user
      return result.user
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'An error occurred'
      throw err
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    loading.value = true
    error.value = null

    try {
      const auth = getAuthInstance()
      await signOut(auth)
      user.value = null
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'An error occurred'
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    user,
    authReady,
    loading,
    error,
    loginWithEmail,
    loginWithGoogle,
    logout
  }
}
