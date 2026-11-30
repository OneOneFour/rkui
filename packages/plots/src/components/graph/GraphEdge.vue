<!--
  One edge of a `Graph`, directly inside it: a line joining two of its nodes, with an arrowhead
  when the Graph is `directed`, and its weight at its middle. The Graph draws the edge from this
  edge's props (see graph-slot.ts), so a GraphEdge takes no other attributes: `class`, `id` and
  the rest are dropped.

  @example
  <GraphEdge from="A" to="B" weight={4} />
-->
<script setup lang="ts">
import { itemData } from '../../shared/child-items'

interface Props {
  /** The id of the node it leaves from. */
  from: string
  /** The id of the node it goes to. */
  to: string
  /** A number shown at its middle, such as a distance or a cost; none when left out. */
  weight?: number
}

const { from, to, weight } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a GraphEdge by itself (in MDX or .astro), for its graph to read. -->
  <component is="rkui-plot-graph-item" :data-item="itemData({ edge: { from, to, weight } })" />
</template>
