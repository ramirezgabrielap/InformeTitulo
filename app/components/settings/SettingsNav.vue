<script setup lang="ts">
import { SlidersHorizontal, Users } from '@lucide/vue'

const items = [
  { label: 'Usuarios', to: '/settings/users', icon: Users },
  { label: 'Parámetros', to: '/settings/parameters', icon: SlidersHorizontal }
]
</script>

<template>
  <nav class="w-[200px] flex-none border-r border-line p-3">
    <SideMenuItem v-for="item in items" :key="item.to" v-bind="item" />
  </nav>
</template>
