<script setup lang="ts">
import { Pencil } from '@lucide/vue'
import type { SettingKey } from '#shared/schemas/settingSchema'

export interface Parameter {
  key: SettingKey
  value: number
}

defineProps<{
  parameters: Parameter[]
  canEdit: boolean
}>()

const emit = defineEmits<{ edit: [parameter: Parameter] }>()
</script>

<template>
  <table class="w-full border-collapse text-left">
    <thead>
      <tr class="h-[34px] border-b border-line text-xs font-medium text-text-3">
        <th class="pl-5 font-medium">Parámetro</th>
        <th class="font-medium">Se usa en</th>
        <th class="w-24 text-right font-medium">Valor</th>
        <th class="w-12" />
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="parameter in parameters"
        :key="parameter.key"
        class="group h-10 border-b border-line-soft hover:bg-[#FAFAFB]"
      >
        <td class="pl-5 font-medium">{{ SETTING_LABELS[parameter.key].name }}</td>
        <td class="text-text-2">{{ SETTING_LABELS[parameter.key].usedIn }}</td>
        <td class="text-right tabular-nums">{{ formatNumber(parameter.value) }} %</td>
        <td class="pr-3 text-right">
          <Button
            v-if="canEdit"
            variant="ghost"
            size="icon"
            class="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            :aria-label="`Editar ${SETTING_LABELS[parameter.key].name}`"
            @click="emit('edit', parameter)"
          >
            <Pencil />
          </Button>
        </td>
      </tr>
    </tbody>
  </table>
</template>
