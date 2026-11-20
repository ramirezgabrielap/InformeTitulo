<script setup lang="ts">
import type { User } from '#auth-utils'
import { Pencil } from '@lucide/vue'

defineProps<{
  users: User[]
  canEdit: boolean
}>()

const emit = defineEmits<{ edit: [user: User] }>()
</script>

<template>
  <table class="w-full border-collapse text-left">
    <thead>
      <tr class="h-[34px] border-b border-line text-xs font-medium text-text-3">
        <th class="pl-5 font-medium">Nombre</th>
        <th class="font-medium">Correo</th>
        <th class="font-medium">Rol</th>
        <th class="w-12" />
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="user in users"
        :key="user.id"
        class="group h-10 border-b border-line-soft hover:bg-[#FAFAFB]"
      >
        <td class="pl-5 font-medium">{{ user.name }}</td>
        <td class="text-text-2">{{ user.email }}</td>
        <td><RoleBadge :is-admin="user.isAdmin" /></td>
        <td class="pr-3 text-right">
          <Button
            v-if="canEdit && !user.isAdmin"
            variant="ghost"
            size="icon"
            class="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            :aria-label="`Editar ${user.name}`"
            @click="emit('edit', user)"
          >
            <Pencil />
          </Button>
        </td>
      </tr>
    </tbody>
  </table>
</template>
