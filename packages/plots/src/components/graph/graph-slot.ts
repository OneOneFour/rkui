import type { VNode } from 'vue'
import { slotText } from '@oneonefour/rkui/shared/slot-html.ts'
import { readChildren } from '../../shared/child-slot'
import type { GraphEdgeItem, GraphNodeItem } from '../../shared/graph-layout'
import GraphEdge from './GraphEdge.vue'
import GraphNode from './GraphNode.vue'

/** A child of a Graph, a node or an edge, as its marker (child-items.ts) or its vnode gives it. */
interface GraphChild {
  node?: GraphNodeItem
  edge?: GraphEdgeItem
}

/** A GraphNode's slot, as its vnode holds it. */
interface NodeSlots {
  default?: () => VNode[]
}

/** A GraphNode or a GraphEdge read from its vnode, in a .vue file. */
function vnodeChild(vnode: VNode): GraphChild {
  const props = vnode.props ?? {}
  if (vnode.type === GraphEdge) {
    return { edge: { from: props.from, to: props.to, weight: props.weight } }
  }
  const slots = (vnode.children ?? {}) as NodeSlots
  return { node: { id: props.id, label: slotText(slots.default?.() ?? []), hue: props.hue } }
}

/**
 * Reads the nodes and the edges out of a Graph's slot, each in order, in any mix. A node's label
 * has its white space tidied, and is its id when it is empty; ids are strings and weights numbers,
 * however the page wrote them. Stops with a clear message when the slot holds anything but
 * GraphNodes and GraphEdges.
 */
export function readSlotGraph(vnodes: VNode[]): {
  nodes: GraphNodeItem[]
  edges: GraphEdgeItem[]
} {
  const children = readChildren<GraphChild>(vnodes, {
    group: 'Graph',
    children: [GraphNode, GraphEdge],
    childNames: 'GraphNodes and GraphEdges',
    tag: 'rkui-plot-graph-item',
    fromVnode: vnodeChild,
  })
  const nodes = children.flatMap(({ node }) => {
    if (!node) return []
    const id = String(node.id)
    return { ...node, id, label: node.label.replace(/\s+/g, ' ').trim() || id }
  })
  const edges = children.flatMap(({ edge }) => {
    if (!edge) return []
    const weight = edge.weight === undefined ? undefined : Number(edge.weight)
    return { from: String(edge.from), to: String(edge.to), weight }
  })
  return { nodes, edges }
}
