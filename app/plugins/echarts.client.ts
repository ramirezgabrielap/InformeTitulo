import { PieChart } from 'echarts/charts'
import { TooltipComponent } from 'echarts/components'
import { use } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

export default defineNuxtPlugin((nuxtApp) => {
  use([PieChart, TooltipComponent, SVGRenderer])
  nuxtApp.vueApp.component('VChart', VChart)
})
