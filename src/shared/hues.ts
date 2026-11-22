import { colors } from '../../dist/colors.js'

/**
 * The palette's hues, for every component's `hue` prop: the core hues, then the auxiliary ones.
 * Each has a `--rkui-<hue>` fill token and `-deep` and `-tint` steps in src/tokens/colors.css. A
 * component that supports fewer hues picks from this list.
 */
export const HUES = [
  'navy',
  'teal',
  'coral',
  'yellow',
  'green',
  'sky',
  'grape',
  'tangerine',
  'lilac',
  'apricot',
] as const

/** One of the palette's hues, e.g. 'teal'. (Read from the list above, so the two can't drift.) */
export type Hue = (typeof HUES)[number]

/** A component's `hue`: a palette hue, e.g. 'teal', or a hex code, e.g. '#ff8800'. */
export type HueOrHex = Hue | `#${string}`

/** The hues whose fill carries its own text colour (`--rkui-on-<hue>`); the rest take ink. */
const HUES_WITH_OWN_TEXT: Hue[] = ['navy', 'coral', 'grape']

/** The text token for text on a `hue` fill, e.g. `--rkui-on-navy`, or `--rkui-on-fill` (ink). */
export function onHue(hue: Hue): string {
  return hasOwnText(hue) ? `--rkui-on-${hue}` : '--rkui-on-fill'
}

/**
 * Whether text on a `hue` fill takes a colour of its own (`--rkui-on-<hue>`, or `--rkui-on-ink`
 * on a dark hex code) rather than ink (`--rkui-on-fill`).
 */
export function hasOwnText(hue: HueOrHex): boolean {
  return isHex(hue) ? lightTextOn(hue) : HUES_WITH_OWN_TEXT.includes(hue)
}

/** Whether `hue` is a hex code rather than a palette hue. */
export function isHex(hue: string | undefined): hue is `#${string}` {
  return hue?.startsWith('#') ?? false
}

/** The custom properties a component paints with, each set from its `hue`. */
export interface HueProperties {
  /** Takes the fill. */
  fill?: string
  /** Takes the colour of text and icons on the fill. */
  text?: string
  /** Takes the tint: a pale panel that carries `--rkui-fg` text. */
  tint?: string
  /** Takes the colour for text straight on the page: the hue's `-deep` step, or the hex itself. */
  deep?: string
  /** The fill carries small text, so coral takes `--rkui-coral-solid`. */
  solid?: boolean
}

/**
 * The style that paints a component in `hue`, for its `vars`: each of `properties` set to the
 * hue's token, or for a hex code to the code and the colours worked out from it (DESIGN.md,
 * "Shading"). Empty when `hue` is left out.
 */
export function hueVars(
  hue: HueOrHex | undefined,
  properties: HueProperties,
): Record<string, string> {
  if (!hue) return {}
  const { fill, text, tint, deep, solid } = properties
  const style: Record<string, string> = {}
  if (isHex(hue)) {
    if (fill) style[fill] = hue
    if (text) style[text] = hasOwnText(hue) ? 'var(--rkui-on-ink)' : 'var(--rkui-on-fill)'
    if (tint) style[tint] = tintOf(hue)
    if (deep) style[deep] = hue
  } else {
    if (fill) style[fill] = `var(--rkui-${solid && hue === 'coral' ? 'coral-solid' : hue})`
    if (text) style[text] = `var(${onHue(hue)})`
    if (tint) style[tint] = `var(--rkui-${hue}-tint)`
    if (deep) style[deep] = `var(--rkui-${hue}-deep)`
  }
  return style
}

/** A hex code's tint: 35% of it over `--rkui-raised` in light mode, 25% in dark mode. */
function tintOf(hex: string): string {
  const mix = (share: string) => `color-mix(in srgb, ${hex} ${share}, var(--rkui-raised))`
  return `light-dark(${mix('35%')}, ${mix('25%')})`
}

/**
 * Whether a hex fill takes `--rkui-on-ink` text rather than ink (`--rkui-on-fill`): when
 * `--rkui-on-ink` has more contrast on it in both themes.
 */
function lightTextOn(hex: string): boolean {
  const fill = luminance(hex)
  const ink = contrast(fill, luminance(colors.onFill.light))
  const light = Math.min(
    contrast(fill, luminance(colors.onInk.light)),
    contrast(fill, luminance(colors.onInk.dark)),
  )
  return light > ink
}

/** The WCAG contrast ratio of two relative luminances. */
function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

/** The WCAG relative luminance of a hex code (#rgb, #rgba, #rrggbb or #rrggbbaa); alpha is ignored. */
function luminance(hex: string): number {
  const digits = hex.slice(1)
  const short = digits.length <= 4
  const channels = [0, 1, 2].map((i) => {
    const pair = short ? digits[i] + digits[i] : digits.slice(i * 2, i * 2 + 2)
    const value = parseInt(pair, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}
