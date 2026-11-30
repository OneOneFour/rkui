<!--
  Part of `Plot`, which draws it: each `PlotNote`'s leader, over a halo, from a ring at its point
  to its card, coming in with the card.
-->
<script setup lang="ts">
import { NOTE_DOT, type PlacedNote } from '../plot-notes'

interface Props {
  /** The notes, placed in this drawing. */
  notes: PlacedNote[]
}

const { notes } = defineProps<Props>()
</script>

<template>
  <g>
    <g
      v-for="(note, i) in notes"
      :key="i"
      class="rkui-plot-in rkui-plot-in-fade rkui-plot-in-late"
      :style="{ '--rkui-plot-order': note.style['--rkui-plot-order'] }"
    >
      <line class="rkui-plot-note-halo" :x1="note.x" :x2="note.x" :y1="note.y" :y2="note.end" />
      <line class="rkui-plot-note-leader" :x1="note.x" :x2="note.x" :y1="note.y" :y2="note.end" />
      <circle class="rkui-plot-note-dot" :cx="note.x" :cy="note.y" :r="NOTE_DOT" />
    </g>
  </g>
</template>
