<script setup lang="ts">
import type { Component } from 'vue'
import {
  ChartColumn, ChartPie, LayoutDashboard, Package, Presentation,
  Tag, Upload, User, UserCog, Users
} from '@lucide/vue'

interface MenuItem {
  label: string
  to: string
  icon: Component
}

interface MenuGroup {
  label: string
  items: MenuItem[]
}

const home: MenuItem = { label: 'Dashboard', to: '/', icon: LayoutDashboard }

const groups: MenuGroup[] = [
  {
    label: 'Reportes',
    items: [
      { label: 'Productos', to: '/reports/products', icon: ChartColumn },
      { label: 'Marcas', to: '/reports/brands', icon: ChartPie },
      { label: 'Especialistas', to: '/reports/specialists', icon: Users },
      { label: 'Gestión', to: '/reports/management', icon: UserCog },
      { label: 'Comité', to: '/reports/committee', icon: Presentation }
    ]
  },
  {
    label: 'Mantenedores',
    items: [
      { label: 'Productos', to: '/catalogs/products', icon: Package },
      { label: 'Marcas', to: '/catalogs/brands', icon: Tag },
      { label: 'Especialistas', to: '/catalogs/specialists', icon: User }
    ]
  },
  {
    label: 'Herramientas',
    items: [
      { label: 'Carga de datos', to: '/tools/data-upload', icon: Upload }
    ]
  }
]
</script>

<template>
  <aside class="fixed inset-y-0 left-0 flex w-(--sidebar-width) flex-col">
    <div class="flex items-center gap-[9px] pt-3.5 pr-3.5 pb-2.5 pl-[18px]">
      <div class="grid size-[22px] place-items-center rounded-sm bg-blue text-[11px] font-bold tracking-[-.02em] text-white">
        C
      </div>
      <div class="text-[13.5px] font-semibold">
        <span class="font-bold text-blue">CENCO</span>mpliance
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto pt-1 pr-2.5 pb-4 pl-3">
      <SideMenuItem v-bind="home" />

      <div v-for="group in groups" :key="group.label" class="mt-[18px]">
        <div class="px-2.5 pb-1 text-xs font-medium text-text-3">
          {{ group.label }}
        </div>
        <SideMenuItem v-for="item in group.items" :key="item.to" v-bind="item" />
      </div>
    </nav>
  </aside>
</template>
