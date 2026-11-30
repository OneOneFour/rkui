import site from 'docs-site'

/**
 * The rkui components that run in the browser, so an Astro page gives them `client:visible`.
 * Each one's header comment says so. Keep this list in step with them. The site being built adds
 * its own package's components to it (`interactive` in its docs-site.js).
 */
const INTERACTIVE = new Set([
  'Clock',
  'CodeBlock',
  'Dial',
  'LightDirection',
  'Stepper',
  'ThemeToggle',
  ...(site.interactive ?? []),
])

/**
 * The site's own package's components that run in the browser only when they hold a certain
 * child, by name, with that child's name (`interactiveWith` in its docs-site.js): a Plot only with
 * a PlotReadout.
 */
const INTERACTIVE_WITH = new Map(Object.entries(site.interactiveWith ?? {}))

/**
 * Whether an Astro page gives a library component `client:visible`. A Range needs it only with
 * `ticks` or `value-display`, whose thumb moves or shows the value in the browser, a ColorPicker
 * only with `custom`, whose colour input checks its tile in the browser, and a CodeBlock only with
 * its copy button, which `copy="never"` leaves out.
 * @param {string} component the component's name, e.g. 'Stepper'
 * @param {Record<string, string>} attributes the attributes the page gives it, each with its
 *   value as written: `custom` as '', `copy="never"` as 'never'
 * @param {string[]} children the names of the tags directly inside it, e.g. ['PlotLine']
 * @returns {boolean}
 */
export function needsClientVisible(component, attributes, children) {
  if (component === 'Range') return 'ticks' in attributes || 'value-display' in attributes
  if (component === 'ColorPicker') return 'custom' in attributes
  if (component === 'CodeBlock') return attributes.copy !== 'never'
  if (INTERACTIVE_WITH.has(component)) return children.includes(INTERACTIVE_WITH.get(component))
  return INTERACTIVE.has(component)
}

/**
 * When a component needs `client:visible`, for its page's badge: '' when it always does, the
 * options that need it ('with ticks or value-display'), or undefined when it never does. Keep it
 * in step with needsClientVisible() above.
 * @param {string} component the component's name, e.g. 'Range'
 * @returns {string | undefined}
 */
export function clientVisibleWhen(component) {
  if (component === 'Range') return 'with ticks or value-display'
  if (component === 'ColorPicker') return 'with custom'
  if (component === 'CodeBlock') return 'unless copy="never"'
  if (INTERACTIVE_WITH.has(component)) return `with a ${INTERACTIVE_WITH.get(component)}`
  return INTERACTIVE.has(component) ? '' : undefined
}
