<script setup lang="ts">
import { DialogDescription } from 'reka-ui'
import { specialistSchema } from '#shared/schemas/specialistSchema'
import type { SpecialistInput } from '#shared/schemas/specialistSchema'
import type { BrandOption, SpecialistRow } from '#shared/types/catalogs'

const props = defineProps<{
  specialist: SpecialistRow | null
  brandOptions: BrandOption[]
  errorMessage: string
  isSaving: boolean
}>()

const emit = defineEmits<{
  submit: [values: SpecialistInput]
  delete: []
}>()

const isOpen = defineModel<boolean>('open', { required: true })

const form = reactive({ name: '', lastName: '', email: '', brands: [] as BrandOption[] })
const fieldErrors = reactive({ name: '', lastName: '', email: '' })

watch(isOpen, (open) => {
  if (!open) return
  Object.assign(form, {
    name: props.specialist?.name ?? '',
    lastName: props.specialist?.lastName ?? '',
    email: props.specialist?.email ?? '',
    brands: [...(props.specialist?.brands ?? [])]
  })
  Object.assign(fieldErrors, { name: '', lastName: '', email: '' })
})

function submit() {
  const result = specialistSchema.safeParse({
    name: form.name,
    lastName: form.lastName,
    email: form.email,
    brandIds: form.brands.map(brand => brand.id)
  })
  const issues = result.success ? [] : result.error.issues
  for (const field of Object.keys(fieldErrors) as (keyof typeof fieldErrors)[]) {
    fieldErrors[field] = issues.find(issue => issue.path[0] === field)?.message ?? ''
  }
  if (result.success) emit('submit', result.data)
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent>
      <form novalidate class="flex min-h-0 flex-col" @submit.prevent="submit">
        <div class="pt-[18px] pr-12 pl-5">
          <DialogTitle>{{ specialist ? 'Editar especialista' : 'Nuevo especialista' }}</DialogTitle>
          <DialogDescription v-if="specialist" class="mt-px text-xs text-text-3">
            {{ specialist.email }}
          </DialogDescription>
          <DialogDescription v-else class="sr-only">
            Datos del especialista nuevo
          </DialogDescription>
        </div>

        <div class="overflow-y-auto px-5 pt-4 pb-1.5">
          <AlertMessage v-if="errorMessage" variant="error" class="mb-4">
            {{ errorMessage }}
          </AlertMessage>

          <div class="grid grid-cols-2 gap-3">
            <FormField label="Nombre" input-id="specialist-name" :error="fieldErrors.name" required>
              <Input id="specialist-name" v-model="form.name" :aria-invalid="!!fieldErrors.name" />
            </FormField>
            <FormField label="Apellido" input-id="specialist-last-name" :error="fieldErrors.lastName" required>
              <Input id="specialist-last-name" v-model="form.lastName" :aria-invalid="!!fieldErrors.lastName" />
            </FormField>
          </div>

          <FormField label="Correo" input-id="specialist-email" :error="fieldErrors.email" required>
            <Input id="specialist-email" v-model="form.email" type="email" :aria-invalid="!!fieldErrors.email" />
          </FormField>

          <FormField label="Marcas asignadas" input-id="specialist-brands">
            <ChipMultiSelect
              v-model="form.brands"
              input-id="specialist-brands"
              :options="brandOptions"
              placeholder="Agregar marca…"
              empty-text="No hay marcas para asignar"
            />
          </FormField>
        </div>

        <div class="mt-2.5 flex items-center gap-2 border-t border-line bg-[#FAFAFB] py-3 pr-4 pl-5">
          <button
            v-if="specialist"
            type="button"
            class="px-1 text-[12.5px] font-medium text-danger hover:underline"
            @click="emit('delete')"
          >
            Eliminar
          </button>
          <span class="flex-1" />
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
