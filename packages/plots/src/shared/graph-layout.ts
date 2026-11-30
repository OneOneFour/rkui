/**
 * A graph's layout: where each node sits, worked out by d3-force on the server, and its outline,
 * with its edges from graph-edges.ts, for Graph.vue to draw. Sizes are in SVG units, a pixel at
 * 16px to the rem.
 *
 * - **Forces.** Each edge pulls its ends about EDGE_LENGTH apart, every node pushes the others
 *   away and keeps clear of them, and a faint pull to the middle keeps unjoined parts together.
 * - **Least tangled.** The nodes start in columns, breadth first from the first node, which lays
 *   a chain out across; then round a circle in the order the Graph lists them, then in shuffled
 *   orders, STARTS in all. The layout with the least tangle is kept, the earliest of equals: its
 *   crossings, and twice the edges passing through a node. A force layout can't untangle edges
 *   that start crossed.
 * - **The same every build.** Each simulation runs TICKS ticks on d3-force's own schedule, with
 *   its seeded random source, and the shuffles come from a seeded one too, so the same graph is
 *   drawn the same way every time.
 * - **Fit.** The result is turned so that its longest spread runs across, with the first node on
 *   the left, then moved into the drawing with PAD all round, weights included.
 */
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force'
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { textWidth } from './diagram-text'
import { countCrossings, countThroughNodes } from './graph-crossings'
import { routeEdges, weightBox, type PlacedEdge } from './graph-edges'
import { round } from './round'

/** One node, as a GraphNode gives it. */
export interface GraphNodeItem {
  id: string
  label: string
  hue?: HueOrHex
}

/** One edge, as a GraphEdge gives it. */
export interface GraphEdgeItem {
  from: string
  to: string
  weight?: number
}

/**
 * A node in place: its centre, its half-width (a circle's radius, or more for a pill), and its
 * outline.
 */
export interface PlacedGraphNode {
  item: GraphNodeItem
  x: number
  y: number
  halfWidth: number
  outline: string
}

/** A graph laid out: its nodes and edges in place, and the drawing's width and height. */
export interface GraphLayout {
  nodes: PlacedGraphNode[]
  edges: PlacedEdge[]
  width: number
  height: number
}

/** A node's radius: a circle's, or the ends of a pill that a longer label needs. */
export const NODE_RADIUS = 18
const LABEL_PADDING = 10
const EDGE_LENGTH = 96
const PUSH = -420
const NODE_GAP = 16
const PULL_TO_MIDDLE = 0.04
const TICKS = 300
const STARTS = 12
const PAD = 12

/** A place in the drawing. */
interface Place {
  x: number
  y: number
}

/** A node in the simulation: its place, which d3-force moves, and how far it keeps others away. */
interface Body extends SimulationNodeDatum {
  id: string
  x: number
  y: number
  halfWidth: number
}

/** Lays out the nodes and edges, once checkGraph (graph-check.ts) has checked them. */
export function layOutGraph(
  items: GraphNodeItem[],
  edgeItems: GraphEdgeItem[],
  directed: boolean,
): GraphLayout {
  const bodies = tidiest(items, edgeItems)
  turnAcross(bodies)
  const placed = (dx: number, dy: number) =>
    items.map((item, i) => place(item, bodies[i].x + dx, bodies[i].y + dy, bodies[i].halfWidth))
  // Route the edges once where the nodes settled, to find how far the weights reach, then again
  // with everything moved into the drawing.
  const first = placed(0, 0)
  const boxes = [
    ...first.map((node) => ({
      left: node.x - node.halfWidth,
      right: node.x + node.halfWidth,
      top: node.y - NODE_RADIUS,
      bottom: node.y + NODE_RADIUS,
    })),
    ...routeEdges(first, edgeItems, directed).flatMap((edge) => weightBox(edge) ?? []),
  ]
  const left = Math.min(...boxes.map((box) => box.left))
  const top = Math.min(...boxes.map((box) => box.top))
  const right = Math.max(...boxes.map((box) => box.right))
  const bottom = Math.max(...boxes.map((box) => box.bottom))
  const nodes = placed(PAD - left, PAD - top)
  return {
    nodes,
    edges: routeEdges(nodes, edgeItems, directed),
    width: Math.ceil(right - left + 2 * PAD),
    height: Math.ceil(bottom - top + 2 * PAD),
  }
}

/**
 * Settles the nodes from several starts and keeps the tidiest layout, the earliest of equals,
 * stopping early at one with no tangle: first in columns, breadth first, then round a circle in
 * their own order, then in shuffled orders. A layout's tangle is its crossings, and twice the
 * times an edge passes through a node, which reads worse.
 */
function tidiest(items: GraphNodeItem[], edgeItems: GraphEdgeItem[]): Body[] {
  const index = new Map(items.map((item, i) => [item.id, i]))
  const ends = edgeItems.map((edge): [number, number] => [
    index.get(edge.from)!,
    index.get(edge.to)!,
  ])
  const tangle = (bodies: Body[]) =>
    countCrossings(bodies, ends) + 2 * countThroughNodes(bodies, ends)
  const random = seeded()
  let order = items.map((_, i) => i)
  let best = settle(items, edgeItems, inColumns(items.length, ends))
  let least = tangle(best)
  for (let start = 1; start < STARTS && least > 0; start++) {
    // The first circle keeps the nodes' own order.
    if (start > 1) order = shuffle(order, random)
    const bodies = settle(items, edgeItems, onCircle(order))
    const score = tangle(bodies)
    if (score < least) [best, least] = [bodies, score]
  }
  return best
}

/**
 * Places to start from in columns EDGE_LENGTH apart, breadth first from the first node: each
 * node a column on from the node it is first reached from, the nodes of a column spread down it.
 * A part that isn't joined to the rest starts in the columns after the part before it. A chain
 * starts in a line, and keeps running across.
 */
function inColumns(count: number, ends: [number, number][]): Place[] {
  const column = Array.from({ length: count }, () => -1)
  let columns = 0
  for (let first = 0; first < count; first++) {
    if (column[first] !== -1) continue
    column[first] = columns
    const queue = [first]
    for (let i = 0; i < queue.length; i++) {
      const node = queue[i]
      for (const [a, b] of ends) {
        const other = a === node ? b : b === node ? a : -1
        if (other === -1 || column[other] !== -1) continue
        column[other] = column[node] + 1
        queue.push(other)
      }
      columns = Math.max(columns, column[node] + 1)
    }
  }
  const sizes = Array.from({ length: columns }, () => 0)
  const rows = column.map((each) => sizes[each]++)
  return column.map((each, i) => ({
    x: (each - (columns - 1) / 2) * EDGE_LENGTH,
    y: (rows[i] - (sizes[each] - 1) / 2) * EDGE_LENGTH,
  }))
}

/** Places to start from round a circle, node i at place `order[i]` round it. */
function onCircle(order: number[]): Place[] {
  const count = order.length
  const ring = Math.max(EDGE_LENGTH, (count * EDGE_LENGTH) / (2 * Math.PI))
  return order.map((place) => {
    const angle = (2 * Math.PI * place) / count
    return { x: ring * Math.cos(angle), y: ring * Math.sin(angle) }
  })
}

/**
 * Numbers from 0 to 1 that look random but come out the same every time, from a linear
 * congruential generator.
 */
function seeded(): () => number {
  let state = 1
  return () => {
    state = (1664525 * state + 1013904223) % 4294967296
    return state / 4294967296
  }
}

/** A copy of `order`, shuffled (Fisher and Yates' way). */
function shuffle(order: number[], random: () => number): number[] {
  const copy = [...order]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const swapped = copy[i]
    copy[i] = copy[j]
    copy[j] = swapped
  }
  return copy
}

/** Runs the force simulation from the places in `starts`, and returns where the nodes settle. */
function settle(items: GraphNodeItem[], edgeItems: GraphEdgeItem[], starts: Place[]): Body[] {
  const bodies: Body[] = items.map((item, i) => ({
    id: item.id,
    x: starts[i].x,
    y: starts[i].y,
    halfWidth: Math.max(NODE_RADIUS, textWidth(item.label) / 2 + LABEL_PADDING),
  }))
  const springs = edgeItems.map((edge) => ({ source: edge.from, target: edge.to }))
  forceSimulation(bodies)
    .stop()
    .force(
      'edges',
      forceLink<Body, SimulationLinkDatum<Body>>(springs)
        .id((body) => body.id)
        .distance(EDGE_LENGTH),
    )
    .force('apart', forceManyBody().strength(PUSH))
    .force(
      'clear',
      forceCollide<Body>((body) => body.halfWidth + NODE_GAP),
    )
    .force('x', forceX(0).strength(PULL_TO_MIDDLE))
    .force('y', forceY(0).strength(PULL_TO_MIDDLE))
    .tick(TICKS)
  return bodies
}

/**
 * Turns the nodes round their middle so that their longest spread runs across (along the main
 * axis of their spread), then flips them, if need be, so that the first node is on the left.
 */
function turnAcross(bodies: Body[]): void {
  const count = bodies.length
  const midX = bodies.reduce((sum, body) => sum + body.x, 0) / count
  const midY = bodies.reduce((sum, body) => sum + body.y, 0) / count
  let xx = 0
  let yy = 0
  let xy = 0
  for (const body of bodies) {
    xx += (body.x - midX) ** 2
    yy += (body.y - midY) ** 2
    xy += (body.x - midX) * (body.y - midY)
  }
  const angle = -Math.atan2(2 * xy, xx - yy) / 2
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  for (const body of bodies) {
    const [dx, dy] = [body.x - midX, body.y - midY]
    body.x = dx * cos - dy * sin
    body.y = dx * sin + dy * cos
  }
  if (bodies[0].x > 0) for (const body of bodies) body.x = -body.x
}

/** A node at its place, rounded, with its outline: a pill, which is a circle when it is narrow. */
function place(item: GraphNodeItem, x: number, y: number, halfWidth: number): PlacedGraphNode {
  const [cx, cy, hw, r] = [round(x), round(y), round(halfWidth), NODE_RADIUS]
  const [left, right] = [round(cx - hw + r), round(cx + hw - r)]
  const [top, bottom] = [round(cy - r), round(cy + r)]
  const outline = `M${left} ${top}H${right}A${r} ${r} 0 0 1 ${right} ${bottom}H${left}A${r} ${r} 0 0 1 ${left} ${top}Z`
  return { item, x: cx, y: cy, halfWidth: hw, outline }
}
