<script setup lang="ts">
import type { User } from '#auth-utils'
import { DialogDescription } from 'reka-ui'
import { createUserSchema, updateUserSchema } from '#shared/schemas/userSchema'
import type { CreateUserInput, UpdateUserInput } from '#shared/schemas/userSchema'

const props = defineProps<{
  user: User | null
  errorMessage: string
  isSaving: boolean
}>()

const emit = defineEmits<{
  submit: [values: CreateUserInput | UpdateUserInput]
  delete: []
}>()

const isOpen = defineModel<boolean>('open', { required: true })

const emptyForm = () => ({ name: '', email: '', password: '', passwordConfirmation: '' })
const form = reactive(emptyForm())
const fieldErrors = reactive(emptyForm())
const isChangingPassword = ref(false)

const isEditing = computed(() => props.user !== null)
const showPasswordFields = computed(() => !isEditing.value || isChangingPassword.value)

watch(isOpen, (open) => {
  if (!open) return
  Object.assign(form, emptyForm(), { name: props.user?.name ?? '', email: props.user?.email ?? '' })
  Object.assign(fieldErrors, emptyForm())
  isChangingPassword.value = false
})

function readForm() {
  if (!isEditing.value) return createUserSchema.safeParse(form)
  const passwordFields = isChangingPassword.value
    ? { password: form.password, passwordConfirmation: form.passwordConfirmation }
    : {}
  return updateUserSchema.safeParse({ name: form.name, email: form.email, ...passwordFields })
}

function submit() {
  const result = readForm()
  const issues = result.success ? [] : result.error.issues
  for (const field of Object.keys(fieldErrors) as (keyof typeof fieldErrors)[]) {
    fieldErrors[field] = issues.find(issue => issue.path[0] === field)?.message ?? ''
  }
  if (result.success) emit('submit', result.data)
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent>
      <form novalidate @submit.prevent="submit">
        <div class="pt-[18px] pr-12 pl-5">
          <DialogTitle>{{ isEditing ? 'Editar usuario' : 'Nuevo usuario' }}</DialogTitle>
          <DialogDescription v-if="user" class="mt-px text-xs text-text-3">
            {{ user.email }}
          </DialogDescription>
          <DialogDescription v-else class="sr-only">
            Datos del usuario nuevo
          </DialogDescription>
        </div>

        <div class="px-5 pt-4 pb-1.5">
          <AlertMessage v-if="errorMessage" variant="error" class="mb-4">
            {{ errorMessage }}
          </AlertMessage>

          <FormField label="Nombre" input-id="user-name" :error="fieldErrors.name" required>
            <Input id="user-name" v-model="form.name" :aria-invalid="!!fieldErrors.name" />
          </FormField>

          <FormField label="Correo" input-id="user-email" :error="fieldErrors.email" required>
            <Input id="user-email" v-model="form.email" type="email" :aria-invalid="!!fieldErrors.email" />
          </FormField>

          <button
            v-if="isEditing"
            type="button"
            class="mb-3.5 text-[12.5px] font-medium text-blue hover:underline"
            @click="isChangingPassword = !isChangingPassword"
          >
            {{ isChangingPassword ? 'No cambiar la contraseña' : 'Cambiar contraseña' }}
          </button>

          <template v-if="showPasswordFields">
            <FormField
              :label="isEditing ? 'Nueva contraseña' : 'Contraseña'"
              input-id="user-password"
              :error="fieldErrors.password"
              required
            >
              <PasswordInput
                id="user-password"
                v-model="form.password"
                autocomplete="new-password"
                :aria-invalid="!!fieldErrors.password"
              />
            </FormField>

            <FormField
              label="Confirmar contraseña"
              input-id="user-password-confirmation"
              :error="fieldErrors.passwordConfirmation"
              required
            >
              <PasswordInput
                id="user-password-confirmation"
                v-model="form.passwordConfirmation"
                autocomplete="new-password"
                :aria-invalid="!!fieldErrors.passwordConfirmation"
              />
            </FormField>
          </template>
        </div>

        <div class="mt-2.5 flex items-center gap-2 border-t border-line bg-[#FAFAFB] py-3 pr-4 pl-5">
          <button
            v-if="isEditing"
            type="button"
            class="px-1 text-[12.5px] font-medium text-danger hover:underline"
            @click="emit('delete')"
          >
            Eliminar
          </button>
          <span class="flex-1" />
          <Button type="button" variant="outline" @click="isOpen = false">
            Cancelar
          </Button>
          <Button type="submit" :disabled="isSaving">
            Guardar
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
</template>
