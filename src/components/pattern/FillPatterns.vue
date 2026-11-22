<!--
  Part of a drawing: the masks that its patterned shapes' overlays are cut by, in a `<defs>`, for a
  component to put in each of its `<svg>`s. Each mask's id is `id`, `stage` and the pattern's name
  (`patternId()`), so every drawing has its own: a browser may draw nothing from a mask that sits
  in another, hidden drawing. Attributes go on the `<defs>`.

  A patterned shape is the shape in its colour, then a copy with the class `rkui-pattern-overlay`
  and `mask` set to `patternMask(id, stage, pattern)`, then a copy with the class
  `rkui-pattern-edge` that draws its outline again, over the stripes. Each mask is an alpha mask:
  its stripes, in any colour, show the overlay, so the overlay's own fill, `--rkui-pattern-ink`, is
  the stripes' colour, set on the shape or around it (pattern.css). The tiles start at the
  drawing's top left, so shapes side by side carry stripes that line up. Each tile matches the HTML
  classes `rkui-pattern-<pattern>`, so a key's swatch carries the same stripes as its shape.

  @example
  <svg>
    <FillPatterns :id="id" stage="wide" />
    <path :d="d" />
    <path class="rkui-pattern-overlay" :d="d" :mask="patternMask(id, 'wide', 'hatch')" />
    <path class="rkui-pattern-edge" :d="d" />
  </svg>
-->
<script setup lang="ts">
import { patternId, PATTERNS, type Pattern } from '../../shared/patterns'

interface Props {
  /** The component's own id, unique on the page, which each mask's id starts with. */
  id: string
  /** The drawing's name, such as 'wide', next in each mask's id. */
  stage: string
}

const { id, stage } = defineProps<Props>()

/** The tile, in px: as the progress bar's stripes, 1rem at 16px to the rem. */
const TILE = 16

/** The id of the tile a pattern's mask is filled with. */
function tileId(pattern: Pattern): string {
  return `${patternId(id, stage, pattern)}-tile`
}
</script>

<template>
  <defs>
    <!-- 45° stripes, half the tile's diagonal apart and as wide as the gaps between them. -->
    <pattern :id="tileId('hatch')" patternUnits="userSpaceOnUse" :width="TILE" :height="TILE">
      <path class="rkui-pattern-mark" d="M0 8V16H8Z M0 0H8L16 8V16Z" />
    </pattern>
    <!-- The same stripes both ways, each half as wide. -->
    <pattern :id="tileId('cross')" patternUnits="userSpaceOnUse" :width="TILE" :height="TILE">
      <path class="rkui-pattern-mark" d="M0 12V16H4Z M0 0H4L16 12V16Z" />
      <path class="rkui-pattern-mark" d="M16 12V16H12Z M16 0H12L0 12V16Z" />
    </pattern>
    <!-- Dots on the stripes' 45° grid, 6px across. -->
    <pattern :id="tileId('dots')" patternUnits="userSpaceOnUse" :width="TILE" :height="TILE">
      <circle class="rkui-pattern-mark" cx="4" cy="4" r="3" />
      <circle class="rkui-pattern-mark" cx="12" cy="12" r="3" />
    </pattern>
    <!-- Each mask is its tiles over the whole drawing. -->
    <mask
      v-for="pattern in PATTERNS"
      :id="patternId(id, stage, pattern)"
      :key="pattern"
      mask-type="alpha"
    >
      <rect width="100%" height="100%" :fill="`url(#${tileId(pattern)})`" />
    </mask>
  </defs>
</template>
