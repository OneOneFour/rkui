<!--
  One panel of a `SmallMultiples`, directly inside it: its slot, usually one Plot, under a title.
  It is a `<figure>` captioned by `label`. It needs no JavaScript: in an Astro page it gets no
  `client:` directive. `class`, `style` and other attributes go on the `<figure>`.

  @example
  <SmallMultiple label="1990s">
    <Plot label="Monthly rainfall, 1990s" :y-domain="[0, 120]"><PlotLine :values="nineties" /></Plot>
  </SmallMultiple>
-->
<script setup lang="ts">
interface Props {
  /** The panel's title, such as the category it shows. */
  label: string
}

const { label } = defineProps<Props>()
</script>

<template>
  <figure class="rkui-plot-small-multiple">
    <figcaption class="rkui-plot-small-multiple-label">{{ label }}</figcaption>
    <slot />
  </figure>
</template>
