/**
 * The fill patterns any surface can carry over its colour: `hatch`, the progress bar's 45°
 * stripes, `cross`, stripes both ways, and `dots`. Each is drawn on a 16px tile, and never moves.
 * In HTML, the class `rkui-pattern-<pattern>` lays the stripes over an element's background
 * (pattern.css). In SVG a drawing writes each pattern once, as a mask (`FillPatterns`), and lays a
 * copy of each patterned shape over it, with the class `rkui-pattern-overlay` and
 * `mask={patternMask(id, stage, pattern)}`. Either way the stripes are `--rkui-pattern-ink`:
 * `--rkui-stripe` when left out.
 */
import { hasOwnText, hueVars, type HueOrHex } from './hues'

/** The patterns, in the order the docs show them. */
export const PATTERNS = ['hatch', 'cross', 'dots'] as const

/** One of the patterns. (Read from the list above, so the two can't drift.) */
export type Pattern = (typeof PATTERNS)[number]

/**
 * `pattern`, checked: undefined (or empty) for none. Stops the build with a clear message when it
 * isn't one of the patterns.
 */
export function checkPattern(pattern: string | undefined, where: string): Pattern | undefined {
  if (!pattern) return undefined
  if (!(PATTERNS as readonly string[]).includes(pattern)) {
    throw new Error(`${where}: "${pattern}" isn't a pattern. Use hatch, cross or dots.`)
  }
  return pattern as Pattern
}

/**
 * The id of the mask for `pattern` in one drawing: its component's id, the drawing's name (each
 * drawing writes its own masks: a browser may draw nothing from one in a hidden drawing), and the
 * pattern.
 */
export function patternId(id: string, stage: string, pattern: Pattern): string {
  return `${id}-${stage}-${pattern}`
}

/** The `mask` for a shape's overlay that lays `pattern` over it, in the drawing `stage`. */
export function patternMask(id: string, stage: string, pattern: Pattern): string {
  return `url(#${patternId(id, stage, pattern)})`
}

/**
 * The stripes' colour on a fill in `hue`, as `property` (`--rkui-pattern-ink` when left out): on
 * a fill that carries light text (navy in both themes, coral and grape in light mode, a dark hex),
 * that text colour at 25%, as `--rkui-stripe` is the outline colour at 25%. Nothing on the rest,
 * which take `--rkui-stripe`.
 */
export function patternInk(hue: HueOrHex, property = '--rkui-pattern-ink'): Record<string, string> {
  if (!hasOwnText(hue)) return {}
  const { text } = hueVars(hue, { text: 'text' })
  return { [property]: `color-mix(in srgb, ${text} 25%, transparent)` }
}

/** The class that lays `pattern` over an HTML element's background; none without a pattern. */
export function patternClass(pattern: Pattern | undefined): string | undefined {
  return pattern && `rkui-pattern-${pattern}`
}
