/**
 * How wide a diagram's text is, worked out before it is drawn, so that a node can be sized to
 * its label on the server. The widths are close to the diagrams' font, the body face in bold at
 * `--rkui-step--1`, and err on the wide side.
 */

/** The diagrams' font size in SVG units: `--rkui-step--1` (0.8rem) at 16px to the rem. */
export const FONT_SIZE = 12.8

/** Each width, in ems, measured from the font and rounded up. */
const THIN = new Set("ijlI.,:;'!| ")
const NARROW = new Set('frtsJ-()')
const WIDE = new Set('mwMW')

/** About how wide `text` is in SVG units, in the diagrams' font. */
export function textWidth(text: string): number {
  let ems = 0
  for (const character of text) {
    if (THIN.has(character)) ems += 0.3
    else if (NARROW.has(character)) ems += 0.46
    else if (WIDE.has(character)) ems += 0.95
    else if (character !== character.toLowerCase()) ems += 0.72
    else ems += 0.62
  }
  return ems * FONT_SIZE
}
