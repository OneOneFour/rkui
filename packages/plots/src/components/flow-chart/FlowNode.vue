<!--
  One node of a `FlowChart`, directly inside it. Its slot is its label, as plain text. The
  FlowChart draws the node and its links from this node's props (see flow-slot.ts), so a FlowNode
  takes no other attributes: `class` and the rest are dropped.

  @example
  <FlowNode id="check" shape="decision" hue="lilac" to="done fix" branches="yes no">Check</FlowNode>
-->
<script setup lang="ts">
import { useSlots } from 'vue'
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { slotText } from '@oneonefour/rkui/shared/slot-html.ts'
import { itemData } from '../../shared/child-items'
import type { FlowShape } from '../../shared/flow-layout'

interface Props {
  /** The node's name, for the `to` of the nodes that link to it and the FlowChart's `run`. */
  id: string
  /** The node's outline: a box, a pill (a start or an end) or a decision's diamond; 'box' when left out. */
  shape?: FlowShape
  /** A palette hue or a hex code to fill it with; the raised colour when left out. */
  hue?: HueOrHex
  /** The ids of the nodes it links to, separated by spaces; none when left out. */
  to?: string
  /** A label for each link in `to`, in the same order, such as "yes no"; none when left out. */
  branches?: string
  /** Holds the run's token for two steps, filling with water; one step when left out. */
  slow?: boolean
  /** The row it sits in, from 0 at the top; worked out from its links when left out. */
  row?: number
}

const { id, shape, hue, to, branches, slow, row } = defineProps<Props>()
const slots = useSlots()
</script>

<template>
  <!-- Rendered only when Astro renders a FlowNode by itself (in MDX or .astro), for its chart to read. -->
  <component
    is="rkui-plot-flow-node"
    :data-item="
      itemData({
        id,
        label: slotText(slots.default?.() ?? []),
        shape,
        hue,
        to,
        branches,
        slow,
        row,
      })
    "
  />
</template>
