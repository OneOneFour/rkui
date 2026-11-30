<!--
  An rkui callout: a tint panel with an icon, as a note, a warning or an error. The slot is its
  text. It has `role="note"`, so it isn't announced when it appears: a page that adds one puts it
  in a live region already on the page. `pattern` lays stripes or dots over the whole panel.
  `class`, `style` and other attributes go on the outer `<div>`.

  @example
  <Callout kind="warning" title="Back up first"><p>This cannot be undone.</p></Callout>
-->
<script setup lang="ts">
import { computed } from 'vue'
import InfoIcon from '@oneonefour/rkui/icons/info.vue'
import WarningIcon from '@oneonefour/rkui/icons/warning.vue'
import XCircleIcon from '@oneonefour/rkui/icons/x-circle.vue'
import { checkPattern, patternClass, type Pattern } from '../../shared/patterns'

interface Props {
  /** 'note', 'warning' or 'error'; 'note' when left out. */
  kind?: 'note' | 'warning' | 'error'
  /** A bold first line; none when left out. */
  title?: string
  /** A fill pattern over the whole panel, 'hatch', 'cross' or 'dots'; plain when left out. */
  pattern?: Pattern
}

const { kind = 'note', title, pattern } = defineProps<Props>()

/** The kind's icon, so the kinds differ by shape as well as colour. */
const icon = computed(() => {
  if (kind === 'warning') return WarningIcon
  if (kind === 'error') return XCircleIcon
  return InfoIcon
})

/** The pattern's class, checked; none without a pattern. */
const texture = computed(() => patternClass(checkPattern(pattern, 'Callout')))
</script>

<template>
  <div :class="['rkui-callout', `rkui-callout--${kind}`, texture]" role="note">
    <component :is="icon" class="rkui-icon" />
    <div class="rkui-callout-body">
      <p v-if="title" class="rkui-callout-title">{{ title }}</p>
      <slot />
    </div>
  </div>
</template>
