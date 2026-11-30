<script setup>
import { computed, ref } from 'vue'
import Segmented from '@oneonefour/rkui/components/segmented/Segmented.vue'
import SegmentedOption from '@oneonefour/rkui/components/segmented/SegmentedOption.vue'
import Plot from '@oneonefour/rkui-plots/components/plot/Plot.vue'
import PlotLine from '@oneonefour/rkui-plots/components/plot/PlotLine.vue'
import park from '../../data/central-park-tmax.json'

const shown = ref('2025')
const series = computed(() =>
  shown.value === '2025'
    ? { values: park.recent_c, label: '2025' }
    : { values: park.p50_c, label: '1991–2020 median' },
)
</script>

<template>
  <div style="display: grid; gap: var(--rkui-space-3); justify-items: start; inline-size: 100%">
    <Segmented v-model="shown" legend="Year">
      <SegmentedOption value="2025">2025</SegmentedOption>
      <SegmentedOption value="median">1991–2020</SegmentedOption>
    </Segmented>
    <Plot
      :label="`Daily high temperature in Central Park: ${series.label}`"
      unit="°C"
      start="2025-01-01"
      interval="day"
    >
      <PlotLine :values="series.values" :label="series.label" hue="coral" />
    </Plot>
  </div>
</template>
