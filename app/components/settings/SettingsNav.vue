<script setup lang="ts">
import { Users } from '@lucide/vue'

const items = [
  { label: 'Usuarios', to: '/settings/users', icon: Users }
]
</script>

<template>
  <nav class="w-[200px] flex-none border-r border-line p-3">
    <SideMenuItem v-for="item in items" :key="item.to" v-bind="item" />
  </nav>
</template>
