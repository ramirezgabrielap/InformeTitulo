<script setup lang="ts">
import { DialogDescription } from 'reka-ui'
import { productSchema } from '#shared/schemas/productSchema'
import type { ProductInput } from '#shared/schemas/productSchema'
import type { BrandOption, ProductRow } from '#shared/types/catalogs'

const PAYMENT_TYPE_OPTIONS = toOptions(PAYMENT_TYPE_LABELS)
const AUTHORIZATION_OPTIONS = toOptions(AUTHORIZATION_LABELS)

const props = defineProps<{
  product: ProductRow | null
  brands: BrandOption[]
  errorMessage: string
  isSaving: boolean
}>()

const emit = defineEmits<{
  submit: [values: ProductInput]
  delete: []
}>()

const isOpen = defineModel<boolean>('open', { required: true })

const form = reactive({ name: '', brandId: null as number | null, paymentType: '', authorization: '' })
const fieldErrors = reactive({ name: '', brandId: '', paymentType: '', authorization: '' })

const brandOptions = computed(() => props.brands.map(brand => ({ value: brand.id, label: brand.name })))

watch(isOpen, (open) => {
  if (!open) return
  Object.assign(form, {
    name: props.product?.name ?? '',
    brandId: props.product?.brand.id ?? null,
    paymentType: props.product?.paymentType ?? '',
    authorization: props.product?.authorization ?? ''
  })
  Object.assign(fieldErrors, { name: '', brandId: '', paymentType: '', authorization: '' })
})

function submit() {
  const result = productSchema.safeParse({
    name: form.name,
    brandId: form.brandId ?? undefined,
    paymentType: form.paymentType || undefined,
    authorization: form.authorization || undefined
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
          <DialogTitle>{{ product ? 'Editar producto' : 'Nuevo producto' }}</DialogTitle>
          <DialogDescription v-if="product" class="mt-px text-xs text-text-3">
            {{ product.brand.name }}
          </DialogDescription>
          <DialogDescription v-else class="sr-only">
            Datos del producto nuevo
          </DialogDescription>
        </div>

        <div class="overflow-y-auto px-5 pt-4 pb-1.5">
          <AlertMessage v-if="errorMessage" variant="error" class="mb-4">
            {{ errorMessage }}
          </AlertMessage>

          <FormField label="Nombre" input-id="product-name" :error="fieldErrors.name" required>
            <Input id="product-name" v-model="form.name" :aria-invalid="!!fieldErrors.name" />
          </FormField>

          <FormField label="Marca" input-id="product-brand" :error="fieldErrors.brandId" required>
            <NativeSelect
              id="product-brand"
              v-model="form.brandId"
              :options="brandOptions"
              placeholder="Seleccionar marca…"
              :invalid="!!fieldErrors.brandId"
            />
          </FormField>

          <div class="mb-3.5">
            <span class="mb-1.5 block text-[12.5px] font-medium text-text-2">
              Tipo de pago<span class="ml-0.5 text-orange">*</span>
            </span>
            <SegmentedControl v-model="form.paymentType" label="Tipo de pago" :options="PAYMENT_TYPE_OPTIONS" />
            <p v-if="fieldErrors.paymentType" class="mt-[5px] text-[11.5px] text-danger">{{ fieldErrors.paymentType }}</p>
          </div>

          <div class="mb-3.5">
            <span class="mb-1.5 block text-[12.5px] font-medium text-text-2">
              Autorización<span class="ml-0.5 text-orange">*</span>
            </span>
            <SegmentedControl v-model="form.authorization" label="Autorización" :options="AUTHORIZATION_OPTIONS" />
            <p v-if="fieldErrors.authorization" class="mt-[5px] text-[11.5px] text-danger">{{ fieldErrors.authorization }}</p>
          </div>

          <div v-if="product" class="mb-3.5">
            <span class="mb-1.5 block text-[12.5px] font-medium text-text-2">Instalaciones</span>
            <div class="flex h-8 items-center justify-between rounded-sm border border-dashed border-[#D4D4D8] px-2.5 text-text-2 tabular-nums">
              {{ formatNumber(product.installations) }}
              <span class="text-[11.5px] text-text-3">Se actualiza desde la carga SCCM</span>
            </div>
          </div>
        </div>

        <div class="mt-2.5 flex items-center gap-2 border-t border-line bg-[#FAFAFB] py-3 pr-4 pl-5">
          <button
            v-if="product"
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
