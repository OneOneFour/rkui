/**
 * A flow chart's run: the route a token follows round the chart, in steps of equal length, for
 * FlowChart.vue to time its animations by (diagram.css, "The gate"). Each node on the route is lit
 * for one step, or two for a `slow` one, and the token travels to the next node at the end of it.
 * The run ends with a step where nothing is lit, then starts again.
 */
import { words, type FlowNodeItem, type PlacedLink, type PlacedNode } from './flow-layout'

/** How many steps a slow node holds the token for, while it fills with water. */
const SLOW_STEPS = 2
/** The water's wave: its length (flow-chart.css rolls it by one) and its height. */
export const WAVE_LENGTH = 20
const WAVE_HEIGHT = 3

/** A node's turn on the route: the step it lights at, and for how many steps. */
export interface RunVisit {
  id: string
  at: number
  steps: number
}

/** The token's trip along a link to the next node, in the last step of a visit. */
export interface RunHop {
  link: PlacedLink
  at: number
}

export interface FlowRun {
  visits: RunVisit[]
  hops: RunHop[]
  /** The run's length in steps, the rest at the end included. */
  steps: number
}

/**
 * Plans the run along `route`, a space-separated list of node ids. Stops with a clear message
 * when an id isn't a node's, or when two nodes in a row aren't linked.
 */
export function planRun(route: string, items: FlowNodeItem[], links: PlacedLink[]): FlowRun {
  const ids = words(route)
  let at = 0
  const visits = ids.map((id) => {
    const item = items.find((each) => each.id === id)
    if (!item) throw new Error(`FlowChart: its run names "${id}", which isn't a FlowNode's id.`)
    const visit = { id, at, steps: item.slow ? SLOW_STEPS : 1 }
    at += visit.steps
    return visit
  })
  const hops = visits.slice(0, -1).map((visit, i) => {
    const next = visits[i + 1].id
    const link = links.find((each) => each.from === visit.id && each.to === next)
    if (!link) {
      throw new Error(
        `FlowChart: its run goes from "${visit.id}" to "${next}", but "${visit.id}" has no link to it.`,
      )
    }
    return { link, at: visit.at + visit.steps - 1 }
  })
  // A slow node's two-step motion repeats every two steps, so a run with one takes an even
  // number of steps, to start each time in time with it.
  const slow = visits.some((visit) => visit.steps === SLOW_STEPS)
  const steps = at + 1 + (slow && (at + 1) % SLOW_STEPS ? 1 : 0)
  return { visits, hops, steps }
}

/**
 * The water in a slow node: its surface, a wave a little wider than the node either side so that
 * it can roll, with the water below it as deep as the node; and how far down to draw it for the
 * node to show empty, and full.
 */
export function waterOf(node: PlacedNode): { wave: string; empty: number; full: number } {
  const left = Math.round(node.x - node.halfWidth - WAVE_LENGTH)
  const count = Math.ceil((2 * node.halfWidth + 2 * WAVE_LENGTH) / WAVE_LENGTH)
  const half = WAVE_LENGTH / 2
  const crests = `q${half / 2} -${WAVE_HEIGHT} ${half} 0t${half} 0`.repeat(count)
  const depth = 2 * node.halfHeight + 2 * WAVE_HEIGHT
  return {
    wave: `M${left} 0${crests}v${depth}H${left}Z`,
    empty: node.y + node.halfHeight + WAVE_HEIGHT,
    full: node.y - node.halfHeight - WAVE_HEIGHT,
  }
}
