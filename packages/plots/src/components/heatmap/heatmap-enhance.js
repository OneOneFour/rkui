// Two extras a heatmap works without. The arrow keys move focus between its cells, so the whole
// heatmap is one tab stop: the value inside each cell takes the focus, and its cell pops
// (cell-pop.css). Without this script only the first cell can be focused. And it plays the
// heatmap's entrance once, the first time it is seen (rkui's first-seen.js), as a Plot's entrance
// plays (heatmap.css): a heatmap out of view, or in view under rkui's table-init.js mark, is marked
// "waiting", which keeps it invisible, then "arrived" once its top is a third of the way up the
// window, when it shows and its blocks of cells come in, and "done" once they are in. One in view
// on a page without the mark may have shown already, so it is left as it is. Focus in a heatmap,
// waiting or mid-entrance, shows it in full at once. Under reduced motion there is no entrance.
import { whenFirstSeen } from '@oneonefour/rkui/shared/first-seen.js'

/** @type {Record<string, [number, number]>} the rows and columns each key moves by */
const MOVES = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
}

/**
 * `index` kept within a list of `length` items.
 * @param {number} index
 * @param {number} length
 */
const clamp = (index, length) => Math.min(length - 1, Math.max(0, index))

document.addEventListener('keydown', (event) => {
  // With Alt, Ctrl or Meta, an arrow is the browser's or the screen reader's, not a move.
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const move = MOVES[event.key]
  const value = event.target
  if (!move || !(value instanceof HTMLElement)) return
  const heatmap = value.closest('.rkui-plot-heatmap')
  if (!heatmap || !value.matches('.rkui-plot-pop-value')) return
  event.preventDefault()

  const rows = [...heatmap.querySelectorAll('.rkui-plot-heatmap-row')]
    .map((row) => [...row.querySelectorAll('.rkui-plot-pop-value')])
    .filter((cells) => cells.length > 0)
  const row = rows.findIndex((cells) => cells.includes(value))
  const column = rows[row].indexOf(value)
  // Right and left follow the page: in right-to-left text the first column is on the right.
  const across = heatmap.matches(':dir(rtl)') ? -move[1] : move[1]
  const cells = rows[clamp(row + move[0], rows.length)]
  const next = /** @type {HTMLElement} */ (cells[clamp(column + across, cells.length)])
  if (next === value) return
  value.removeAttribute('tabindex')
  next.tabIndex = 0
  next.focus()
})

// Focus in a heatmap that is waiting or mid-entrance shows it in full at once, so the focused cell
// and the cells around it show, with its focus band, which never animates, and its tooltip.
document.addEventListener('focusin', (event) => {
  const heatmap = event.target instanceof Element && event.target.closest('.rkui-plot-heatmap')
  if (!(heatmap instanceof HTMLElement)) return
  const entrance = heatmap.dataset.rkuiEntrance
  if (entrance === 'waiting' || entrance === 'arrived') heatmap.dataset.rkuiEntrance = 'done'
})

/**
 * Plays a heatmap's entrance: marks it "arrived", which shows it and brings its blocks in
 * (heatmap.css), and "done" when they are in. Under reduced motion, turned on since the page
 * loaded, nothing moves, so it is done at once. One that focus has shown already stays as it is,
 * and one with the focus in it just shows.
 * @param {HTMLElement} heatmap
 */
function arrive(heatmap) {
  if (heatmap.dataset.rkuiEntrance === 'done') return
  if (heatmap.contains(document.activeElement)) {
    heatmap.dataset.rkuiEntrance = 'done'
    return
  }
  heatmap.dataset.rkuiEntrance = 'arrived'
  const blocks = heatmap
    .getAnimations({ subtree: true })
    .filter((animation) => animation.animationName === 'rkui-plot-heatmap-pop')
    .map((animation) => animation.finished)
  Promise.allSettled(blocks).then(() => {
    heatmap.dataset.rkuiEntrance = 'done'
  })
}

whenFirstSeen('.rkui-plot-heatmap', 'data-rkui-heatmap-watched', arrive)
