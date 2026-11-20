<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const route = useRoute()
const signedOut = computed(() => route.query.signedOut === '1')
</script>

<template>
  <LoginForm :signed-out="signedOut" />
</template>
