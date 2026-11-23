// Tells the entrance scripts when an element is first seen, so every entrance in rkui and
// rkui-plots starts at the same point (table-enhance.js, stat-enhance.js, rkui-plots' plots and
// heatmaps). Every script shares the same two IntersectionObservers.
import { eachElement } from './each-element.js'

/** @type {WeakMap<Element, (element: HTMLElement) => void>} what each watched element does */
const arrivals = new WeakMap()

/** @type {IntersectionObserver[]} the two observers, made when the first element is watched */
const observers = []

/**
 * Whether an element may have shown already, so its entrance shouldn't hide it again: some of it
 * is within the window's height, and the page doesn't carry table-init.js's mark, which keeps
 * entrances waiting from the start.
 * @param {Element} element
 */
export function mayHaveShown(element) {
  const { top, bottom } = element.getBoundingClientRect()
  const inView = top < innerHeight && bottom > 0
  return inView && !('rkuiTables' in document.documentElement.dataset)
}

/** How far up the window an element's top rises before it counts as seen: a third. */
const RISE = 0.33

/**
 * Whether an element sits too near the end of the page for its top ever to rise far enough.
 * @param {IntersectionObserverEntry} entry
 */
function nearTheEnd({ boundingClientRect }) {
  const belowItsTop = document.documentElement.scrollHeight - (scrollY + boundingClientRect.top)
  return belowItsTop < innerHeight * RISE + 1
}

/**
 * Calls `arrive` once, the first time an element is seen: once its top is a third of the way up
 * the window, so one barely in view doesn't play its entrance mostly out of sight. One too near
 * the end of the page to rise that far is seen once it is wholly in view instead. Within a pixel:
 * a page whose height ends in a fraction of one can't scroll the last fraction into view.
 * @param {Element} element
 * @param {(element: HTMLElement) => void} arrive
 */
export function onceSeen(element, arrive) {
  if (observers.length === 0) {
    const rising = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) seen(entry.target)
      },
      { rootMargin: `0px 0px -${RISE * 100}% 0px` },
    )
    const whole = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio === 1 && nearTheEnd(entry)) seen(entry.target)
        }
      },
      { rootMargin: '0px 0px 1px 0px', threshold: 1 },
    )
    observers.push(rising, whole)
  }
  arrivals.set(element, arrive)
  for (const observer of observers) observer.observe(element)
}

/**
 * Plays a watched element's arrival, once, though both observers may report it.
 * @param {Element} element
 */
function seen(element) {
  const arrive = arrivals.get(element)
  if (!arrive) return
  arrivals.delete(element)
  for (const observer of observers) observer.unobserve(element)
  arrive(/** @type {HTMLElement} */ (element))
}

/**
 * Calls `arrive` for each element that matches `selector` the first time it is seen (onceSeen()),
 * now and for ones a Vue app adds later (`eachElement()`, which marks each with `watchedAttr`).
 * Until then it is marked "waiting" (`data-rkui-entrance`), which holds its entrance's first frame
 * (the element's CSS). One that may have shown already (mayHaveShown()) is left as it is. Under
 * reduced motion it does nothing.
 * @param {string} selector
 * @param {string} watchedAttr an attribute name, e.g. 'data-rkui-plot-watched'
 * @param {(element: HTMLElement) => void} arrive
 */
export function whenFirstSeen(selector, watchedAttr, arrive) {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return
  eachElement(selector, watchedAttr, (element) => {
    if (mayHaveShown(element)) return
    element.dataset.rkuiEntrance = 'waiting'
    onceSeen(element, arrive)
  })
}
