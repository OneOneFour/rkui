<script setup>
import Plot from '@oneonefour/rkui-plots/components/plot/Plot.vue'
import PlotBand from '@oneonefour/rkui-plots/components/plot/PlotBand.vue'
import PlotLine from '@oneonefour/rkui-plots/components/plot/PlotLine.vue'
import SmallMultiple from '@oneonefour/rkui-plots/components/small-multiples/SmallMultiple.vue'
import SmallMultiples from '@oneonefour/rkui-plots/components/small-multiples/SmallMultiples.vue'
import { extent } from '@oneonefour/rkui-plots/shared/values.ts'
import gistemp from '../../data/gistemp-monthly.json'

const months = Array.from({ length: 12 }, (_, month) => month)

// Each decade's twelve months: the mean over its years, and its coldest and warmest.
const decades = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map((start) => {
  const years = gistemp.anomaly_c_by_month.filter(
    (_, i) => gistemp.year[i] >= start && gistemp.year[i] < start + 10,
  )
  const month = (m) => years.map((year) => year[m])
  return {
    name: `${start}s`,
    mean: months.map((m) => month(m).reduce((sum, value) => sum + value) / years.length),
    low: months.map((m) => Math.min(...month(m))),
    high: months.map((m) => Math.max(...month(m))),
  }
})

// One y range that holds every panel's values, so every panel has the same ticks.
const yDomain = extent(...decades.flatMap((decade) => [decade.low, decade.high]))
</script>

<template>
  <SmallMultiples label="Global temperature anomaly through the year, a panel for each decade">
    <SmallMultiple v-for="decade in decades" :key="decade.name" :label="decade.name">
      <Plot
        :label="`Global temperature anomaly by month in the ${decade.name}: the decade's mean and its range`"
        unit="°C"
        :format="{ signDisplay: 'exceptZero' }"
        :y-domain="yDomain"
        start="2001-01-01"
        interval="month"
      >
        <PlotBand :low="decade.low" :high="decade.high" />
        <PlotLine :values="decade.mean" />
      </Plot>
    </SmallMultiple>
  </SmallMultiples>
</template>
