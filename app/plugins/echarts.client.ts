import { LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { use } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

export default defineNuxtPlugin((nuxtApp) => {
  use([PieChart, LineChart, GridComponent, TooltipComponent, SVGRenderer])
  nuxtApp.vueApp.component('VChart', VChart)
})
