<script setup lang="ts">
import { Check, FileText, TriangleAlert, Upload } from '@lucide/vue'
import { DialogDescription } from 'reka-ui'
import type { UploadPreview } from '#shared/types/dataUploads'
import { formatDataDate, formatUploadNumber } from '#shared/utils/formatUploadNumber'

const PREVIEW_ERRORS_SHOWN = 5

defineProps<{
  errorMessage: string
  isSaving: boolean
}>()

const emit = defineEmits<{ submit: [file: File] }>()
const isOpen = defineModel<boolean>('open', { required: true })

const file = ref<File | null>(null)
const preview = ref<UploadPreview | null>(null)
const previewError = ref('')
const isReading = ref(false)
const isDragging = ref(false)
const input = ref<HTMLInputElement | null>(null)

const canUpload = computed(() => !!file.value && !!preview.value && !preview.value.blocking && !isReading.value)

interface CheckItem {
  isOk: boolean
  text: string
}

const checks = computed<CheckItem[]>(() => {
  const result = preview.value
  if (!result) return []
  const items: CheckItem[] = []
  if (result.blocking) items.push({ isOk: false, text: result.blocking })
  if (result.dataDate) items.push({ isOk: true, text: `Fecha de los datos: ${formatDataDate(result.dataDate)}` })
  if (result.blocking && !result.dataDate) return items
  if (result.errorCount) {
    items.push({ isOk: false, text: `${formatNumber(result.errorCount)} ${result.errorCount === 1 ? 'error' : 'errores'}: si cargas el archivo, la carga quedará Fallida.` })
    return items
  }
  items.push({
    isOk: true,
    text: `${formatNumber(result.products)} productos · ${formatNumber(result.brands)} marcas · ${formatNumber(result.installations)} instalaciones`
  })
  items.push(result.identicalTo
    ? {
        isOk: false,
        text: `Es idéntico a la carga ${formatUploadNumber(result.identicalTo.id)} del ${formatDataDate(result.identicalTo.dataDate)}. Revisa que sea el archivo correcto; puedes cargarlo igual.`
      }
    : { isOk: true, text: 'No es idéntico a ninguna carga anterior' })
  if (result.newProducts) items.push({ isOk: false, text: `${formatNumber(result.newProducts)} ${result.newProducts === 1 ? 'producto nuevo quedará' : 'productos nuevos quedarán'} por clasificar` })
  if (result.newBrands) items.push({ isOk: false, text: `${formatNumber(result.newBrands)} ${result.newBrands === 1 ? 'marca nueva quedará' : 'marcas nuevas quedarán'} por clasificar` })
  if (result.missingProducts) items.push({ isOk: false, text: `${formatNumber(result.missingProducts)} ${result.missingProducts === 1 ? 'producto de la última carga no viene' : 'productos de la última carga no vienen'} en este archivo` })
  return items
})

const shownErrors = computed(() => preview.value?.errors.slice(0, PREVIEW_ERRORS_SHOWN) ?? [])

watch(isOpen, (open) => {
  if (open) removeFile()
})

function removeFile() {
  file.value = null
  preview.value = null
  previewError.value = ''
  if (input.value) input.value.value = ''
}

function onPick(event: Event) {
  const picked = (event.target as HTMLInputElement).files?.[0]
  if (picked) readFile(picked)
}

function onDrop(event: DragEvent) {
  isDragging.value = false
  const dropped = event.dataTransfer?.files[0]
  if (dropped) readFile(dropped)
}

async function readFile(picked: File) {
  file.value = picked
  preview.value = null
  previewError.value = ''
  isReading.value = true
  const body = new FormData()
  body.append('file', picked)
  try {
    const request = $fetch<UploadPreview>('/api/tools/data-uploads/preview', { method: 'POST', body })
    preview.value = await request
  } catch (error) {
    previewError.value = getErrorMessage(error)
  } finally {
    isReading.value = false
  }
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${formatNumber(Math.max(1, Math.round(bytes / 1024)))} KB` : `${formatNumber(bytes / 1024 / 1024, 1)} MB`
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent>
      <div class="pt-[18px] pr-12 pl-5">
        <DialogTitle>Nueva carga</DialogTitle>
        <DialogDescription class="sr-only">Sube el archivo de SCCM en formato .csv o .xlsx</DialogDescription>
      </div>

      <div class="overflow-y-auto px-5 pt-4 pb-1.5">
        <AlertMessage v-if="errorMessage" variant="error" class="mb-4">{{ errorMessage }}</AlertMessage>

        <label
          v-if="!file"
          class="block cursor-pointer rounded-lg border-[1.5px] border-dashed px-5 py-[30px] text-center transition-colors hover:border-blue hover:bg-blue-soft"
          :class="isDragging ? 'border-blue bg-blue-soft' : 'border-[#D4D4D8]'"
          @dragover.prevent="isDragging = true"
          @dragleave="isDragging = false"
          @drop.prevent="onDrop"
        >
          <Upload class="mx-auto size-[22px] stroke-[1.7] text-text-3" />
          <span class="mt-2 block text-[13px] font-medium">Arrastra el archivo aquí o <span class="text-blue">selecciónalo</span></span>
          <span class="mt-0.5 block text-xs text-text-3">.csv o .xlsx</span>
          <input ref="input" type="file" accept=".csv,.xlsx" class="sr-only" @change="onPick">
        </label>

        <template v-else>
          <div class="flex items-center gap-2.5 rounded-lg border border-line px-3 py-2.5">
            <FileText class="size-[18px] flex-none stroke-[1.7] text-blue" />
            <div class="min-w-0 flex-1">
              <b class="block truncate font-medium">{{ file.name }}</b>
              <span class="text-[11.5px] text-text-3">{{ formatSize(file.size) }}</span>
            </div>
            <button type="button" class="text-[12.5px] font-medium text-danger hover:underline" @click="removeFile">Quitar</button>
          </div>

          <div class="mt-4 mb-2 text-[12.5px] font-medium text-text-2">Validación del archivo</div>
          <p v-if="isReading" class="mb-2 text-[12.5px] text-text-3">Revisando el archivo…</p>
          <AlertMessage v-else-if="previewError" variant="error" class="mb-2">{{ previewError }}</AlertMessage>
          <ul v-else class="mb-2 flex flex-col gap-[7px]">
            <li v-for="item in checks" :key="item.text" class="flex items-start gap-2 text-[12.5px] text-text-2">
              <Check v-if="item.isOk" class="mt-0.5 size-3.5 flex-none stroke-[2.2] text-blue" />
              <TriangleAlert v-else class="mt-0.5 size-3.5 flex-none stroke-[1.8] text-orange" />
              <span>{{ item.text }}</span>
            </li>
          </ul>
          <table v-if="shownErrors.length" class="mb-2 w-full border-collapse text-left text-xs">
            <thead>
              <tr class="h-7 border-b border-line text-text-3">
                <th class="w-14 font-medium">Fila</th>
                <th class="w-24 font-medium">Columna</th>
                <th class="font-medium">Problema</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="error in shownErrors" :key="`${error.row}-${error.column}`" class="h-7 border-b border-line-soft">
                <td class="font-mono">{{ error.row }}</td>
                <td>{{ error.column }}</td>
                <td>{{ error.problem }}</td>
              </tr>
            </tbody>
          </table>
        </template>
      </div>

      <div class="mt-2.5 flex items-center justify-end gap-2 border-t border-line bg-[#FAFAFB] py-3 pr-4 pl-5">
        <Button variant="outline" @click="isOpen = false">Cancelar</Button>
        <Button :disabled="!canUpload || isSaving" @click="file && emit('submit', file)">Cargar datos</Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
