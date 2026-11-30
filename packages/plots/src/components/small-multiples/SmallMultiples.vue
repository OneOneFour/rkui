<!--
  Small multiples: the same plot split by a category, one `SmallMultiple` panel each in its slot,
  in a grid that fits as many panels at least 20rem wide as its column holds, and one a row on a
  phone. The panels are compared by eye, so give every Plot in them the same `y-domain`, and the
  same x axis: the y axis widens to each plot's values, so a domain that holds every panel's values
  gives every panel the same ticks. `extent()`, in shared/values.ts, works one out from them all.
  Up to about a dozen panels compare well by eye: group more, or keep the ones that matter.

  It lays out the page's own content and needs no JavaScript: in an Astro page it gets no
  `client:` directive. A screen reader reads it as a group, named by `label`. `class`, `style` and
  other attributes go on the outer div.

  @example
  <SmallMultiples label="Monthly rainfall by decade">
    <SmallMultiple label="1990s">
      <Plot label="Monthly rainfall, 1990s" :y-domain="[0, 120]" unit="mm"><PlotLine :values="nineties" /></Plot>
    </SmallMultiple>
    <SmallMultiple label="2000s">
      <Plot label="Monthly rainfall, 2000s" :y-domain="[0, 120]" unit="mm"><PlotLine :values="noughties" /></Plot>
    </SmallMultiple>
  </SmallMultiples>
-->
<script setup lang="ts">
interface Props {
  /** What the panels show together, as the group's accessible name. */
  label: string
}

const { label } = defineProps<Props>()
</script>

<template>
  <div class="rkui-plot-small-multiples" role="group" :aria-label="label">
    <slot />
  </div>
</template>
