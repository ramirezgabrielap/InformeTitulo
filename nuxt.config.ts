// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  // Modo SPA: el servidor entrega la app y las pantallas piden los datos a server/api.
  ssr: false,
  devtools: { enabled: true },
  app: {
    head: {
      title: 'CENCOmpliance',
      htmlAttrs: { lang: 'es' }
    }
  }
})
