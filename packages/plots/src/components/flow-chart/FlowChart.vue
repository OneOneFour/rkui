<!--
  A flow chart, drawn as SVG on the server and laid out left to right from its nodes' links (see
  flow-layout.ts). Each `FlowNode` in the slot is one node, in order; the first is the start. With
  `run`, a token follows that route round the chart, again and again: each node lights up as the
  token arrives, and a `slow` node fills with water while the token waits on it. Without `run`,
  nothing moves; under reduced motion, nothing does either.

  It needs no JavaScript: in an Astro page it gets no `client:` directive. Its loop runs in CSS,
  and the plots' enhance script pauses it while it is off screen. With `run` it sits in a `Motion`,
  whose Pause button above it pauses the run; under reduced motion the button isn't shown. It is
  an image named by `label`, whose description lists each node and where it leads. `class`,
  `style` and other attributes go on the div around the `<svg>`.

  @example
  <FlowChart label="Review loop" run="start draft check fix draft check done">
    <FlowNode id="start" shape="pill" hue="teal" to="draft">Start</FlowNode>
    <FlowNode id="draft" slow to="check">Draft</FlowNode>
    <FlowNode id="check" shape="decision" hue="lilac" to="done fix" branches="yes no">Check</FlowNode>
    <FlowNode id="fix" to="draft">Fix</FlowNode>
    <FlowNode id="done" shape="pill" hue="green">Done</FlowNode>
  </FlowChart>
-->
<script setup lang="ts">
import { computed, useSlots } from 'vue'
import Motion from '@oneonefour/rkui/components/motion/Motion.vue'
import { useComponentId } from '@oneonefour/rkui/shared/component-id.ts'
import { hueVars } from '@oneonefour/rkui/shared/hues.ts'
import { describeFlow } from '../../shared/flow-description'
import { layOutFlow } from '../../shared/flow-layout'
import { planRun, WAVE_LENGTH, waterOf } from '../../shared/flow-run'
import { readSlotNodes } from './flow-slot'

interface Props {
  /** The chart's name, which screen readers read out. */
  label: string
  /** The route the token follows, as node ids separated by spaces, looping; nothing moves when left out. */
  run?: string
}

const { label, run } = defineProps<Props>()

const slots = useSlots()
const id = useComponentId('plot-flow-chart')
// Read while rendering, as Vue asks of slots, not once in setup.
const items = computed(() => readSlotNodes(slots.default?.() ?? []))
const layout = computed(() => layOutFlow(items.value))
const plan = computed(() =>
  run?.trim() ? planRun(run, items.value, layout.value.links) : undefined,
)
const description = computed(() => describeFlow(items.value, layout.value.links, plan.value))

/**
 * Each node with its colours, its turns on the run with when each starts, and its water if it is
 * slow and on the run.
 */
const nodes = computed(() =>
  layout.value.nodes.map((node) => {
    const visits = plan.value?.visits.filter((visit) => visit.id === node.item.id) ?? []
    const water = node.item.slow && visits.length ? waterOf(node) : undefined
    return {
      ...node,
      visits: visits.map((visit) => ({
        ...visit,
        vars: { '--rkui-plot-at': visit.at, '--rkui-plot-for': visit.steps },
      })),
      water,
      vars: hueVars(node.item.hue, {
        fill: '--rkui-plot-node-fill',
        text: '--rkui-plot-node-text',
      }),
      waterVars: water && {
        '--rkui-plot-flow-empty': `${water.empty}px`,
        '--rkui-plot-flow-full': `${water.full}px`,
        '--rkui-plot-flow-wave-length': `${WAVE_LENGTH}px`,
      },
    }
  }),
)
const hasWater = computed(() => nodes.value.some((node) => node.water))
/** The token's trips, each with when it leaves. */
const hops = computed(
  () => plan.value?.hops.map((hop) => ({ ...hop, vars: { '--rkui-plot-at': hop.at } })) ?? [],
)
/**
 * A new key whenever the chart or its run changes, so that Vue draws the loop afresh and all of
 * it starts together, rather than new parts starting out of step with the old.
 */
const loopKey = computed(() => JSON.stringify([layout.value, plan.value]))
const notes = computed(() => layout.value.links.flatMap((link) => link.branch ?? []))
const vars = computed(() => ({
  '--rkui-plot-diagram-width': layout.value.width,
  '--rkui-plot-steps': plan.value?.steps,
}))
</script>

<template>
  <!-- A chart with a run sits in a Motion, for its Pause button -->
  <component :is="plan ? Motion : 'div'" class="rkui-plot-diagram-frame">
    <svg
      class="rkui-plot-diagram rkui-plot-flow"
      :viewBox="`0 0 ${layout.width} ${layout.height}`"
      :width="layout.width"
      :height="layout.height"
      role="img"
      :aria-label="label"
      :aria-describedby="`${id}-desc`"
      :style="vars"
    >
      <desc :id="`${id}-desc`">{{ description }}</desc>
      <defs v-if="hasWater">
        <template v-for="(node, i) in nodes" :key="i">
          <clipPath v-if="node.water" :id="`${id}-water-${i}`">
            <path :d="node.outline" />
          </clipPath>
        </template>
      </defs>

      <!-- Keyed, so that it starts afresh as one when the chart changes -->
      <g :key="loopKey">
        <g v-for="(link, i) in layout.links" :key="i" class="rkui-plot-diagram-link">
          <path class="rkui-plot-diagram-edge" :d="link.path" />
          <path class="rkui-plot-diagram-arrowhead" :d="link.head" />
        </g>
        <text
          v-for="(note, i) in notes"
          :key="i"
          class="rkui-plot-diagram-note"
          :x="note.x"
          :y="note.y"
          :text-anchor="note.anchor"
        >
          {{ note.text }}
        </text>

        <g
          v-for="(hop, i) in hops"
          :key="i"
          class="rkui-plot-gate rkui-plot-gate-on"
          :style="hop.vars"
        >
          <g class="rkui-plot-diagram-pulse rkui-plot-flow-token">
            <path class="rkui-plot-diagram-pulse-casing" pathLength="1" :d="hop.link.path" />
            <path class="rkui-plot-diagram-pulse-dot" pathLength="1" :d="hop.link.path" />
          </g>
        </g>

        <g
          v-for="(node, i) in nodes"
          :key="i"
          :class="['rkui-plot-diagram-node', { 'rkui-plot-diagram-node--filled': node.item.hue }]"
          :style="node.vars"
        >
          <path class="rkui-plot-diagram-shadow rkui-plot-diagram-shadow--edge" :d="node.outline" />
          <path class="rkui-plot-diagram-shadow" :d="node.outline" />
          <path class="rkui-plot-diagram-shape" :d="node.outline" />
          <text class="rkui-plot-diagram-label" :x="node.x" :y="node.y">{{ node.item.label }}</text>
          <!-- One lit copy for each turn on the run, shown only during it (diagram.css, "The gate") -->
          <g
            v-for="(visit, v) in node.visits"
            :key="v"
            class="rkui-plot-gate rkui-plot-gate-on"
            :style="visit.vars"
          >
            <g class="rkui-plot-diagram-lit rkui-plot-diagram-pop">
              <path
                class="rkui-plot-diagram-shadow rkui-plot-diagram-shadow--edge"
                :d="node.outline"
              />
              <path class="rkui-plot-diagram-shadow" :d="node.outline" />
              <path class="rkui-plot-diagram-shape" :d="node.outline" />
              <template v-if="node.water">
                <g :clip-path="`url(#${id}-water-${i})`">
                  <g class="rkui-plot-flow-water" :style="node.waterVars">
                    <path class="rkui-plot-flow-wave" :d="node.water.wave" />
                  </g>
                </g>
                <path class="rkui-plot-flow-rim" :d="node.outline" />
              </template>
              <text class="rkui-plot-diagram-label" :x="node.x" :y="node.y">
                {{ node.item.label }}
              </text>
            </g>
          </g>
        </g>
      </g>
    </svg>
  </component>
</template>
