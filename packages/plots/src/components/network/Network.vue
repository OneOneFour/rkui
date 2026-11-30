<!--
  A network diagram, drawn as SVG on the server: each `NetworkLayer` in the slot is a column of
  nodes, in order from the input, and every node links to every node in the next layer. A forward
  pass plays again and again: pulses travel the links a layer at a time, and each node squashes as
  its pulses land. Hovering or focusing a node lights its links and dims the rest. Under reduced
  motion, nothing moves.

  It needs no JavaScript: in an Astro page it gets no `client:` directive. Its loop runs in CSS;
  the plots' enhance script lights the links and pauses the loop while it is off screen. It sits
  in a `Motion`, whose Pause button above it pauses the pass; under reduced motion the button isn't
  shown. It is a group named by `label`, whose description lists the layers, and each node is a
  stop for the Tab key, named by its layer and place. `class`, `style` and other attributes go on
  the div around the `<svg>`.

  @example
  <Network label="A small network">
    <NetworkLayer name="Input" size={3} hue="teal" />
    <NetworkLayer name="Hidden" size={4} hue="yellow" />
    <NetworkLayer name="Output" size={2} hue="coral" />
  </Network>
-->
<script setup lang="ts">
import { computed, useSlots } from 'vue'
import Motion from '@oneonefour/rkui/components/motion/Motion.vue'
import { useComponentId } from '@oneonefour/rkui/shared/component-id.ts'
import { hueVars } from '@oneonefour/rkui/shared/hues.ts'
import { layOutNetwork, NODE_RADIUS } from '../../shared/network-layout'
import { readSlotLayers } from './network-slot'

interface Props {
  /** The network's name, which screen readers read out. */
  label: string
}

const { label } = defineProps<Props>()

/** How far before its layer's turn a node's squash starts: as its pulses land, at 80% of the one before. */
const LANDING = 0.2

const slots = useSlots()
const id = useComponentId('plot-network')
// Read while rendering, as Vue asks of slots, not once in setup.
const items = computed(() => readSlotLayers(slots.default?.() ?? []))
const layout = computed(() => layOutNetwork(items.value))

/** Each layer with its colours, and when in the loop its nodes squash. */
const layers = computed(() =>
  layout.value.layers.map((layer, l) => ({
    ...layer,
    vars: {
      ...hueVars(layer.item.hue, { fill: '--rkui-plot-node-fill' }),
      '--rkui-plot-at': l - LANDING,
    },
  })),
)
/** Each link, with when its pulse leaves. */
const links = computed(() =>
  layout.value.links.map((link) => ({ ...link, vars: { '--rkui-plot-at': link.layer } })),
)
/**
 * A new key whenever the layers change, so that Vue draws the loop afresh and all of it starts
 * together, rather than new parts starting out of step with the old.
 */
const loopKey = computed(() => JSON.stringify(layout.value))
/** Each node is drawn twice: at rest, and a copy that squashes as its pulses land. */
const COPIES = ['rest', 'landing'] as const

/** A copy's classes: the one at rest hides while its node lands, and the landing one shows only then. */
function copyClass(copy: 'rest' | 'landing', layer: number) {
  if (copy === 'rest') return 'rkui-plot-gate-off'
  return [
    'rkui-plot-gate-on',
    'rkui-plot-network-land',
    { 'rkui-plot-network-land--input': layer === 0 },
  ]
}

const description = computed(() => {
  const sizes = items.value.map(
    (item) => `${item.name}, ${item.size} ${Number(item.size) === 1 ? 'node' : 'nodes'}`,
  )
  return `${sizes.join('; ')}. Every node links to every node in the next layer.`
})
const vars = computed(() => ({
  '--rkui-plot-diagram-width': layout.value.width,
  '--rkui-plot-steps': items.value.length,
}))
</script>

<template>
  <Motion class="rkui-plot-diagram-frame">
    <svg
      class="rkui-plot-diagram rkui-plot-network"
      :viewBox="`0 0 ${layout.width} ${layout.height}`"
      :width="layout.width"
      :height="layout.height"
      role="group"
      :aria-label="label"
      :aria-describedby="`${id}-desc`"
      :style="vars"
    >
      <desc :id="`${id}-desc`">{{ description }}</desc>

      <!-- Keyed, so that it starts afresh as one when the network changes -->
      <g :key="loopKey">
        <g
          v-for="(link, i) in links"
          :key="i"
          class="rkui-plot-diagram-link"
          :data-rkui-plot-from="link.from"
          :data-rkui-plot-to="link.to"
        >
          <path class="rkui-plot-diagram-edge" :d="link.path" />
          <g class="rkui-plot-gate rkui-plot-gate-on" :style="link.vars">
            <g class="rkui-plot-diagram-pulse rkui-plot-network-pulse">
              <path class="rkui-plot-diagram-pulse-casing" pathLength="1" :d="link.path" />
              <path class="rkui-plot-diagram-pulse-dot" pathLength="1" :d="link.path" />
            </g>
          </g>
        </g>

        <template v-for="(layer, l) in layers" :key="l">
          <!-- The node at rest, and a copy that squashes, shown only as its pulses land (diagram.css, "The gate") -->
          <g
            v-for="node in layer.nodes"
            :key="node.id"
            :class="[
              'rkui-plot-diagram-node',
              'rkui-plot-gate',
              { 'rkui-plot-diagram-node--filled': layer.item.hue },
            ]"
            :style="layer.vars"
            :data-rkui-plot-node="node.id"
            tabindex="0"
            role="img"
            :aria-label="node.label"
          >
            <circle class="rkui-plot-diagram-focus" :cx="node.x" :cy="node.y" :r="NODE_RADIUS" />
            <g v-for="copy in COPIES" :key="copy" :class="copyClass(copy, l)">
              <circle
                class="rkui-plot-diagram-shadow rkui-plot-diagram-shadow--edge"
                :cx="node.x"
                :cy="node.y"
                :r="NODE_RADIUS"
              />
              <circle class="rkui-plot-diagram-shadow" :cx="node.x" :cy="node.y" :r="NODE_RADIUS" />
              <circle class="rkui-plot-diagram-shape" :cx="node.x" :cy="node.y" :r="NODE_RADIUS" />
              <circle class="rkui-plot-network-glint" :cx="node.x" :cy="node.y" r="3" />
            </g>
          </g>
        </template>

        <text
          v-for="(layer, l) in layers"
          :key="l"
          class="rkui-plot-diagram-note"
          :x="layer.x"
          :y="layout.namesY"
          text-anchor="middle"
          aria-hidden="true"
        >
          {{ layer.item.name }}
        </text>
      </g>
    </svg>
  </Motion>
</template>
