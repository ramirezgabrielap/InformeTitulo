<script setup lang="ts">
defineProps<{
  label: string
  inputId: string
  error?: string
  required?: boolean
}>()
</script>

<template>
  <div class="mb-3.5">
    <label :for="inputId" class="mb-1.5 block text-[12.5px] font-medium text-text-2">
      {{ label }}<span v-if="required" class="ml-0.5 text-orange">*</span>
    </label>
    <slot />
    <p v-if="error" :id="`${inputId}-error`" class="mt-[5px] text-[11.5px] text-danger">
      {{ error }}
    </p>
  </div>
</template>
