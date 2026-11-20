<script setup lang="ts">
import { ChevronsUpDown, LogOut, Settings } from '@lucide/vue'

const { user, clear } = useUserSession()
const initials = computed(() => getInitials(user.value?.name ?? ''))

async function signOut() {
  await clear()
  await navigateTo({ path: '/login', query: { signedOut: '1' } })
}
</script>

<template>
  <DropdownMenu v-if="user">
    <DropdownMenuTrigger
      class="flex w-full items-center gap-2.5 rounded-md px-1.5 py-1.5 text-left outline-none hover:bg-black/[.045] focus-visible:ring-3 focus-visible:ring-ring/30 data-[state=open]:bg-black/[.045]"
    >
      <span class="grid size-[26px] flex-none place-items-center rounded-full bg-[#E4E4E7] text-[10.5px] font-semibold text-text-2">
        {{ initials }}
      </span>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-[12.5px] font-medium">{{ user.name }}</span>
        <RoleBadge :is-admin="user.isAdmin" compact class="mt-0.5" />
      </span>
      <ChevronsUpDown class="size-3.5 flex-none text-text-3" />
    </DropdownMenuTrigger>

    <DropdownMenuContent side="top" align="start" class="w-(--reka-dropdown-menu-trigger-width)">
      <DropdownMenuItem @select="navigateTo('/settings/users')">
        <Settings />
        Configuración
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem @select="signOut">
        <LogOut />
        Cerrar sesión
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
