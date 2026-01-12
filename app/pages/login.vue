<script setup lang="ts">
import type { AuthFormField, ButtonProps } from '@nuxt/ui'

definePageMeta({
  layout: false
})

const { user, loginWithEmail, loginWithGoogle, loading, error }
  = useFirebaseAuth()

// Redirect to home if already logged in
watch(
  user,
  (newUser) => {
    if (newUser) {
      navigateTo('/')
    }
  },
  { immediate: true }
)
const toast = useToast()
const router = useRouter()

const fields: AuthFormField[] = [
  {
    name: 'email',
    type: 'email',
    label: 'Email',
    placeholder: 'Enter your email',
    required: true
  },
  {
    name: 'password',
    type: 'password',
    label: 'Password',
    placeholder: 'Enter your password',
    required: true
  }
]

const providers: ButtonProps[] = [
  {
    label: 'Continue with Google',
    icon: 'i-simple-icons-google',
    color: 'neutral',
    variant: 'subtle',
    onClick: handleGoogleLogin
  }
]

async function handleSubmit(data: { email: string, password: string }) {
  try {
    await loginWithEmail(data.email, data.password)
    toast.add({
      title: 'Login erfolgreich',
      description: 'Willkommen zurück!',
      color: 'success'
    })
    router.push('/')
  } catch {
    toast.add({
      title: 'Login fehlgeschlagen',
      description: error.value || 'Bitte überprüfen Sie Ihre Anmeldedaten',
      color: 'error'
    })
  }
}

async function handleGoogleLogin() {
  try {
    await loginWithGoogle()
    toast.add({
      title: 'Login erfolgreich',
      description: 'Willkommen zurück!',
      color: 'success'
    })
    router.push('/')
  } catch {
    toast.add({
      title: 'Login fehlgeschlagen',
      description: error.value || 'Google Login fehlgeschlagen',
      color: 'error'
    })
  }
}
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 p-4"
  >
    <UCard class="w-full max-w-md">
      <UAuthForm
        title="Login"
        description="Melden Sie sich an, um auf Ihr Dashboard zuzugreifen"
        icon="i-lucide-log-in"
        :fields="fields"
        :providers="providers"
        :loading="loading"
        submit-button="Anmelden"
        @submit="handleSubmit"
      >
        <template #footer>
          <div
            class="text-center text-sm text-gray-500 dark:text-gray-400 mt-4"
          >
            <p>Noch kein Konto?</p>
            <UButton
              variant="link"
              color="primary"
              size="sm"
              class="mt-1"
            >
              Jetzt registrieren
            </UButton>
          </div>
        </template>
      </UAuthForm>
    </UCard>
  </div>
</template>
