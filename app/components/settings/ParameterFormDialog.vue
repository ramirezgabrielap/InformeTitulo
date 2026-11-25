<script setup lang="ts">
import { DialogDescription } from 'reka-ui'
import { settingValueSchema } from '#shared/schemas/settingSchema'
import type { Parameter } from './ParametersTable.vue'

const props = defineProps<{
  parameter: Parameter | null
  errorMessage: string
  isSaving: boolean
}>()

const emit = defineEmits<{ submit: [value: number] }>()

const isOpen = defineModel<boolean>('open', { required: true })

const inputValue = ref('')
const fieldError = ref('')

const parsedValue = computed(() => settingValueSchema.safeParse({ value: inputValue.value.trim() === '' ? Number.NaN : Number(inputValue.value) }))

watch(isOpen, (open) => {
  if (!open) return
  inputValue.value = String(props.parameter?.value ?? '')
  fieldError.value = ''
})

watch(inputValue, () => {
  fieldError.value = ''
})

function submit() {
  const result = parsedValue.value
  fieldError.value = result.success ? '' : result.error.issues[0]?.message ?? ''
  if (result.success) emit('submit', result.data.value)
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent>
      <form v-if="parameter" novalidate @submit.prevent="submit">
        <div class="pt-[18px] pr-12 pl-5">
          <DialogTitle>Editar parámetro</DialogTitle>
          <DialogDescription class="mt-px text-xs text-text-3">
            {{ SETTING_LABELS[parameter.key].name }}
          </DialogDescription>
        </div>

        <div class="px-5 pt-4 pb-1.5">
          <AlertMessage v-if="errorMessage" variant="error" class="mb-4">
            {{ errorMessage }}
          </AlertMessage>

          <FormField label="Valor (%)" input-id="parameter-value" :error="fieldError" required>
            <Input id="parameter-value" v-model="inputValue" inputmode="numeric" class="w-28" :aria-invalid="!!fieldError" />
          </FormField>

          <div v-if="parsedValue.success" class="mb-3.5 flex flex-wrap items-center gap-2 text-xs text-text-3">
            Vista previa:
            <CompliancePill :compliance="parsedValue.data.value" :minimum="parsedValue.data.value" />
            <CompliancePill v-if="parsedValue.data.value > 0" :compliance="parsedValue.data.value - 0.1" :minimum="parsedValue.data.value" />
          </div>
        </div>

        <div class="mt-2.5 flex items-center justify-end gap-2 border-t border-line bg-[#FAFAFB] py-3 pr-4 pl-5">
          <Button type="button" variant="outline" @click="isOpen = false">
            Cancelar
          </Button>
          <Button type="submit" :disabled="isSaving">
            Guardar
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
</template>
