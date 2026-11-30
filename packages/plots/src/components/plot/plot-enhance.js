// Plays each plot's entrance once, the first time the plot is seen (plot-motion.css): once its top
// is a third of the way up the window, or, near the end of the page, once it is wholly in view
// (rkui's first-seen.js). A plot it finds out of view is marked "waiting", and when it is seen
// "arrived", then "done" once its marks are in, so marks a widget adds later, or a drawing of
// another size shown later, just show. A plot already in view waits and plays too if the page
// carries rkui's table-init.js mark, which has kept it waiting; without the mark it may have shown
// already, so it is left as it is. Plots a Vue app adds later are handled the same way. Under
// reduced motion it does nothing, and every plot just shows.
import { whenFirstSeen } from '@oneonefour/rkui/shared/first-seen.js'

/**
 * Plays a plot's entrance, and marks it done when every mark is in. Only the entrance's own
 * animations count, not a readout's glide or anything else moving in the plot.
 * @param {HTMLElement} plot
 */
function arrive(plot) {
  plot.dataset.rkuiEntrance = 'arrived'
  const marks = plot
    .getAnimations({ subtree: true })
    .filter((animation) => animation.animationName?.startsWith('rkui-plot-in-'))
    .map((animation) => animation.finished)
  Promise.allSettled(marks).then(() => {
    plot.dataset.rkuiEntrance = 'done'
  })
}

whenFirstSeen('.rkui-plot', 'data-rkui-plot-watched', arrive)
