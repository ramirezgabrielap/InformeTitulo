<script setup lang="ts">
const { user } = useUserSession()

const firstName = computed(() => user.value?.name.split(' ')[0] ?? '')
const today = formatLongDate(new Date())
</script>

<template>
  <div class="mb-[18px]">
    <p class="text-[22px] leading-[1.3] font-semibold tracking-[-0.5px]">
      Hola, {{ firstName }}
    </p>
    <p class="mt-0.5 text-[13px] text-text-3">
      {{ today }}
    </p>
  </div>
</template>
