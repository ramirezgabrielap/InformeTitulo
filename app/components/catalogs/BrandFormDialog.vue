<script setup lang="ts">
import { DialogDescription } from 'reka-ui'
import { brandSchema } from '#shared/schemas/brandSchema'
import type { BrandInput } from '#shared/schemas/brandSchema'
import type { BrandRow, LogoChange, SpecialistRow } from '#shared/types/catalogs'

const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_LOGO_BYTES = 500 * 1024

const ADMINISTRATION_OPTIONS = [
  { value: 'LICENSING', label: 'Administra Licen' },
  { value: 'EXTERNAL', label: 'Marca Externa' }
]

const props = defineProps<{
  brand: BrandRow | null
  specialists: SpecialistRow[]
  logoVersion: number
  errorMessage: string
  isSaving: boolean
}>()

const emit = defineEmits<{
  submit: [values: BrandInput, logo: LogoChange]
  delete: []
}>()

const isOpen = defineModel<boolean>('open', { required: true })

const form = reactive({ name: '', administration: '', specialistId: null as number | null })
const fieldErrors = reactive({ name: '', administration: '', specialistId: '', logo: '' })
const logo = reactive<LogoChange>({ file: null, isRemoved: false })
const logoInput = useTemplateRef('logoInput')
const filePreviewUrl = ref<string | null>(null)

const logoPreviewUrl = computed(() => {
  if (filePreviewUrl.value) return filePreviewUrl.value
  if (logo.isRemoved || !props.brand) return null
  return getBrandLogoUrl(props.brand, props.logoVersion)
})

const isFree = computed(() => props.brand?.isFree ?? false)
const isSpecialistRequired = computed(() => form.administration === 'LICENSING')
const specialistOptions = computed(() => props.specialists.map(specialist => ({
  value: specialist.id,
  label: `${specialist.name} ${specialist.lastName}`
})))

const subtitle = computed(() => {
  if (!props.brand) return ''
  if (props.brand.isFree) return 'Gratuita'
  if (!props.brand.administration) return 'Pendiente de clasificación'
  return props.brand.administration === 'LICENSING' ? 'Administra Licen' : 'Marca Externa'
})

watch(isOpen, (open) => {
  if (!open) return
  Object.assign(form, {
    name: props.brand?.name ?? '',
    administration: initialAdministration(),
    specialistId: props.brand?.specialist?.id ?? null
  })
  Object.assign(fieldErrors, { name: '', administration: '', specialistId: '', logo: '' })
  Object.assign(logo, { file: null, isRemoved: false })
  setFilePreview(null)
})

onBeforeUnmount(() => setFilePreview(null))

function initialAdministration() {
  if (!props.brand) return 'LICENSING'
  return props.brand.administration ?? (props.brand.isFree ? 'LICENSING' : '')
}

function setFilePreview(file: File | null) {
  if (filePreviewUrl.value) URL.revokeObjectURL(filePreviewUrl.value)
  filePreviewUrl.value = file ? URL.createObjectURL(file) : null
}

function chooseLogo(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!LOGO_TYPES.includes(file.type)) {
    fieldErrors.logo = 'El logo debe ser PNG, JPG o WebP.'
    return
  }
  if (file.size > MAX_LOGO_BYTES) {
    fieldErrors.logo = 'El logo pesa más de 500 KB.'
    return
  }
  fieldErrors.logo = ''
  Object.assign(logo, { file, isRemoved: false })
  setFilePreview(file)
}

function removeLogo() {
  fieldErrors.logo = ''
  Object.assign(logo, { file: null, isRemoved: Boolean(props.brand?.logo) })
  setFilePreview(null)
}

function submit() {
  const result = brandSchema.safeParse({
    ...form,
    administration: form.administration || undefined,
    specialistId: isFree.value ? null : form.specialistId
  })
  const issues = result.success ? [] : result.error.issues
  fieldErrors.name = issues.find(issue => issue.path[0] === 'name')?.message ?? ''
  fieldErrors.administration = issues.find(issue => issue.path[0] === 'administration')?.message ?? ''
  fieldErrors.specialistId = !isFree.value && isSpecialistRequired.value && form.specialistId === null
    ? 'Elige un especialista.'
    : ''
  if (result.success && !fieldErrors.specialistId) emit('submit', result.data, { ...logo })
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

          <FormField label="Logo" input-id="brand-logo" :error="fieldErrors.logo">
            <div class="flex items-center gap-3">
              <BrandLogo :name="form.name" :src="logoPreviewUrl" size="large" />
              <input
                id="brand-logo"
                ref="logoInput"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                class="sr-only"
                @change="chooseLogo"
              >
              <Button type="button" variant="outline" @click="logoInput?.click()">
                {{ logoPreviewUrl ? 'Cambiar logo' : 'Subir logo' }}
              </Button>
              <button
                v-if="logoPreviewUrl"
                type="button"
                class="text-[12.5px] font-medium text-text-3 hover:text-text hover:underline"
                @click="removeLogo"
              >
                Quitar
              </button>
            </div>
            <p v-if="!fieldErrors.logo" class="mt-[5px] text-[11.5px] text-text-3">PNG, JPG o WebP de hasta 500 KB.</p>
          </FormField>

          <FormField label="Nombre" input-id="brand-name" :error="fieldErrors.name" required>
            <Input id="brand-name" v-model="form.name" placeholder="Ej: Microsoft" :aria-invalid="!!fieldErrors.name" />
          </FormField>

          <div v-if="isFree" class="mb-3.5">
            <span class="mb-1.5 block text-[12.5px] font-medium text-text-2">Administración</span>
            <div class="flex h-8 items-center justify-between rounded-sm border border-dashed border-[#D4D4D8] px-2.5">
              <AdministrationBadge :administration="null" is-free />
              <span class="text-[11.5px] text-text-3">Automático: todos sus productos son Free</span>
            </div>
          </div>
          <div v-else class="mb-3.5">
            <span class="mb-1.5 block text-[12.5px] font-medium text-text-2">
              Administración<span class="ml-0.5 text-orange">*</span>
            </span>
            <SegmentedControl v-model="form.administration" label="Administración" :options="ADMINISTRATION_OPTIONS" />
            <p v-if="fieldErrors.administration" class="mt-[5px] text-[11.5px] text-danger">{{ fieldErrors.administration }}</p>
            <p v-else class="mt-[5px] text-[11.5px] text-text-3">
              Si todos los productos de la marca son Free, se marca como “Gratuita” automáticamente.
            </p>
          </div>

          <FormField
            label="Especialista"
            input-id="brand-specialist"
            :error="fieldErrors.specialistId"
            :required="!isFree && isSpecialistRequired"
          >
            <NativeSelect
              id="brand-specialist"
              v-model="form.specialistId"
              :options="specialistOptions"
              :placeholder="isFree ? 'No aplica para marcas gratuitas'
                : isSpecialistRequired ? 'Seleccionar especialista…' : 'Sin especialista (opcional)'"
              :disabled="isFree"
              :invalid="!!fieldErrors.specialistId"
            />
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
