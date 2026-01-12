// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@vueuse/nuxt',
    '@pinia/nuxt',
    'nuxt-lucide-icons'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    openrouterApiKey:
      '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',
    public: {
      firebase: {
        apiKey: 'AIzaSyDn25uF4xfzbNeu-gA2jkG7RQsfxxAsOQE',
        authDomain: 'defaultnuxtproject.firebaseapp.com',
        projectId: 'defaultnuxtproject',
        storageBucket: 'defaultnuxtproject.firebasestorage.app',
        messagingSenderId: '992441839375',
        appId: '1:992441839375:web:d87872fa58a1536018987a'
      }
    }
  },

  routeRules: {
    '/api/**': {
      cors: true
    }
  },

  compatibilityDate: '2024-07-11',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
