/**
 * A graph's edges in place, for graph-layout.ts to hand to Graph.vue: each edge's line, from one
 * node's outline to the other's, its arrowhead when the graph is directed, and where its weight
 * sits, at its middle. In a directed graph, two edges between the same nodes, one each way, bow
 * apart, each to its own right, so that both show.
 *
 * Each edge runs along a curve from one node's centre to the other's: a quadratic, straight for
 * most, whose control point sits halfway between them, or out to the right for a bowed edge. The
 * edge shows the piece of it between the nodes' outlines, so that a bowed edge leaves and arrives
 * along its curve, and its arrowhead points the way the curve runs as it arrives.
 */
import { ARROW_LENGTH, arrowhead } from './diagram-arrow'
import { FONT_SIZE, textWidth } from './diagram-text'
import { NODE_RADIUS, type GraphEdgeItem, type PlacedGraphNode } from './graph-layout'
import { round } from './round'

/**
 * An edge in place: its line, the same line from its other end (for a run's pulse to travel), its
 * arrowhead when directed, and its weight's text and middle.
 */
export interface PlacedEdge {
  item: GraphEdgeItem
  path: string
  back: string
  head?: string
  weight?: { text: string; x: number; y: number }
}

type Point = [number, number]
/** A quadratic curve: its start, its control point and its end. */
type Curve = [Point, Point, Point]

/** How far a bowed edge's middle sits from the straight line between its nodes. */
const BOW = 14
/** How far a weight's halo reaches beyond its text (graph.css). */
const HALO = 3
/** How many halvings find where an edge meets an outline: far finer than the 0.1 it is drawn to. */
const HALVINGS = 30

/** Routes every edge between the placed nodes. */
export function routeEdges(
  nodes: PlacedGraphNode[],
  edges: GraphEdgeItem[],
  directed: boolean,
): PlacedEdge[] {
  const nodeOf = (id: string) => nodes.find((node) => node.item.id === id)!
  const bows = (edge: GraphEdgeItem) =>
    directed && edges.some((other) => other.from === edge.to && other.to === edge.from)
  return edges.map((edge) => route(edge, nodeOf(edge.from), nodeOf(edge.to), directed, bows(edge)))
}

/** One edge's line, arrowhead and weight. */
function route(
  edge: GraphEdgeItem,
  a: PlacedGraphNode,
  b: PlacedGraphNode,
  directed: boolean,
  bowed: boolean,
): PlacedEdge {
  const [dx, dy] = unit(b.x - a.x, b.y - a.y)
  // A bowed edge's control point is on its right, twice as far out as its curve's middle.
  const out = bowed ? 2 * BOW : 0
  const curve: Curve = [
    [a.x, a.y],
    [(a.x + b.x) / 2 - dy * out, (a.y + b.y) / 2 + dx * out],
    [b.x, b.y],
  ]
  const leaves = meets(curve, a, 0, 1)
  const arrives = meets(curve, b, 1, 0)
  const start = casteljau(curve, leaves, leaves)
  const control = casteljau(curve, leaves, arrives)
  const tip = casteljau(curve, arrives, arrives)
  // The piece's control point lies on its tangent at the tip, so the arrowhead points from it.
  const [ex, ey] = unit(tip[0] - control[0], tip[1] - control[1])
  const end: Point = directed ? [tip[0] - ex * ARROW_LENGTH, tip[1] - ey * ARROW_LENGTH] : tip
  const middle = casteljau(curve, (leaves + arrives) / 2, (leaves + arrives) / 2)
  const line = (from: Point, to: Point) =>
    bowed ? `M${point(from)}Q${point(control)} ${point(to)}` : `M${point(from)}L${point(to)}`
  return {
    item: edge,
    path: line(start, end),
    back: line(end, start),
    head: directed ? arrowhead(tip, ex, ey) : undefined,
    weight:
      edge.weight === undefined
        ? undefined
        : { text: String(edge.weight), x: round(middle[0]), y: round(middle[1]) },
  }
}

/** The box a weight's text and halo take, for the layout to fit; none for an edge without one. */
export function weightBox(edge: PlacedEdge) {
  if (!edge.weight) return undefined
  const half = textWidth(edge.weight.text) / 2 + HALO
  const { x, y } = edge.weight
  return {
    left: x - half,
    right: x + half,
    top: y - FONT_SIZE / 2 - HALO,
    bottom: y + FONT_SIZE / 2 + HALO,
  }
}

/**
 * A direction of length 1, or none for two nodes in the same place. It uses Math.sqrt, which
 * every browser works out to the same last digit, as it doesn't Math.hypot.
 */
function unit(x: number, y: number): Point {
  const length = Math.sqrt(x * x + y * y)
  return length ? [x / length, y / length] : [0, 0]
}

/**
 * The curve's point de Casteljau's way, a step at `u` and then one at `v`: its point at `t` when
 * both are `t`, and when they differ, the control point of the piece of it between them.
 */
function casteljau([p0, p1, p2]: Curve, u: number, v: number): Point {
  const between = (p: Point, q: Point, t: number): Point => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
  ]
  return between(between(p0, p1, u), between(p1, p2, u), v)
}

/**
 * Where along the curve it crosses a node's outline, between `inside`, a place on it within the
 * node, and `outside`, one beyond it: found by halving the stretch between them.
 */
function meets(curve: Curve, node: PlacedGraphNode, inside: number, outside: number): number {
  for (let i = 0; i < HALVINGS; i++) {
    const t = (inside + outside) / 2
    if (within(node, casteljau(curve, t, t))) inside = t
    else outside = t
  }
  return (inside + outside) / 2
}

/**
 * Whether a point is within a node's outline: a pill, whose ends are half circles of NODE_RADIUS
 * on either side of a flat stretch (none for a circle), so within NODE_RADIUS of that stretch.
 */
function within(node: PlacedGraphNode, [x, y]: Point): boolean {
  const flat = node.halfWidth - NODE_RADIUS
  const across = Math.max(0, Math.abs(x - node.x) - flat)
  const down = y - node.y
  return across * across + down * down < NODE_RADIUS * NODE_RADIUS
}

/** A point as a path writes it, rounded. */
function point([x, y]: Point): string {
  return `${round(x)} ${round(y)}`
}
