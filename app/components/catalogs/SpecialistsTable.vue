<script setup lang="ts">
import { Pencil } from '@lucide/vue'
import type { SpecialistRow } from '#shared/types/catalogs'

defineProps<{
  specialists: SpecialistRow[]
  emptyMessage: string
}>()

const emit = defineEmits<{ edit: [specialist: SpecialistRow] }>()
const isDescending = defineModel<boolean>('isDescending', { required: true })

const VISIBLE_BRANDS = 2
</script>

<template>
  <table class="w-full border-collapse text-left">
    <thead>
      <tr class="h-[34px] border-b border-line text-xs text-text-3">
        <th class="pl-5 font-medium" :aria-sort="isDescending ? 'descending' : 'ascending'">
          <button type="button" class="font-medium hover:text-text" @click="isDescending = !isDescending">
            Nombre <span class="ml-1">{{ isDescending ? '↓' : '↑' }}</span>
          </button>
        </th>
        <th class="font-medium">Correo</th>
        <th class="font-medium">Marcas asignadas</th>
        <th class="w-12" />
      </tr>
    </thead>
    <tbody>
      <tr v-if="specialists.length === 0">
        <td colspan="4" class="h-20 text-center text-text-3">{{ emptyMessage }}</td>
      </tr>
      <tr
        v-for="specialist in specialists"
        :key="specialist.id"
        class="group h-10 border-b border-line-soft hover:bg-[#FAFAFB]"
      >
        <td class="pl-5 font-medium">{{ specialist.name }} {{ specialist.lastName }}</td>
        <td class="text-text-3">{{ specialist.email }}</td>
        <td>
          <template v-if="specialist.brands.length">
            {{ specialist.brands.slice(0, VISIBLE_BRANDS).map(brand => brand.name).join(', ') }}
            <span v-if="specialist.brands.length > VISIBLE_BRANDS" class="text-text-3">
              +{{ specialist.brands.length - VISIBLE_BRANDS }}
            </span>
          </template>
          <span v-else class="text-text-3">Sin marcas</span>
        </td>
        <td class="pr-3 text-right">
          <Button
            variant="ghost"
            size="icon"
            class="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            :aria-label="`Editar ${specialist.name} ${specialist.lastName}`"
            @click="emit('edit', specialist)"
          >
            <Pencil />
          </Button>
        </td>
      </tr>
    </tbody>
  </table>
</template>
