<!--
  One layer of a `Network`, directly inside it: a column of nodes, each linked to every node in
  the next layer. The Network draws the layer from this layer's props (see network-slot.ts), so a
  NetworkLayer takes no other attributes: `class`, `id` and the rest are dropped.

  @example
  <NetworkLayer name="Hidden" size={4} hue="yellow" />
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** The layer's name, shown under it and read out with each of its nodes. */
  name: string
  /** How many nodes it has. */
  size: number
  /** A palette hue or a hex code to fill its nodes with; the raised colour when left out. */
  hue?: HueOrHex
}

const { name, size, hue } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a NetworkLayer by itself (in MDX or .astro), for its network to read. -->
  <component is="rkui-plot-network-layer" :data-item="itemData({ name, size, hue })" />
</template>
