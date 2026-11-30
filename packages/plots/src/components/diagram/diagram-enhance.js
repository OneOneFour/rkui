// The two things a diagram (FlowChart, Network) can't do in CSS (diagram.css). It pauses a
// diagram's loop while the diagram is off screen. And while a node (data-rkui-plot-node) is
// hovered or focused, it lights the links joined to it (data-rkui-plot-from or -to) and dims the
// rest. Without it, a diagram still draws and still runs.
import { eachElement } from '@oneonefour/rkui/shared/each-element.js'

const WATCHED = 'data-rkui-plot-watched'
/** @type {Set<Element>} The diagrams being watched, so that ones that leave the page are let go. */
const watched = new Set()

const offScreen = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    target.toggleAttribute('data-rkui-plot-paused', !isIntersecting)
  }
  letGo()
})

/** Stops watching the diagrams that have left the page; one that comes back is watched again. */
function letGo() {
  for (const diagram of watched) {
    if (diagram.isConnected) continue
    offScreen.unobserve(diagram)
    watched.delete(diagram)
    diagram.removeAttribute(WATCHED)
  }
}

eachElement('.rkui-plot-diagram', WATCHED, (diagram) => {
  letGo()
  watched.add(diagram)
  offScreen.observe(diagram)
})

/**
 * Lights the links of the node `id` in `diagram`, or puts every link back when `id` is undefined.
 * @param {Element} diagram
 * @param {string | undefined} id
 */
function light(diagram, id) {
  for (const lit of diagram.querySelectorAll('[data-rkui-plot-lit]')) {
    lit.removeAttribute('data-rkui-plot-lit')
  }
  diagram.toggleAttribute('data-rkui-plot-lighting', id !== undefined)
  if (id === undefined) return
  const name = CSS.escape(id)
  const links = `[data-rkui-plot-from="${name}"], [data-rkui-plot-to="${name}"]`
  for (const link of diagram.querySelectorAll(links)) link.setAttribute('data-rkui-plot-lit', '')
}

/**
 * The id of the node in `diagram` that has focus, if one has.
 * @param {Element} diagram
 */
function focusedId(diagram) {
  const node = document.activeElement?.closest('[data-rkui-plot-node]')
  if (!node || !diagram.contains(node)) return undefined
  return node.getAttribute('data-rkui-plot-node') ?? undefined
}

/**
 * Lights a node's links as the pointer or focus enters it, and puts them back as it leaves,
 * unless it is only moving within the same node. As the pointer leaves, the node that has focus
 * keeps its links lit.
 * @param {Event} event
 */
function onNode(event) {
  const node = event.target instanceof Element && event.target.closest('[data-rkui-plot-node]')
  const diagram = node && node.closest('.rkui-plot-diagram')
  if (!node || !diagram) return
  if (event.type === 'pointerover' || event.type === 'focusin') {
    light(diagram, node.getAttribute('data-rkui-plot-node') ?? undefined)
    return
  }
  const to = /** @type {PointerEvent | FocusEvent} */ (event).relatedTarget
  if (to instanceof Node && node.contains(to)) return
  light(diagram, event.type === 'pointerout' ? focusedId(diagram) : undefined)
}

for (const type of ['pointerover', 'pointerout', 'focusin', 'focusout']) {
  document.addEventListener(type, onNode)
}
