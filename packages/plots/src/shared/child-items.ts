/**
 * How a child component (a `PlotLine`, a `ScaleStep`, a `FlowNode`) hands its props to the
 * component around it, when Astro renders the child by itself (in MDX or .astro): the child writes
 * a marker tag, such as `<rkui-plot-flow-node data-item="…">`, that carries its props, and the
 * group finds those markers in its rendered slot with `readItems`, then draws everything itself.
 * A marker is empty, unless its child has a slot of its own (a `PlotNote`): then it holds the
 * slot's rendered HTML, which is carried through exactly as rendered, as a core Tab's is.
 */
import { strayContent } from '@oneonefour/rkui/shared/slot-html.ts'

/**
 * The attribute a child writes its props into: URI-encoded JSON, with apostrophes encoded too,
 * since Vue writes them out as `&#39;`.
 */
export function itemData(item: object): string {
  return encodeURIComponent(JSON.stringify(item)).replaceAll("'", '%27')
}

/** One marker read from a group's rendered slot: its child's props, and the HTML inside it. */
export interface MarkedItem {
  data: unknown
  /** The child's rendered slot; nothing, or only white space, for an empty marker. */
  html: string
}

/**
 * Reads the items out of a group's rendered slot, in order, from the markers named `tag`, and
 * everything outside them, with the scripts and styles Astro may put at the front of a slot and
 * HTML comments taken out. A marker's opening tag may carry more attributes after its data: in
 * dev, Astro adds data-astro-source-*. Stops with a clear message on a marker it can't read.
 */
export function readItems(html: string, tag: string): { items: MarkedItem[]; outside: string } {
  const marker = new RegExp(`<${tag} data-item="([^"]*)"[^>]*>([\\s\\S]*?)</${tag}>`, 'g')
  const items = [...html.matchAll(marker)].map((match) => {
    try {
      return { data: JSON.parse(decodeURIComponent(match[1])), html: match[2] }
    } catch {
      throw new Error(`Couldn't read a <${tag}>: ${match[1].slice(0, 80)}`)
    }
  })
  return { items, outside: strayContent(html.replaceAll(marker, '')) }
}
