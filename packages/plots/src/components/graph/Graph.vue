<!--
  A graph of nodes joined by edges, drawn as SVG on the server and laid out by itself with
  d3-force (see graph-layout.ts), the same way every build. Each `GraphNode` in the slot is a node
  and each `GraphEdge` an edge, in any order. With `directed` each edge has an arrowhead, and an
  edge's `weight` sits at its middle. It suits up to a few dozen nodes.

  With `run`, an algorithm's visits play in turn, again and again: the node being visited lights
  up, a pulse travels out along each of its edges to the nodes not visited yet, and from then on
  it shows as visited. With `path`, a route along the edges is drawn strongly: at the end of each
  run, or all the time without one. Hovering or focusing a node lights its edges and dims the
  rest. Under reduced motion nothing moves, and the path shows.

  It needs no JavaScript: in an Astro page it gets no `client:` directive. Its loop runs in CSS;
  the plots' enhance script lights the edges and pauses the loop while it is off screen. With
  `run` it sits in a `Motion`, whose Pause button above it pauses the run; under reduced motion the
  button isn't shown. It is a group named by `label`, whose description lists the nodes, the edges
  with their weights, the run and the path, and each node is a stop for the Tab key, named by its
  label and its edges. `class`, `style` and other attributes go on the div around the `<svg>`.

  @example
  <Graph label="Shortest path from A" directed run="A C B D" path="A C B D">
    <GraphNode id="A" hue="teal">A</GraphNode>
    <GraphNode id="B">B</GraphNode>
    <GraphNode id="C">C</GraphNode>
    <GraphNode id="D" hue="green">D</GraphNode>
    <GraphEdge from="A" to="B" weight={4} />
    <GraphEdge from="A" to="C" weight={1} />
    <GraphEdge from="C" to="B" weight={2} />
    <GraphEdge from="B" to="D" weight={5} />
    <GraphEdge from="C" to="D" weight={8} />
  </Graph>
-->
<script setup lang="ts">
import { computed, useSlots } from 'vue'
import Motion from '@oneonefour/rkui/components/motion/Motion.vue'
import { useComponentId } from '@oneonefour/rkui/shared/component-id.ts'
import { hueVars } from '@oneonefour/rkui/shared/hues.ts'
import { checkGraph } from '../../shared/graph-check'
import { describeGraph, nodeName } from '../../shared/graph-description'
import { layOutGraph } from '../../shared/graph-layout'
import { planRun, readPath } from '../../shared/graph-run'
import { readSlotGraph } from './graph-slot'

interface Props {
  /** The graph's name, which screen readers read out. */
  label: string
  /**
   * Gives each edge an arrowhead, from its `from` to its `to`; edges go both ways when left out.
   */
  directed?: boolean
  /**
   * The nodes an algorithm visits, in turn, as ids separated by spaces, looping; nothing moves
   * when left out.
   */
  run?: string
  /** A route along the edges to draw strongly, as ids separated by spaces; none when left out. */
  path?: string
}

const { label, directed = false, run, path } = defineProps<Props>()

const slots = useSlots()
const id = useComponentId('plot-graph')
// Read while rendering, as Vue asks of slots, not once in setup.
const graph = computed(() => {
  const read = readSlotGraph(slots.default?.() ?? [])
  checkGraph(read.nodes, read.edges, directed)
  return read
})
const layout = computed(() => layOutGraph(graph.value.nodes, graph.value.edges, directed))
const plan = computed(() =>
  run?.trim() ? planRun(run, graph.value.nodes, graph.value.edges, directed) : undefined,
)
const route = computed(() =>
  path?.trim() ? readPath(path, graph.value.nodes, graph.value.edges, directed) : undefined,
)
const description = computed(() =>
  describeGraph(graph.value.nodes, graph.value.edges, directed, plan.value, route.value),
)

/** One of a node's copies: its gate's classes and custom properties, and its look's classes. */
interface NodeCopy {
  gate?: string
  vars?: Record<string, number>
  look?: string
}

/** A gate's custom properties: it opens `at` steps into the loop, for `steps` steps. */
const gate = (at: number, steps: number) => ({ '--rkui-plot-at': at, '--rkui-plot-for': steps })
/**
 * The path, with a run, shows only in the rest at the end of it: a gate shut for the run's visits
 * (diagram.css, "The gate"), which under reduced motion leaves it showing.
 */
const pathGate = computed<NodeCopy>(() =>
  plan.value ? { gate: 'rkui-plot-gate rkui-plot-gate-off', vars: gate(0, plan.value.length) } : {},
)

/**
 * Each node with its colours and its name, and its copies, drawn over each other in turn: at
 * rest; visited, from its first visit to the end of the run; current, in each of its visits; and
 * on the path.
 */
const nodes = computed(() =>
  layout.value.nodes.map((node) => {
    const visits = plan.value?.visits.filter((visit) => visit.id === node.item.id) ?? []
    const copies: NodeCopy[] = [{}]
    if (plan.value && visits.length) {
      const first = visits[0].at
      copies.push({
        gate: 'rkui-plot-gate rkui-plot-gate-on',
        vars: gate(first, plan.value.length - first),
        look: 'rkui-plot-graph-visited',
      })
    }
    for (const visit of visits) {
      copies.push({
        gate: 'rkui-plot-gate rkui-plot-gate-on',
        vars: gate(visit.at, 1),
        look: 'rkui-plot-diagram-lit rkui-plot-diagram-pop',
      })
    }
    if (route.value?.ids.includes(node.item.id)) {
      copies.push({ ...pathGate.value, look: 'rkui-plot-diagram-lit' })
    }
    return {
      ...node,
      name: nodeName(node.item, graph.value.nodes, graph.value.edges, directed),
      copies,
      vars: hueVars(node.item.hue, {
        fill: '--rkui-plot-node-fill',
        text: '--rkui-plot-node-text',
      }),
    }
  }),
)
/** Each edge, with a lit copy for each step of the run it lights in, and the way its pulse goes. */
const edges = computed(() =>
  layout.value.edges.map((edge, i) => ({
    ...edge,
    lit:
      plan.value?.edgeSteps[i].map((step) => ({
        vars: gate(step.at, 1),
        pulse: step.backwards ? edge.back : edge.path,
      })) ?? [],
  })),
)
const pathEdges = computed(() => route.value?.edges.map((i) => layout.value.edges[i]) ?? [])
/** The edges with a weight, each with its weight's text and middle. */
const weighted = computed(() =>
  layout.value.edges.flatMap(({ item, weight }) => (weight ? [{ item, weight }] : [])),
)
/**
 * A new key whenever the graph or its run changes, so that Vue draws the loop afresh and all of
 * it starts together, rather than new parts starting out of step with the old.
 */
const loopKey = computed(() => JSON.stringify([layout.value, plan.value, route.value]))
const vars = computed(() => ({
  '--rkui-plot-diagram-width': layout.value.width,
  '--rkui-plot-steps': plan.value?.steps,
}))
</script>

<template>
  <!-- A graph with a run sits in a Motion, for its Pause button -->
  <component :is="plan ? Motion : 'div'" class="rkui-plot-diagram-frame">
    <svg
      class="rkui-plot-diagram rkui-plot-graph"
      :viewBox="`0 0 ${layout.width} ${layout.height}`"
      :width="layout.width"
      :height="layout.height"
      role="group"
      :aria-label="label"
      :aria-describedby="`${id}-desc`"
      :style="vars"
    >
      <desc :id="`${id}-desc`">{{ description }}</desc>

      <!-- Keyed, so that it starts afresh as one when the graph changes -->
      <g :key="loopKey">
        <g
          v-for="(edge, i) in edges"
          :key="i"
          class="rkui-plot-diagram-link"
          :data-rkui-plot-from="edge.item.from"
          :data-rkui-plot-to="edge.item.to"
        >
          <path class="rkui-plot-diagram-edge" :d="edge.path" />
          <!-- A lit copy for each step it lights in, shown only then (diagram.css, "The gate") -->
          <g
            v-for="(lit, l) in edge.lit"
            :key="l"
            class="rkui-plot-gate rkui-plot-gate-on"
            :style="lit.vars"
          >
            <path class="rkui-plot-graph-lit-edge" :d="edge.path" />
            <g class="rkui-plot-diagram-pulse rkui-plot-graph-pulse">
              <path class="rkui-plot-diagram-pulse-casing" pathLength="1" :d="lit.pulse" />
              <path class="rkui-plot-diagram-pulse-dot" pathLength="1" :d="lit.pulse" />
            </g>
          </g>
        </g>

        <g v-if="route" :class="pathGate.gate" :style="pathGate.vars">
          <g
            v-for="(edge, i) in pathEdges"
            :key="i"
            class="rkui-plot-diagram-link"
            :data-rkui-plot-from="edge.item.from"
            :data-rkui-plot-to="edge.item.to"
          >
            <path class="rkui-plot-graph-path-casing" :d="edge.path" />
            <path class="rkui-plot-graph-path-line" :d="edge.path" />
          </g>
        </g>

        <g
          v-for="(edge, i) in weighted"
          :key="i"
          class="rkui-plot-diagram-link"
          :data-rkui-plot-from="edge.item.from"
          :data-rkui-plot-to="edge.item.to"
        >
          <text
            class="rkui-plot-graph-weight"
            :x="edge.weight.x"
            :y="edge.weight.y"
            aria-hidden="true"
          >
            {{ edge.weight.text }}
          </text>
        </g>

        <g
          v-for="(node, i) in nodes"
          :key="i"
          :class="['rkui-plot-diagram-node', { 'rkui-plot-diagram-node--filled': node.item.hue }]"
          :style="node.vars"
          :data-rkui-plot-node="node.item.id"
          tabindex="0"
          role="img"
          :aria-label="node.name"
        >
          <path class="rkui-plot-diagram-focus" :d="node.outline" />
          <g v-for="(copy, c) in node.copies" :key="c" :class="copy.gate" :style="copy.vars">
            <g :class="copy.look">
              <path
                class="rkui-plot-diagram-shadow rkui-plot-diagram-shadow--edge"
                :d="node.outline"
              />
              <path class="rkui-plot-diagram-shadow" :d="node.outline" />
              <path class="rkui-plot-diagram-shape" :d="node.outline" />
              <text class="rkui-plot-diagram-label" :x="node.x" :y="node.y">
                {{ node.item.label }}
              </text>
            </g>
          </g>
        </g>

        <!-- The arrowheads, over the nodes, so that none hides under its node's shadow -->
        <template v-if="directed">
          <g
            v-for="(edge, i) in edges"
            :key="i"
            class="rkui-plot-diagram-link"
            :data-rkui-plot-from="edge.item.from"
            :data-rkui-plot-to="edge.item.to"
          >
            <path class="rkui-plot-diagram-arrowhead" :d="edge.head" />
            <g
              v-for="(lit, l) in edge.lit"
              :key="l"
              class="rkui-plot-gate rkui-plot-gate-on"
              :style="lit.vars"
            >
              <path class="rkui-plot-graph-lit-head" :d="edge.head" />
            </g>
          </g>
          <g v-if="route" :class="pathGate.gate" :style="pathGate.vars">
            <g
              v-for="(edge, i) in pathEdges"
              :key="i"
              class="rkui-plot-diagram-link"
              :data-rkui-plot-from="edge.item.from"
              :data-rkui-plot-to="edge.item.to"
            >
              <path class="rkui-plot-graph-path-head" :d="edge.head" />
            </g>
          </g>
        </template>
      </g>
    </svg>
  </component>
</template>
