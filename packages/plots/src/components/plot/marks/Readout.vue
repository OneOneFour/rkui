<!--
  Part of `Plot`, which draws it over each drawing: a `PlotReadout`. Over the drawing, a slider
  across the plot area that stops at each step, or each bin's middle in a Plot with PlotHistograms,
  a rule at its stop, a dot on each PlotLine's value there (between two steps, the value between
  theirs), and a tooltip with the stop's words; under it, the same words as plain text, which screen readers skip once
  it starts, as the slider speaks them. The slider, rule, dots and tooltip stay hidden until it
  starts in the browser.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import Tooltip from '@oneonefour/rkui/components/tooltip/Tooltip.vue'
import { useLive } from '@oneonefour/rkui/shared/live.ts'
import { isValue } from '../../../shared/values'
import type { XAxis } from '../../../shared/x-axis'
import type { Layer, ReadoutLayer } from '../layer-items'
import type { Drawing } from '../plot-layout'
import { keyStep, pageSteps, stepAt, valueAt } from '../readout-steps'

interface Props {
  /** The PlotReadout, as the Plot read it. */
  readout: ReadoutLayer
  /** The drawing it reads out. */
  drawing: Drawing
  /** The Plot's layers, whose PlotLines get a dot at the step. */
  layers: Layer[]
  /** Each layer's colour, as its `--rkui-plot-hue`. */
  hues: Record<string, string>[]
  /** The Plot's x axis, for how far Page Up and Page Down move. */
  axis: XAxis
}

const { readout, drawing, layers, hues, axis } = defineProps<Props>()

/** The radius of the dot on each PlotLine's value at the step: larger than a line's end dot. */
const MARK_RADIUS = 6

const live = useLive()
const last = computed(() => readout.lines.length - 1)
const first = computed(() => readout.start ?? last.value)
const step = ref(first.value)
/** Whether the rule, dots and tooltip show: while the pointer is over the plot or it has focus. */
const shown = ref(false)
const focused = ref(false)
const words = computed(() => readout.lines[step.value])

/** Where each stop is, in steps. */
const stopAt = (stop: number) => {
  const { first, apart } = readout.stops ?? { first: 0, apart: 1 }
  return first + stop * apart
}
/** The px across for each stop. */
const stopX = (stop: number) => drawing.x(stopAt(stop))
const at = computed(() => stopX(step.value))
/** A dot for each PlotLine with a value at the stop, in the line's colour. */
const dots = computed(() =>
  layers.flatMap((layer, i) => {
    const value = layer.kind === 'line' ? valueAt(layer.values, stopAt(step.value)) : null
    if (!isValue(value)) return []
    const y = drawing.y(value)
    return [{ layer: i, y, style: { ...hues[i], transform: `translate(${at.value}px, ${y}px)` } }]
  }),
)

const box = computed(() => ({ inlineSize: `${drawing.width}px` }))
/** The plot area, as shares of the drawing, for the slider over it. */
const area = computed(() => {
  const { plot, width, height } = drawing
  const share = (value: number, whole: number) => `${(100 * value) / whole}%`
  return {
    left: share(plot.left, width),
    top: share(plot.top, height),
    width: share(plot.right - plot.left, width),
    height: share(plot.bottom - plot.top, height),
  }
})
const rule = computed(() => ({ transform: `translateX(${at.value}px)` }))
/**
 * Where the tooltip points: at the step, and the top of its highest dot, or of the plot when there
 * is none, as shares of the drawing's width.
 */
const tip = computed(() => {
  const tops = dots.value.map((dot) => dot.y - MARK_RADIUS)
  const top = tops.length ? Math.min(...tops) : drawing.plot.top
  return {
    '--rkui-plot-readout-x': at.value / drawing.width,
    '--rkui-plot-readout-y': top / drawing.width,
  }
})

/** Set as it is shown, so that its marks appear at the step, rather than glide there. */
const arriving = ref(false)

function moveTo(next: number) {
  arriving.value = !shown.value
  step.value = next
  shown.value = true
}

function onKey(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const next = keyStep(event.key, step.value, pageSteps(axis), last.value)
  if (next === undefined) return
  event.preventDefault()
  moveTo(next)
}

/**
 * Escape hides it, wherever focus is, while it is shown; a later move shows it again. Only an
 * Escape that hid it is taken, so one with nothing to hide still closes a dialog around the plot.
 */
function onEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !shown.value) return
  event.preventDefault()
  shown.value = false
}

watch(shown, (isShown) => {
  if (isShown) document.addEventListener('keydown', onEscape)
  else document.removeEventListener('keydown', onEscape)
})
onBeforeUnmount(() => document.removeEventListener('keydown', onEscape))

/** The step under the pointer. */
function stepUnder(event: PointerEvent): number {
  const target = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const { plot } = drawing
  const px = plot.left + ((event.clientX - target.left) / target.width) * (plot.right - plot.left)
  return stepAt(px, stopX, last.value)
}

/**
 * Where a finger went down, and whether it has moved sideways since: a drag. Up and down, the page
 * scrolls instead, and the browser cancels the pointer.
 */
let touch: { x: number; y: number; drag: boolean } | undefined

/** A mouse or pen moves it at once; a finger waits to see whether it is a tap, a drag or a scroll. */
function onDown(event: PointerEvent) {
  if (event.pointerType === 'touch') touch = { x: event.clientX, y: event.clientY, drag: false }
  else moveTo(stepUnder(event))
}

function onMove(event: PointerEvent) {
  if (event.pointerType !== 'touch') return moveTo(stepUnder(event))
  if (!touch) return
  const sideways = Math.abs(event.clientX - touch.x) > Math.abs(event.clientY - touch.y)
  if (!touch.drag && !sideways) return
  touch.drag = true
  moveTo(stepUnder(event))
}

/** A tap moves it to the step, and focuses it; lifting after a drag hides it, unless it has focus. */
function onUp(event: PointerEvent) {
  if (event.pointerType !== 'touch' || !touch) return
  if (!touch.drag) moveTo(stepUnder(event))
  else if (!focused.value) hide()
  touch = undefined
}

/** The browser took the finger over, to scroll the page. */
function onCancel() {
  touch = undefined
  if (!focused.value) hide()
}

/** Hides it and goes back to the first step. */
function hide() {
  shown.value = false
  step.value = first.value
}

/** The pointer leaving hides it, unless it has focus. A finger leaves as it lifts (onUp). */
function onLeave(event: PointerEvent) {
  if (event.pointerType !== 'touch' && !focused.value) hide()
}

function onFocus() {
  focused.value = true
  shown.value = true
}

function onBlur() {
  focused.value = false
  hide()
}
</script>

<template>
  <div
    class="rkui-plot-readout"
    :data-rkui-live="live ? '' : undefined"
    :data-rkui-shown="shown ? '' : undefined"
    :data-rkui-arriving="arriving ? '' : undefined"
    :style="box"
  >
    <svg
      class="rkui-plot-readout-marks"
      :width="drawing.width"
      :height="drawing.height"
      :viewBox="`0 0 ${drawing.width} ${drawing.height}`"
      aria-hidden="true"
    >
      <line
        class="rkui-plot-crosshair"
        :style="rule"
        x1="0"
        x2="0"
        :y1="drawing.plot.top"
        :y2="drawing.plot.bottom"
      />
      <g v-for="dot in dots" :key="dot.layer" class="rkui-plot-readout-mark" :style="dot.style">
        <circle class="rkui-plot-readout-shadow rkui-plot-readout-shadow--edge" :r="MARK_RADIUS" />
        <circle class="rkui-plot-readout-shadow" :r="MARK_RADIUS" />
        <circle class="rkui-plot-dot" :r="MARK_RADIUS" />
      </g>
    </svg>
    <div
      class="rkui-plot-readout-target"
      role="slider"
      tabindex="0"
      :aria-label="readout.label"
      aria-valuemin="0"
      :aria-valuemax="last"
      :aria-valuenow="step"
      :aria-valuetext="words"
      :style="area"
      @keydown="onKey"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onCancel"
      @pointerleave="onLeave"
      @focus="onFocus"
      @blur="onBlur"
    />
    <Tooltip
      class="rkui-plot-readout-tip"
      :style="tip"
      :text="words"
      :shown="shown"
      aria-hidden="true"
    />
  </div>
  <p class="rkui-plot-readout-line" :aria-hidden="live ? 'true' : undefined">{{ words }}</p>
</template>
