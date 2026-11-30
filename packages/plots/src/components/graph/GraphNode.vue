<!--
  One node of a `Graph`, directly inside it. Its slot is its label, as plain text; its `id` when
  left empty. The Graph draws the node from this node's props (see graph-slot.ts), so a GraphNode
  takes no other attributes: `class` and the rest are dropped.

  @example
  <GraphNode id="A" hue="teal">A</GraphNode>
-->
<script setup lang="ts">
import { useSlots } from 'vue'
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { slotText } from '@oneonefour/rkui/shared/slot-html.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** The node's name, for the `from` and `to` of its edges and the Graph's `run` and `path`. */
  id: string
  /** A palette hue or a hex code to fill it with; the raised colour when left out. */
  hue?: HueOrHex
}

const { id, hue } = defineProps<Props>()
const slots = useSlots()
</script>

<template>
  <!-- Rendered only when Astro renders a GraphNode by itself (in MDX or .astro), for its graph to read. -->
  <component
    is="rkui-plot-graph-item"
    :data-item="itemData({ node: { id, label: slotText(slots.default?.() ?? []), hue } })"
  />
</template>
