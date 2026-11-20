<script setup lang="ts">
const { message } = useToast()
</script>

<template>
  <Transition
    enter-from-class="translate-y-1.5 opacity-0"
    leave-to-class="translate-y-1.5 opacity-0"
    enter-active-class="transition duration-200"
    leave-active-class="transition duration-200"
  >
    <div
      v-if="message"
      role="status"
      class="fixed right-6 bottom-6 z-[60] rounded-md bg-[#18181B] px-3.5 py-2.5 text-[12.5px] text-white shadow-[0_8px_24px_rgba(0,0,0,.18)]"
    >
      {{ message }}
    </div>
  </Transition>
</template>
