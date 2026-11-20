<script setup lang="ts">
import type { ProductRow } from '#shared/types/catalogs'

defineProps<{
  products: ProductRow[]
  emptyMessage: string
}>()

const isDescending = defineModel<boolean>('isDescending', { required: true })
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
        <th class="font-medium">Marca</th>
        <th class="font-medium">Tipo de pago</th>
        <th class="font-medium">Autorización</th>
        <th class="pr-5 text-right font-medium">Instalaciones</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="products.length === 0">
        <td colspan="5" class="h-20 text-center text-text-3">{{ emptyMessage }}</td>
      </tr>
      <tr v-for="product in products" :key="product.id" class="h-10 border-b border-line-soft hover:bg-[#FAFAFB]">
        <td class="pl-5 font-medium">{{ product.name }}</td>
        <td>
          <NuxtLink to="/catalogs/brands" class="text-blue hover:underline">{{ product.brand.name }}</NuxtLink>
        </td>
        <td>
          <template v-if="product.paymentType">{{ PAYMENT_TYPE_LABELS[product.paymentType] }}</template>
          <span v-else class="text-text-3">—</span>
        </td>
        <td>
          <AuthorizationBadge :authorization="product.authorization" />
        </td>
        <td class="pr-5 text-right tabular-nums">{{ formatNumber(product.installations) }}</td>
      </tr>
    </tbody>
  </table>
</template>
