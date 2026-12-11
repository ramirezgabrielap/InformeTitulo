<script setup lang="ts">
import type { AuditSection } from '#shared/schemas/auditLogSchema'

defineProps<{
  entries: { id: number, createdAt: string, userName: string, section: AuditSection, action: string }[]
  emptyMessage: string
}>()
</script>

<template>
  <table class="w-full border-collapse text-left">
    <thead>
      <tr class="h-[34px] border-b border-line text-xs text-text-3">
        <th class="w-44 pl-5 font-medium" aria-sort="descending">Fecha y hora <span class="ml-1">↓</span></th>
        <th class="w-44 font-medium">Usuario</th>
        <th class="w-40 font-medium">Sección</th>
        <th class="pr-5 font-medium">Acción</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="entries.length === 0">
        <td colspan="4" class="h-20 text-center text-text-3">{{ emptyMessage }}</td>
      </tr>
      <tr v-for="entry in entries" :key="entry.id" class="h-10 border-b border-line-soft hover:bg-[#FAFAFB]">
        <td class="pl-5 text-text-2 tabular-nums">{{ formatDateTime(entry.createdAt) }}</td>
        <td>{{ entry.userName }}</td>
        <td>
          <span class="inline-flex items-center rounded-full border border-line bg-surface px-2 py-px text-[11px] font-medium whitespace-nowrap text-text-2">
            {{ AUDIT_SECTION_LABELS[entry.section] }}
          </span>
        </td>
        <td class="py-2 pr-5">{{ entry.action }}</td>
      </tr>
    </tbody>
  </table>
</template>
