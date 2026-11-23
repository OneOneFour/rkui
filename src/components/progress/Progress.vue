<!--
  A progress bar on the native `<progress>`, inside a `<label>` that holds its visible label.
  Hatched by default, or in another fill pattern with `pattern`; without a `value` it is
  indeterminate, and the pattern rolls along it. `class` and other attributes go on the
  `<progress>`.

  @example
  <Progress label="Uploading" :value="65" hue="teal" />
  <Progress label="Saving" :value="30" hue="navy" pattern="dots" />
-->
<script setup lang="ts">
import { computed } from 'vue'
import { hueVars, type HueOrHex } from '../../shared/hues'
import { checkPattern, patternClass, patternInk, type Pattern } from '../../shared/patterns'

defineOptions({ inheritAttrs: false })

interface Props {
  /** The bar's visible label, which is also its accessible name. */
  label: string
  /** How far along, from 0 to `max`; an indeterminate bar when left out. */
  value?: number
  /** The full value; 100 when left out. */
  max?: number
  /**
   * A plain fill instead of a pattern; patterned when left out. Open, see DECISIONS ("Loading").
   */
  flat?: boolean
  /** The fill's pattern, 'hatch', 'cross' or 'dots'; hatch when left out. `flat` wins over it. */
  pattern?: Pattern
  /** The bar's colour, a hue or a hex code; the selected colour when left out. */
  hue?: HueOrHex
}

const { label, value, max = 100, flat, pattern = 'hatch', hue } = defineProps<Props>()

/** The pattern's class, checked. */
const texture = computed(() => patternClass(checkPattern(pattern, 'Progress')))

/**
 * The bar's colour as a custom property, when `hue` is set, and the pattern's stripes on a fill
 * that carries light text.
 */
const vars = computed(() => ({
  ...hueVars(hue, { fill: '--rkui-progress-fill' }),
  ...(hue && !flat ? patternInk(hue, '--rkui-progress-ink') : {}),
}))
</script>

<template>
  <label class="rkui-field">
    {{ label }}
    <progress
      :class="['rkui-progress', flat ? 'rkui-progress--flat' : texture]"
      :style="vars"
      :max="value === undefined ? undefined : max"
      :value="value"
      v-bind="$attrs"
    >
      <template v-if="value !== undefined">{{ Math.round((value / max) * 100) }}%</template>
    </progress>
  </label>
</template>
