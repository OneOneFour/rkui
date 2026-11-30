<!--
  A note on a `Plot`, directly inside it: a small raised card over the plot holding the slot, with
  a short leader to the point at `x` and value `y`: `x` is a number on an x axis of numbers, and a
  step's index on an axis of dates or names. The slot is plain inline content, such as text, `<strong>` and
  links, with no ids and no scripts: the Plot writes it into each of its three drawings, so it is
  on the page three times.

  The card sits above the point or below it, on the side with more room, and runs right, or left
  in the last 30% of the plot. It keeps inside the plot, scrolling if its text needs more room, and
  clear of the notes before it in the slot: where it would overlap one, it goes on the other side
  of its point (plot-notes.ts). It comes in as the layer before it in the slot finishes. A Plot
  stops the build with a clear message for a note that is empty, has its `x` or `y` outside the
  axes, is in a streamgraph, or has no room clear of the notes before it. It needs no JavaScript.
  The Plot draws it from this child's props and slot (see layer-slot.ts), so a PlotNote takes no
  other attributes: `class`, `id` and the rest are dropped.

  @example
  <Plot label="Daily high, Central Park" unit="°C" start="2025-01-01">
    <PlotLine :values="recent" label="2025" />
    <PlotNote :x="180" :y="30">A heatwave</PlotNote>
  </Plot>
-->
<script setup lang="ts">
import { itemData } from '../../shared/child-items'

interface Props {
  /** Where it points along the x axis: a number on an axis of numbers; on an axis of dates or names, a step's index, from 0 for the first. */
  x: number
  /** The value it points at, on the y axis. */
  y: number
}

const { x, y } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a note by itself (in MDX or .astro), for its Plot to read. -->
  <component is="rkui-plot-layer" :data-item="itemData({ kind: 'note', x, y })"><slot /></component>
</template>
