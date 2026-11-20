<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'
import { loginSchema } from '#shared/schemas/loginSchema'

const props = defineProps<{
  signedOut: boolean
}>()

type FormError = 'invalidCredentials' | 'unexpected' | null

const { fetch: refreshSession } = useUserSession()
const showSignedOut = ref(props.signedOut)
const email = ref('')
const password = ref('')
const fieldErrors = reactive({ email: '', password: '' })
const formError = ref<FormError>(null)
const isSubmitting = ref(false)

function validate() {
  const result = loginSchema.safeParse({ email: email.value, password: password.value })
  const issues = result.success ? [] : result.error.issues
  fieldErrors.email = issues.find(issue => issue.path[0] === 'email')?.message ?? ''
  fieldErrors.password = issues.find(issue => issue.path[0] === 'password')?.message ?? ''
  return result.success ? result.data : null
}

async function submit() {
  showSignedOut.value = false
  formError.value = null
  const credentials = validate()
  if (!credentials) return

  isSubmitting.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: credentials })
    await refreshSession()
    await navigateTo('/')
  } catch (error) {
    const isUnauthorized = (error as { statusCode?: number }).statusCode === 401
    formError.value = isUnauthorized ? 'invalidCredentials' : 'unexpected'
    password.value = ''
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="w-[360px]">
    <AppLogo class="mb-6 justify-center" />

    <form
      class="rounded-lg border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(16,24,40,.04)]"
      novalidate
      @submit.prevent="submit"
    >
      <h1 class="mb-4 text-[15px] font-semibold">
        Iniciar sesión
      </h1>

      <AlertMessage v-if="formError === 'invalidCredentials'" variant="error" class="mb-4">
        Correo o contraseña incorrectos.
      </AlertMessage>
      <AlertMessage v-else-if="formError === 'unexpected'" variant="error" class="mb-4">
        No se pudo iniciar sesión. Intenta de nuevo.
      </AlertMessage>
      <AlertMessage v-else-if="showSignedOut" variant="info" class="mb-4">
        Cerraste sesión.
      </AlertMessage>

      <FormField label="Correo" input-id="email" :error="fieldErrors.email">
        <Input
          id="email"
          v-model="email"
          type="email"
          autocomplete="username"
          autofocus
          :aria-invalid="!!fieldErrors.email || formError === 'invalidCredentials'"
          :aria-describedby="fieldErrors.email ? 'email-error' : undefined"
        />
      </FormField>

      <FormField label="Contraseña" input-id="password" :error="fieldErrors.password">
        <PasswordInput
          id="password"
          v-model="password"
          autocomplete="current-password"
          :aria-invalid="!!fieldErrors.password || formError === 'invalidCredentials'"
          :aria-describedby="fieldErrors.password ? 'password-error' : undefined"
        />
      </FormField>

      <Button type="submit" size="lg" class="mt-2 w-full" :disabled="isSubmitting">
        <LoaderCircle v-if="isSubmitting" class="animate-spin" />
        {{ isSubmitting ? 'Ingresando…' : 'Ingresar' }}
      </Button>
    </form>
  </div>
</template>
