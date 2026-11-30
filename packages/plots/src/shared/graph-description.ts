/**
 * A graph in words, for its text alternative and its nodes' names: its nodes, its edges with their
 * weights, the run's visits and the path.
 */
import type { GraphEdgeItem, GraphNodeItem } from './graph-layout'
import type { GraphPath, GraphRun } from './graph-run'

/** A list in words: "A", "A and B", or "A, B and C". */
function list(items: string[]): string {
  if (items.length < 2) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

/** An edge in words, such as "A to B, weight 4", or "A and B" in a graph that isn't directed. */
function edgeWords(
  edge: GraphEdgeItem,
  labelOf: (id: string) => string,
  directed: boolean,
): string {
  const ends = `${labelOf(edge.from)} ${directed ? 'to' : 'and'} ${labelOf(edge.to)}`
  return edge.weight === undefined ? ends : `${ends}, weight ${edge.weight}`
}

/**
 * The whole graph: "Nodes: A, B and C. Edges: A to B, weight 4; B to C, weight 1." Then the run,
 * "Its run visits A, B and C, and starts again.", and the path with its total weight when every
 * edge on it has one.
 */
export function describeGraph(
  nodes: GraphNodeItem[],
  edges: GraphEdgeItem[],
  directed: boolean,
  run: GraphRun | undefined,
  path: GraphPath | undefined,
): string {
  const labelOf = (id: string) => nodes.find((node) => node.id === id)?.label ?? id
  const sentences = [`Nodes: ${list(nodes.map((node) => node.label))}.`]
  sentences.push(
    edges.length
      ? `${directed ? 'Directed edges' : 'Edges'}: ${edges.map((edge) => edgeWords(edge, labelOf, directed)).join('; ')}.`
      : 'No edges.',
  )
  if (run)
    sentences.push(
      `Its run visits ${list(run.visits.map((visit) => labelOf(visit.id)))}, and starts again.`,
    )
  if (path) {
    const weights = path.edges.map((edge) => edges[edge].weight)
    const sum = weights.reduce((sum: number, weight) => sum + (weight ?? 0), 0)
    // Rounded to 12 figures, so that 0.1 and 0.2 make 0.3, not 0.30000000000000004.
    const total = weights.every((weight) => weight !== undefined)
      ? `, total weight ${Number(sum.toPrecision(12))}`
      : ''
    sentences.push(`The path: ${path.ids.map(labelOf).join(', ')}${total}.`)
  }
  return sentences.join(' ')
}

/**
 * A node's name, for when it has focus: its label and its edges, such as "A, with edges to B,
 * weight 4; to C" (its edges out, in a directed graph), or "A, with no edges".
 */
export function nodeName(
  node: GraphNodeItem,
  nodes: GraphNodeItem[],
  edges: GraphEdgeItem[],
  directed: boolean,
): string {
  const labelOf = (id: string) => nodes.find((each) => each.id === id)?.label ?? id
  const ways = edges.flatMap((edge) => {
    const touches = edge.from === node.id || (!directed && edge.to === node.id)
    if (!touches) return []
    const other = edge.from === node.id ? edge.to : edge.from
    const weight = edge.weight === undefined ? '' : `, weight ${edge.weight}`
    return `to ${labelOf(other)}${weight}`
  })
  if (ways.length === 0) return `${node.label}, with no edges${directed ? ' out' : ''}`
  return `${node.label}, with edges ${ways.join('; ')}`
}
