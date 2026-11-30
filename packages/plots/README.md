# rkui-plots

Toon-style plots and diagrams for [rkui](https://www.robertcking.com/rkui/), as Vue components
for Vue and Astro pages. Docs and demos: https://www.robertcking.com/rkui/plots/.

```sh
npm install @oneonefour/rkui @oneonefour/rkui-plots vue
```

Load rkui's styles, then the plots' styles:

```js
import '@oneonefour/rkui/styles.css'
import '@oneonefour/rkui-plots/styles.css'
```

## What it holds

- **Plots:** `Plot`, with the layers `PlotLine`, `PlotBand`, `PlotFan`, `PlotMarker`,
  `PlotWhisker`, `PlotColumns`, `PlotArea`, `PlotPoints` and `PlotHistogram`, `PlotNote` for a
  note on the plot, and `PlotReadout` for a keyboard and pointer readout of each step
- **Shares:** `Pie` with `PieSlice`, a pie or a donut
- **Cells:** `Heatmap`, `CellGrid`
- **Small:** `Sparkline`, `SmallMultiples` with `SmallMultiple`
- **Rows:** `ValueRows` with `ValueRow`
- **Diagrams:** `FlowChart` with `FlowNode`, `Network` with `NetworkLayer`, `Graph` with
  `GraphNode` and `GraphEdge`
- **Keys:** `ColorScale` with `ScaleStep` and `ScaleDot`

`PieSlice`, `PlotColumns`, `PlotArea`, `PlotHistogram` and `ScaleStep` take a `pattern`, `hatch`, `cross` or
`dots`: stripes over the fill, so marks stay apart without colour.

Each is described, with demos, at https://www.robertcking.com/rkui/plots/.
