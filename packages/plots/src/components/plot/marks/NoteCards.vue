<!--
  Part of `Plot`, which draws it over each drawing: each `PlotNote`'s card, holding the note's
  slot, placed as shares of the drawing (plot-notes.ts), over a box the drawing's own shape.
-->
<script setup lang="ts">
import { computed, h, type FunctionalComponent, type VNode } from 'vue'
import type { NoteItem } from '../layer-items'
import type { Drawing } from '../plot-layout'
import type { PlacedNote } from '../plot-notes'

interface Props {
  /** The notes, placed in this drawing. */
  notes: PlacedNote[]
  /** The drawing they sit over. */
  drawing: Drawing
}

const { notes, drawing } = defineProps<Props>()

const box = computed(() => ({
  inlineSize: `${drawing.width}px`,
  aspectRatio: `${drawing.width} / ${drawing.height}`,
}))

/**
 * A note's card, which takes the class and style written on it: a div holding the note's slot,
 * which a .vue file gives as vnodes, or the HTML Astro rendered it to (in MDX or .astro).
 */
const Card: FunctionalComponent<{ note: NoteItem }> = ({ note }) =>
  note.content ? h('div', note.content() as VNode[]) : h('div', { innerHTML: note.html })
</script>

<template>
  <div class="rkui-plot-notes" :style="box">
    <Card
      v-for="(placed, i) in notes"
      :key="i"
      class="rkui-plot-note rkui-plot-in rkui-plot-in-fade rkui-plot-in-late"
      :style="placed.style"
      :note="placed.note"
    />
  </div>
</template>
