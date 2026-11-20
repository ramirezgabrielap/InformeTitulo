<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { DialogDescription } from 'reka-ui'
import { brandSchema } from '#shared/schemas/brandSchema'
import type { BrandInput } from '#shared/schemas/brandSchema'
import type { BrandAdministration, BrandRow, SpecialistRow } from '#shared/types/catalogs'

const ADMINISTRATION_OPTIONS = [
  { value: 'LICENSING', label: 'Administra Licen' },
  { value: 'EXTERNAL', label: 'Marca Externa' }
]

const props = defineProps<{
  brand: BrandRow | null
  specialists: SpecialistRow[]
  errorMessage: string
  isSaving: boolean
}>()

const emit = defineEmits<{
  submit: [values: BrandInput]
  delete: []
}>()

const isOpen = defineModel<boolean>('open', { required: true })

const form = reactive({ name: '', administration: 'LICENSING' as BrandAdministration, specialistId: null as number | null })
const fieldErrors = reactive({ name: '', specialistId: '' })

const isFree = computed(() => props.brand?.isFree ?? false)
const isSpecialistRequired = computed(() => form.administration === 'LICENSING')

const subtitle = computed(() => {
  if (!props.brand) return ''
  if (props.brand.isFree) return 'Gratuita'
  return props.brand.administration === 'LICENSING' ? 'Administra Licen' : 'Marca Externa'
})

watch(isOpen, (open) => {
  if (!open) return
  Object.assign(form, {
    name: props.brand?.name ?? '',
    administration: props.brand?.administration ?? 'LICENSING',
    specialistId: props.brand?.specialist?.id ?? null
  })
  Object.assign(fieldErrors, { name: '', specialistId: '' })
})

function submit() {
  const result = brandSchema.safeParse({ ...form, specialistId: isFree.value ? null : form.specialistId })
  fieldErrors.name = result.success ? '' : result.error.issues.find(issue => issue.path[0] === 'name')?.message ?? ''
  fieldErrors.specialistId = !isFree.value && isSpecialistRequired.value && form.specialistId === null
    ? 'Elige un especialista.'
    : ''
  if (result.success && !fieldErrors.specialistId) emit('submit', result.data)
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent>
      <form novalidate class="flex min-h-0 flex-col" @submit.prevent="submit">
        <div class="pt-[18px] pr-12 pl-5">
          <DialogTitle>{{ brand ? 'Editar marca' : 'Nueva marca' }}</DialogTitle>
          <DialogDescription v-if="brand" class="mt-px text-xs text-text-3">
            {{ subtitle }}
          </DialogDescription>
          <DialogDescription v-else class="sr-only">
            Datos de la marca nueva
          </DialogDescription>
        </div>

        <div class="overflow-y-auto px-5 pt-4 pb-1.5">
          <AlertMessage v-if="errorMessage" variant="error" class="mb-4">
            {{ errorMessage }}
          </AlertMessage>

          <FormField label="Nombre" input-id="brand-name" :error="fieldErrors.name" required>
            <Input id="brand-name" v-model="form.name" placeholder="Ej: Microsoft" :aria-invalid="!!fieldErrors.name" />
          </FormField>

          <div v-if="isFree" class="mb-3.5">
            <span class="mb-1.5 block text-[12.5px] font-medium text-text-2">Administración</span>
            <div class="flex h-8 items-center justify-between rounded-sm border border-dashed border-[#D4D4D8] px-2.5">
              <AdministrationBadge :administration="form.administration" is-free />
              <span class="text-[11.5px] text-text-3">Automático: todos sus productos son Free</span>
            </div>
          </div>
          <div v-else class="mb-3.5">
            <span class="mb-1.5 block text-[12.5px] font-medium text-text-2">
              Administración<span class="ml-0.5 text-orange">*</span>
            </span>
            <SegmentedControl v-model="form.administration" label="Administración" :options="ADMINISTRATION_OPTIONS" />
            <p class="mt-[5px] text-[11.5px] text-text-3">
              Si todos los productos de la marca son Free, se marca como “Gratuita” automáticamente.
            </p>
          </div>

          <FormField
            label="Especialista"
            input-id="brand-specialist"
            :error="fieldErrors.specialistId"
            :required="!isFree && isSpecialistRequired"
          >
            <span class="relative block">
              <select
                id="brand-specialist"
                v-model="form.specialistId"
                :disabled="isFree"
                :aria-invalid="!!fieldErrors.specialistId"
                class="h-8 w-full cursor-pointer appearance-none rounded-sm border border-line bg-surface pr-[26px] pl-2.5 text-[13px] text-text outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/15 aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-app disabled:text-text-3"
              >
                <option :value="null">
                  {{ isFree ? 'No aplica para marcas gratuitas'
                    : isSpecialistRequired ? 'Seleccionar especialista…' : 'Sin especialista (opcional)' }}
                </option>
                <option v-for="specialist in specialists" :key="specialist.id" :value="specialist.id">
                  {{ specialist.name }} {{ specialist.lastName }}
                </option>
              </select>
              <ChevronDown class="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-text-3" />
            </span>
          </FormField>
        </div>

        <div class="mt-2.5 flex items-center gap-2 border-t border-line bg-[#FAFAFB] py-3 pr-4 pl-5">
          <button
            v-if="brand"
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
