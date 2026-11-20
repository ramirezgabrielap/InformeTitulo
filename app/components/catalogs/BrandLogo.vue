<script setup lang="ts">
const props = defineProps<{
  name: string
  src: string | null
  size: 'small' | 'large'
}>()

const initial = computed(() => props.name.trim().charAt(0).toUpperCase())
</script>

<template>
  <img
    v-if="src"
    :src="src"
    alt=""
    class="shrink-0 rounded-[5px] object-contain"
    :class="size === 'small' ? 'size-5' : 'size-10 rounded-md border border-line'"
  >
  <span
    v-else
    aria-hidden="true"
    class="grid shrink-0 place-items-center bg-[#F1F1F3] font-semibold text-text-3"
    :class="size === 'small' ? 'size-5 rounded-[5px] text-[10.5px]' : 'size-10 rounded-md text-base'"
  >
    {{ initial }}
  </span>
</template>
