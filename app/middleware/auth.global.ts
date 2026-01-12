export default defineNuxtRouteMiddleware(async (to) => {
  // Skip on server-side
  if (import.meta.server) {
    return
  }

  // Allow access to login page
  if (to.path === '/login') {
    return
  }

  const { user, authReady } = useFirebaseAuth()

  // Wait for Firebase to initialize (only once on first navigation)
  if (!authReady.value) {
    await new Promise<void>((resolve) => {
      // Check immediately if already ready
      if (authReady.value) {
        resolve()
        return
      }

      const unwatch = watch(
        authReady,
        (ready) => {
          if (ready) {
            unwatch()
            resolve()
          }
        },
        { immediate: true }
      )

      // Safety timeout
      setTimeout(() => {
        unwatch()
        resolve()
      }, 1500)
    })
  }

  // Redirect to login if not authenticated
  if (!user.value) {
    return navigateTo('/login')
  }
})
