<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue'

defineOptions({ inheritAttrs: false })

const password = defineModel<string>({ default: '' })
const isVisible = ref(false)
</script>

<template>
  <div class="relative">
    <Input
      v-model="password"
      :type="isVisible ? 'text' : 'password'"
      class="pr-9"
      v-bind="$attrs"
    />
    <button
      type="button"
      class="absolute inset-y-0 right-0 grid w-8 place-items-center rounded-r-sm text-text-3 hover:text-text-2"
      :aria-label="isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
      :title="isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
      @click="isVisible = !isVisible"
    >
      <component :is="isVisible ? EyeOff : Eye" class="size-[15px] stroke-[1.7]" />
    </button>
  </div>
</template>
