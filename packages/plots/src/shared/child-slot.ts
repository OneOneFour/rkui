import { Text, type Component, type VNode } from 'vue'
import { slotHtml, slotVnodes } from '@oneonefour/rkui/shared/slot-html.ts'
import { readItems } from './child-items'

/** What a group reads from its slot: which children it takes, and how to read one. */
export interface ChildKind<Item> {
  /** The group's name, for its error messages, e.g. 'FlowChart'. */
  group: string
  /** The child components it takes, e.g. [FlowNode]. */
  children: Component[]
  /** What it takes, for its error messages, e.g. 'FlowNodes'. */
  childNames: string
  /** The marker tag its children write when Astro renders them (child-items.ts). */
  tag: string
  /** Reads one child's props from its vnode, in a .vue file. */
  fromVnode: (vnode: VNode) => Item
  /**
   * Adds a child's rendered slot to what was read from its marker, for a child with a slot of its
   * own (a PlotNote). A group without it takes only empty markers.
   */
  withHtml?: (item: Item, html: string) => Item
}

/** What a vnode is, for an error message: its text, its tag or its component's name. */
function describe(vnode: VNode): string {
  if (vnode.type === Text) return String(vnode.children).trim().slice(0, 80)
  if (typeof vnode.type === 'string') return `<${vnode.type}>`
  const component = vnode.type as { name?: string; __name?: string }
  return component.name ?? component.__name ?? 'another component'
}

/**
 * Reads a group's children out of its slot, in order. A slot written in MDX or .astro arrives as
 * HTML (slot-html.ts) and is read from the children's markers; children in a .vue file are read
 * from their vnodes. Stops with a clear message when the slot holds anything else, or no children
 * at all.
 */
export function readChildren<Item>(vnodes: VNode[], kind: ChildKind<Item>): Item[] {
  const stray = (found: string) =>
    new Error(`${kind.group}: put only ${kind.childNames} inside it. Found: ${found}`)
  const items: Item[] = []
  for (const vnode of slotVnodes(vnodes)) {
    const html = slotHtml(vnode)
    if (kind.children.includes(vnode.type as Component)) {
      items.push(kind.fromVnode(vnode))
    } else if (html !== undefined) {
      const read = readItems(html, kind.tag)
      if (read.outside) throw stray(read.outside.slice(0, 80))
      for (const marked of read.items) {
        if (marked.html.trim() && !kind.withHtml) throw stray(marked.html.trim().slice(0, 80))
        const item = marked.data as Item
        items.push(kind.withHtml ? kind.withHtml(item, marked.html) : item)
      }
    } else {
      throw stray(describe(vnode))
    }
  }
  if (items.length === 0) {
    throw new Error(`${kind.group} has nothing inside it: put one or more ${kind.childNames} in.`)
  }
  return items
}
