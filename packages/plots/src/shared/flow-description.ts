/**
 * A flow chart in words, for its text alternative: what each node leads to, with each branch's
 * label, and the route of its run.
 */
import type { FlowNodeItem, PlacedLink } from './flow-layout'
import type { FlowRun } from './flow-run'

/**
 * One sentence for each node, such as "Draft leads to Check." or "Check: yes, Done; no, Fix.",
 * from its links in the layout, then the run's route, when there is one.
 */
export function describeFlow(
  items: FlowNodeItem[],
  links: PlacedLink[],
  run: FlowRun | undefined,
): string {
  const labelOf = (id: string) => items.find((item) => item.id === id)?.label ?? id
  const sentences = items.map((item) => {
    const out = links.filter((link) => link.from === item.id)
    if (out.length === 0) return `${item.label} is an end.`
    const ways = out.map((link) => [link.branch?.text, labelOf(link.to)])
    if (!out.some((link) => link.branch)) {
      return `${item.label} leads to ${ways.map(([, target]) => target).join(' or ')}.`
    }
    const branched = ways.map(([branch, target]) => (branch ? `${branch}, ${target}` : target))
    return `${item.label}: ${branched.join('; ')}.`
  })
  if (run) {
    const route = run.visits.map((visit) => labelOf(visit.id))
    sentences.push(`Its run goes ${route.join(', ')}, and starts again.`)
  }
  return sentences.join(' ')
}
