/**
 * A graph's run and path, for Graph.vue to time its animations by (diagram.css, "The gate").
 *
 * - **The run** is the nodes an algorithm visits, in turn, a step each. In its step a node is
 *   current, and its edges to the nodes not visited yet light up, with a pulse travelling out
 *   along each (its edges out, in a directed graph); from then on it shows as visited. After the
 *   last visit, the run rests for REST_STEPS, showing the path, then starts again.
 * - **The path** is a route along the edges, such as the shortest one the run finds.
 */
import { words } from './flow-layout'
import type { GraphEdgeItem, GraphNodeItem } from './graph-layout'

/** How many steps the run rests for at the end, with only the path showing. */
const REST_STEPS = 2

/** A node's turn on the run: the step it is current in. */
export interface GraphVisit {
  id: string
  at: number
}

/** A step an edge lights in, and whether its pulse travels it backwards, from its `to`. */
export interface EdgeStep {
  at: number
  backwards: boolean
}

export interface GraphRun {
  visits: GraphVisit[]
  /** For each edge, in order, the steps it lights in. */
  edgeSteps: EdgeStep[][]
  /** How many steps the visits take, before the rest. */
  length: number
  /** The run's length in steps, the rest included. */
  steps: number
}

/** A path along the edges: its nodes' ids, and the places in the list of the edges it takes. */
export interface GraphPath {
  ids: string[]
  edges: number[]
}

/** Whether an edge leads from `from` to `to`: either way round, unless the graph is directed. */
function leads(edge: GraphEdgeItem, from: string, to: string, directed: boolean): boolean {
  if (edge.from === from && edge.to === to) return true
  return !directed && edge.from === to && edge.to === from
}

/** Stops with a clear message when `id`, named in the Graph's `run` or `path`, isn't a node's. */
function checkId(id: string, nodes: GraphNodeItem[], where: 'run' | 'path'): void {
  if (!nodes.some((node) => node.id === id)) {
    throw new Error(`Graph: its ${where} names "${id}", which isn't a GraphNode's id.`)
  }
}

/**
 * Plans the run through `run`, a space-separated list of node ids. Stops with a clear message when
 * an id isn't a node's.
 */
export function planRun(
  run: string,
  nodes: GraphNodeItem[],
  edges: GraphEdgeItem[],
  directed: boolean,
): GraphRun {
  const visits = words(run).map((id, at) => {
    checkId(id, nodes, 'run')
    return { id, at }
  })
  const edgeSteps = edges.map((edge) =>
    visits
      .filter(({ id, at }) => {
        const other = edge.from === id ? edge.to : edge.from
        const visitedBefore = visits.slice(0, at).some((visit) => visit.id === other)
        return leads(edge, id, other, directed) && !visitedBefore
      })
      .map(({ id, at }) => ({ at, backwards: edge.from !== id })),
  )
  return { visits, edgeSteps, length: visits.length, steps: visits.length + REST_STEPS }
}

/**
 * Reads `path`, a space-separated list of node ids, each joined to the next by an edge. Stops with
 * a clear message when an id isn't a node's, when two in a row aren't joined, or when it names
 * fewer than two nodes.
 */
export function readPath(
  path: string,
  nodes: GraphNodeItem[],
  edges: GraphEdgeItem[],
  directed: boolean,
): GraphPath {
  const ids = words(path)
  for (const id of ids) checkId(id, nodes, 'path')
  if (ids.length < 2) {
    throw new Error(`Graph: its path "${path}" needs two or more node ids, joined by edges.`)
  }
  const taken = ids.slice(1).map((to, i) => {
    const from = ids[i]
    const edge = edges.findIndex((each) => leads(each, from, to, directed))
    if (edge === -1) {
      const way = directed
        ? `no edge from "${from}" to "${to}"`
        : `no edge joining "${from}" and "${to}"`
      throw new Error(`Graph: its path goes from "${from}" to "${to}", but there is ${way}.`)
    }
    return edge
  })
  return { ids, edges: taken }
}
