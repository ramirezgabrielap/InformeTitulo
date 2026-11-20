<script setup lang="ts">
import { DialogDescription } from 'reka-ui'

defineProps<{
  title: string
  confirmLabel: string
  isWorking?: boolean
}>()

const emit = defineEmits<{ confirm: [] }>()
const isOpen = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent :show-close-button="false" class="top-1/2 w-[400px] -translate-y-1/2">
      <div class="px-5 pt-[18px] pb-1">
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription class="mt-2 text-text-2">
          <slot />
        </DialogDescription>
      </div>
      <div class="mt-2.5 flex items-center justify-end gap-2 border-t border-line bg-[#FAFAFB] py-3 pr-4 pl-5">
        <Button variant="outline" @click="isOpen = false">
          Cancelar
        </Button>
        <Button variant="destructive" :disabled="isWorking" @click="emit('confirm')">
          {{ confirmLabel }}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
