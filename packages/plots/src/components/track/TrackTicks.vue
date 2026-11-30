<!--
  Part of `ValueRows`, which draws it: the labels under a track, at its ends and its reference
  (track.ts), which is hidden on a track narrower than it needs. Screen readers skip it, as they
  read the values themselves.
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { TrackTick } from '../../shared/track'

interface Props {
  /** The labels, in order along the track. */
  ticks: TrackTick[]
}

const { ticks } = defineProps<Props>()

const placed = computed(() =>
  ticks.map((tick) => ({
    ...tick,
    vars: {
      '--rkui-plot-track-at': `${tick.at}%`,
      ...(tick.need && { '--rkui-plot-track-need': `${tick.need.toFixed(1)}em` }),
    },
  })),
)
</script>

<template>
  <span class="rkui-plot-track-ticks" aria-hidden="true">
    <span
      v-for="(tick, i) in placed"
      :key="i"
      :class="['rkui-plot-track-tick', `rkui-plot-track-tick--${tick.align}`]"
      :style="tick.vars"
      >{{ tick.text }}</span
    >
  </span>
</template>
