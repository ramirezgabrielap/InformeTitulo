<script setup lang="ts">
import type { User } from '#auth-utils'
import { Plus } from '@lucide/vue'
import type { CreateUserInput, UpdateUserInput } from '#shared/schemas/userSchema'

const { user: currentUser } = useUserSession()
const { data: users, refresh } = useFetch<User[]>('/api/settings/users', { default: () => [] })
const { isFormOpen, isConfirmOpen, errorMessage, isWorking, openForm: showForm, runAction } = useFormActions(refresh)

const canEdit = computed(() => currentUser.value?.isAdmin === true)
const editingUser = ref<User | null>(null)

function openForm(user: User | null) {
  editingUser.value = user
  showForm()
}

function saveUser(values: CreateUserInput | UpdateUserInput) {
  const user = editingUser.value
  const request = user
    ? () => $fetch(`/api/settings/users/${user.id}`, { method: 'PUT', body: values })
    : () => $fetch('/api/settings/users', { method: 'POST', body: values })
  runAction(request, 'Cambios guardados')
}

function deleteUser() {
  const user = editingUser.value
  if (!user) return
  const request = () => $fetch(`/api/settings/users/${user.id}`, { method: 'DELETE' })
  runAction(request, 'Usuario eliminado')
}
</script>

<template>
  <section>
    <div class="flex h-[50px] items-center justify-between pr-4 pl-5">
      <h2 class="text-[13px] font-semibold">
        Usuarios
      </h2>
      <Button v-if="canEdit" @click="openForm(null)">
        <Plus /> Nuevo usuario
      </Button>
    </div>

    <UsersTable :users="users" :can-edit="canEdit" @edit="openForm" />

    <UserFormDialog
      v-model:open="isFormOpen"
      :user="editingUser"
      :error-message="errorMessage"
      :is-saving="isWorking"
      @submit="saveUser"
      @delete="isConfirmOpen = true"
    />

    <ConfirmDialog
      v-model:open="isConfirmOpen"
      title="¿Eliminar el usuario?"
      confirm-label="Eliminar"
      :is-working="isWorking"
      @confirm="deleteUser"
    >
      Se eliminará <b class="font-semibold text-text">{{ editingUser?.name }}</b>. Esta acción no se puede deshacer.
    </ConfirmDialog>
  </section>
</template>
