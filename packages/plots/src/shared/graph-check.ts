/**
 * Checks a graph's nodes and edges before it is laid out, stopping with a clear message on the
 * first thing wrong: no nodes, two nodes with one id, an edge to an id that isn't a node's, an
 * edge from a node to itself, the same edge twice, or a weight that isn't a number.
 */
import type { GraphEdgeItem, GraphNodeItem } from './graph-layout'

/** Stops with a clear message on the first thing wrong with the graph's nodes and edges. */
export function checkGraph(
  nodes: GraphNodeItem[],
  edges: GraphEdgeItem[],
  directed: boolean,
): void {
  if (nodes.length === 0) throw new Error('Graph needs at least one GraphNode.')
  const ids = new Set<string>()
  for (const { id } of nodes) {
    if (ids.has(id)) throw new Error(`Graph: two GraphNodes have the id "${id}".`)
    ids.add(id)
  }
  const joined = new Set<string>()
  for (const { from, to, weight } of edges) {
    for (const end of [from, to]) {
      if (!ids.has(end)) {
        throw new Error(
          `Graph: a GraphEdge joins "${from}" and "${to}", but "${end}" isn't a GraphNode's id.`,
        )
      }
    }
    if (from === to) throw new Error(`Graph: a GraphEdge joins "${from}" to itself.`)
    // An undirected edge is the same either way round.
    const key = JSON.stringify(directed || from < to ? [from, to] : [to, from])
    if (joined.has(key)) {
      const way = directed ? `from "${from}" to "${to}"` : `joining "${from}" and "${to}"`
      throw new Error(`Graph: there are two GraphEdges ${way}.`)
    }
    joined.add(key)
    if (weight !== undefined && !Number.isFinite(weight)) {
      throw new Error(
        `Graph: the GraphEdge from "${from}" to "${to}" has a weight that isn't a number.`,
      )
    }
  }
}
