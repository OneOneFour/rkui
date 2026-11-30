# rkui design language

What rkui looks like and how it behaves. Read it before adding a token, a component or a variant.
Usage and markup live in each file's header comment. When and why each rule was chosen, and the
questions still open, are in [DECISIONS.md](DECISIONS.md). The PowerPoint template has its own
notes in [pptx/README.md](../pptx/README.md).

## 1. Principles

**The look.** Flat, saturated fills on a cream page (deep night blue in dark mode), slab-serif
headings over a friendly sans, and "toon" edges: interactive things get a 2px ink outline and a
hard, unblurred offset shadow that falls away from one light, which the reader can turn. Clickable
things *pop*: they lift on hover and sink into their shadow on press. Labels on bright fills are
ink, not white. It draws on neo-brutalist graphics
([NN/G](https://www.nngroup.com/articles/neobrutalism/)) and replaces soft grey shadows.

**Non-negotiables.**
- **Colours only from tokens**, with semantic names (`--rkui-surface`, `--rkui-fg`, `--rkui-section`), so dark
  mode and palettes are token swaps. Mixes are `color-mix()` of tokens, named in the token files
  when they repeat (§2.5). A recipe that mixes a per-element value may stay in its component.
- **Text on bright fills is ink**, because white fails contrast on yellow and the other bright
  hues. White only on navy, and in light mode on `--rkui-coral-solid` and grape. Bright hues are never
  small text on the page: use the `-deep` step.
- **Every interactive thing has the 2px outline and the pop**, from one shared rule set
  (`src/interactive.css`), never per component. Static panels (callouts, code,
  equations) have no outline; text inputs are outlined but flat. A static card is outlined but
  never lifts (§4.1).
- **Hard shadows only:** zero blur, opaque, offsets always from `--rkui-shadow-dx`/`--rkui-shadow-dy`.
- **Focus is the tangerine highlighter band** hugging the outline, shadow off. Never removed.
- **Things move but never turn.** A shadowed thing only translates; parts that turn carry no
  shadow.
- **Discrete steps, never gradients.** No blur, glow or bevel, in illustrations, charts,
  third-party widgets and the PowerPoint template too. The one exception is the page behind an
  open Alert, which is blurred.
- **WCAG AA:** every pair, both themes, every palette, checked by hand on the docs page's Colours
  section. Code text gets AAA (7:1).
- **Reduced motion:** nothing moves, shadows still change. **Forced colours:** meaning survives in
  system colours. Motion is never the only signal.
- **Platform first.** Native elements styled with CSS; JavaScript only enhances, and every
  component is usable without it.
- **Options, not one-offs.** An alternative look is an opt-in modifier class beside the default.
  Options still being compared are lettered A, B, C, as on the docs site.
- **Library boundary:** no site copy, no section names, no imports from a site; themed only through
  tokens. A site maps its own hues onto `--rkui-section`.

## 2. Tokens

All in `src/tokens/` (`colors.css`, `palettes.css`, `space.css`, `motion.css`, `shadows.css`,
`shadow-color.css`, `fallback.css`) unless noted. Colours are `light-dark(<light>, <dark>)` pairs.

### 2.1 Neutrals, lines and focus

| Token | Light | Dark | Use |
|---|---|---|---|
| `--rkui-surface` | `#f7f3e5` | `#1a1f2b` | page (cream palette) |
| `--rkui-raised` | `#fffaf0` | `#232a39` | linked cards, chips, tracks, unfilled press |
| `--rkui-fg` | `#1d232f` | `#f2eee2` | body text |
| `--rkui-muted` | `#5b6070` | `#a3a8b6` | captions, meta |
| `--rkui-line` | `#1d232f` | `#05070b` | outlines and hard shadows |
| `--rkui-line-unfilled` | = `--rkui-fg` | = `--rkui-fg` (= `--rkui-line` with the dark highlight) | outlines of things with no fill |
| `--rkui-ink` | `#1d232f` | `#1d232f` | ink, same in both themes |
| `--rkui-on-ink`, `--rkui-glint` | `#f7f3e5` | `#f2eee2` | text on ink; highlights on fills |
| `--rkui-shadow-lit` | = `--rkui-line` | `#6e7891` | colour shadow: shadow of things without a colour of their own |
| `--rkui-focus` / `--rkui-focus-alt` | `--rkui-tangerine` / `--rkui-yellow` | same | focus band; where tangerine surrounds it |

### 2.2 Hues

Fills stay vivid in both themes. Every hue has `-deep` (text and links on the page) and `-tint`
(panels carrying `--rkui-fg` text); tints flip to dark versions in dark mode so panels don't glare.
The auxiliary hues come in vivid and pale pairs, grape and lilac, tangerine and apricot, and each
has its own steps. A pale hue's fill is also its light tint and its dark deep, as sky's is; the
vivid partner's tint is a stronger wash than the pale fill.

| Hue | Fill (light / dark) | `-deep` | `-tint` | Label |
|---|---|---|---|---|
| navy | `#2c4d6e` / `#4a78ad` | `#2c4d6e` / `#8fb3e0` | `#c7d5e6` / `#25364f` | `--rkui-on-navy` `#ffffff` |
| teal | `#2ea6b1` / `#3bb4bf` | `#176f78` / `#6fcfd7` | `#a6dfe3` / `#173f44` | `--rkui-on-fill` (ink) |
| coral | `#de4d45` / `#e8625a` | `#c8322a` / `#f08a83` | `#f6c1bb` / `#4d2623` | `--rkui-on-coral`, on `--rkui-coral-solid` |
| yellow | `#f4bc38` | `#856000` / `#f7d27a` | `#fbdf94` / `#4a3e18` | `--rkui-on-fill` |
| green | `#7bba3d` / `#86c44a` | `#3a7016` / `#a3d977` | `#c8e5a8` / `#2a4220` | `--rkui-on-fill` |
| sky | `#8fd3f7` | `#216b9a` / `#8fd3f7` | `#8fd3f7` / `#1e3a50` | `--rkui-on-fill` |
| grape | `#7b4fc9` / `#a584e6` | `#7b4fc9` / `#b89cf0` | `#c8b2ff` / `#4a306b` | `--rkui-on-grape` |
| lilac | `#d4c4f5` | `#685796` / `#d4c4f5` | `#d4c4f5` / `#342c55` | `--rkui-on-fill` |
| tangerine | `#f58a2a` / `#f5923a` | `#a14c0a` / `#f8a65c` | `#feb98f` / `#603714` | `--rkui-on-fill` |
| apricot | `#ffd2a6` | `#7f512d` / `#ffd2a6` | `#ffd2a6` / `#4a3324` | `--rkui-on-fill` |

- `--rkui-on-fill` = `--rkui-ink`. `--rkui-on-coral` and `--rkui-on-grape` are `#ffffff` in light mode, ink in dark.
- **`--rkui-coral-solid`** = `--rkui-coral-deep` light, `--rkui-coral` dark: coral for fills with small text.
  Bright `--rkui-coral` under white passes only as large text, so it is for display blocks and bands.
  Coral is the only hue with a `-solid` step.
- **`--rkui-coral-deep` `#c8322a`** is 4.79:1 as text on cream and 5.32:1 under white.
- **Auxiliary colours** are grape (interactive accents, code and maths highlights), lilac (widget
  frames, equation pills), tangerine (warnings, work in progress, focus) and apricot (`<mark>`,
  callouts, the `:target` flash). They can mark a section like any core hue. Every component that
  takes a `hue` takes them too.
- **Recolouring a component:** every component with a colour takes it in one prop, `hue`: a
  palette hue's name, which brings its label, `-tint` and dark-mode values, or a hex code for a
  colour outside the palette. A hex code is one colour in both themes, with no dark-mode value and no
  `-deep` step; its label and tint are worked out from it (§2.5), and its contrast is the author's
  to check. `hueVars()` in `src/shared/hues.ts` turns either into the component's custom
  properties. On a plain HTML page a hue is a modifier class, and any other colour is the custom
  properties the component's stylesheet names.
- **In JavaScript:** `import { colors } from '@oneonefour/rkui/colors.js'` gives every colour token
  that is a plain hex, light and dark (`colors.tealDeep.dark`). The build reads it from the token
  files (`build/colors.js`), so there is no second copy to drift.

### 2.3 Roles and code

| Token | Value | Use |
|---|---|---|
| `--rkui-selected` / `--rkui-on-selected` | `--rkui-yellow` / `--rkui-on-fill` | checked and selected controls |
| `--rkui-selected-tint` | `--rkui-yellow-tint` | the selected option's surroundings |
| `--rkui-section` / `--rkui-on-section` | unset; uses fall back to `--rkui-ink` / `--rkui-on-ink` | the site's section-hue hook |
| `--rkui-note-<hue>` | tint light, vivid fill dark | sticky notes (every hue but navy and teal); sky, lilac and apricot are their fill in both themes |
| `--rkui-note-tape` | `--rkui-glint` 60% | sticky-note tape |
| `--rkui-icon-fill-neutral` | `currentColor` 20% | quiet default fill for interface icons |
| `--rkui-panel` / `--rkui-panel-tab` | set by the page palette (§2.6) | code blocks, quotes, shaded static cards, the equation panel, inline code; the tab is the editor-tab strip and a nested quote |

Syntax colours are deep steps: keyword `--rkui-navy-deep`, function `--rkui-teal-deep`, string
`--rkui-green-deep`, number `--rkui-tangerine-deep`, comment `--rkui-muted`, through Shiki's `css-variables`
theme. The language label is `--rkui-code-lang-color` (default `--rkui-muted`). The caption's mark
comes from the site (the `logo` slot), else Phosphor's file-type icon for the language, else the
file extension as grey text. Code sits on the page palette's panel.

### 2.4 Spacing and shape

`--rkui-space-1…8`: 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4rem. `--rkui-radius` 10px (buttons, cards, panels);
`--rkui-radius-pill` 999px (chips, toggles, tracks). `--rkui-outline-width` 2px. `--rkui-focus-width` 6px,
`--rkui-focus-offset` 0.

### 2.5 Shading

Repeated mixes are named, so the docs page can show them:
- `--rkui-stripe`: `--rkui-line` at 25% over whatever it crosses. Progress stripes, illustration hatching,
  fill patterns, the line above a drawer's handle, the table's rules in light mode.
- **Fill patterns,** so surfaces stay apart without colour: `hatch`, the progress bar's 45°
  stripes on a 1rem tile; `cross`, the same stripes both ways, each half as wide; `dots`, 6px dots
  on the stripes' 45° grid (`pattern.css`).
  - In HTML the classes `rkui-pattern-hatch`, `-cross` and `-dots` lay the pattern over an
    element's background colour, on any element. Card, StickyNote, Callout, Alert, Button, Badge
    and Chip take `pattern`, which lays it over the whole surface; an alert's band carries it too.
    Progress takes `pattern` for its fill, hatch when left out.
  - The stripes are `--rkui-pattern-ink`, set on the patterned element: `--rkui-stripe` on fills
    and surfaces that carry ink or `--rkui-fg` text. On a fill that carries light text (navy in
    both themes, coral and grape in light mode, a dark hex) they are that text colour at 25%
    (`patternInk()`). A checked chip's and an alert band's stripes are their text colour at 25%,
    whatever the hue.
  - In SVG each pattern is a mask (`FillPatterns`) over a copy of the shape, filled with the
    stripes' colour, so the colour follows the shape; the shape's outline is drawn again over its
    stripes.
  - The stripes never move across their surface, but scale with it while it pops or grows in. The
    one exception is an indeterminate progress bar, whose pattern rolls along it one tile a loop.
- `--rkui-recess-shade`: `color-mix(in srgb, var(--rkui-recess-floor), var(--rkui-line) 60%)`, opaque;
  the inset's grey step (§2.7). The component sets `--rkui-recess-floor` to its fill: `--rkui-panel`
  for a code block, `--rkui-folder-back` for a drawer's tray (its hue's tint with `hue`) and an
  inset card. Declared on `*`, so each recess mixes its own.
- `--rkui-shade`: `color-mix(in oklab, var(--rkui-shade-of) 75%, var(--rkui-line))`; set `--rkui-shade-of` to a fill.
  The sticky-note fold and every colour-mode extrusion. Declared on `*`, so each element mixes its
  own.
- `--rkui-folder-back`: the page 8% towards `--rkui-line`, behind unselected folder tabs, in a
  drawer's tray and an inset card.
- A hex code's label: `--rkui-on-fill` (ink), unless `--rkui-on-ink` has more contrast on it in
  both themes, worked out from the hex's WCAG luminance (`hueVars()`). It is the better of the
  two, not always AA: a mid-tone can fall short with both.
- A hex code's tint: `light-dark(color-mix(in srgb, <hex> 35%, var(--rkui-raised)),
  color-mix(in srgb, <hex> 25%, var(--rkui-raised)))`. Pale enough in light mode, and dark enough
  in dark mode, to carry `--rkui-fg` at AA whatever the hex.
- A hex code's colour-mode shadow is its `--rkui-shade`, as a hue's is. A dark hex's shade can
  be too close to the dark page to read, as navy's is; navy's is switched off, a hex's isn't.
- The table's lines (`table.css`), over the paper. The sheet's rules are `--rkui-stripe` in light
  mode and `--rkui-line-unfilled` at 40% in dark mode. The ledger's rules are `--rkui-sky-deep` at
  45% (50% dark) and its margin rule `--rkui-coral` at 70% (85% dark), like a notebook's blue rules
  and red margin.
- The ledger's shaded rows (`table.css`): `--rkui-raised` 5% towards `--rkui-line`, in oklab.
- `--rkui-illustration-red-shade` (80% to ink) and `--rkui-wave-line` (60% to `--rkui-line`) keep their own
  mixes, though each is close to a `--rkui-shade`.

### 2.6 Page palettes: `data-palette`

Cream is the default. Slate (cool grey) and greige (warm grey) are opt-ins on `<html>` or any
container, and `"cream"` switches back inside one.

| Palette (light / dark) | `--rkui-surface` | `--rkui-raised` | `--rkui-panel` | `--rkui-panel-tab` |
|---|---|---|---|---|
| cream | `#f7f3e5` / `#1a1f2b` | `#fffaf0` / `#232a39` | `#f0ead7` / `#272e3e` | `#e6dfc8` / `#2d3548` |
| slate | `#f1f3f8` / `#1f232b` | `#f9fafc` / `#282d37` | `#e7ebf3` / `#2c323d` | `#dbe0ea` / `#333946` |
| greige | `#f2f1ee` / `#252420` | `#faf9f8` / `#302e29` | `#eae7e2` / `#35332e` | `#e0dcd6` / `#3d3a34` |

- Only the page colours and the panel change. The slate and greige pages come from their panels
  (light page 60% panel, 40% white; raised 25% panel; dark page 70% panel, 30% black; raised 90%
  panel).
- The panel is one step from its page, with the page's hue and a little more chroma: in OKLCH
  about 0.027 darker in light mode and 0.06 lighter in dark. The tab is the next step (about 0.033
  darker, 0.028 lighter). Cream's panel is built the same way from the cream page, so it reads as
  a panel without turning grey. Each panel is the same contrast from its page in every palette
  (about 1.08:1 light, 1.22:1 dark).
- There is one panel, the palette's: a container with `data-palette` switches it with the page
  colours.
- **A token that mixes `--rkui-surface` must be redeclared on `[data-palette]`**, because a custom
  property resolves its `var()`s where it is declared: today `--rkui-folder-back`. rkui-plots'
  `--rkui-plot-div-mid` and its shading recipes (§9) are declared on `*` instead, which covers it.

### 2.7 Shadows, press and lift

Built on every element (`*`) from the light (`--rkui-shadow-dx`/`-dy`), the depth (`--rkui-shadow-depth`) and
the shadow colours (`--rkui-shadow-color`, `--rkui-shadow-edge`). Declared once on `:root` they would freeze,
and depth, light, shadow and highlight couldn't change inside a container.

| Token | Normal | Deep |
|---|---|---|
| `--rkui-shadow-offset` (resting) | 4px | 6px |
| `--rkui-shadow-offset-hover` | 6px | 9px |
| `--rkui-shadow-offset-pressed` | 2px | 3px |
| `--rkui-press-offset` (move on press) | 2px | 3px |
| `--rkui-lift-offset` (rise on hover) | 1px | 1.5px |
| `--rkui-depth-gap-scale` (gaps between raised neighbours) | 1 | 1.25 |
| `--rkui-recess-step` (each of the inset's two steps) | 3px | 4.5px |

- **The recipe:** two layers, the shadow in `--rkui-shadow-color` at the offset, and the same widened by
  `--rkui-outline-width` in `--rkui-shadow-edge`. `--rkui-shadow`, `--rkui-shadow-hover`, `--rkui-shadow-pressed` all follow
  it; each offset has `-x`/`-y` forms.
- **Press equals rest:** press move + pressed shadow = resting shadow (2 + 2 = 4), so the outer edge
  stays put.
- `--rkui-shadow-inset`: pressed offset in `--rkui-line`, near-black in both themes.
- `--rkui-shadow-recess`: the inset, one for code blocks, drawer trays and inset cards. Two hard
  steps inside the sides towards the light, `--rkui-recess-step` each (3px, 4.5px deep): first
  `--rkui-shadow-color`, then `--rkui-recess-shade`, with `--rkui-shadow-edge` one outline width
  past them. It follows the light, the depth and `data-shadow` as raised shadows do: in dark mode a
  cream rim with `outline`, none with `block`, and with `color` the first step is
  `--rkui-shadow-lit`, or the element's own extrusion. In light mode it is ink, then grey. The
  code block's editor look is flat.

### 2.8 Modes

Attributes on `<html>` or any container (depth also on one element); each has a value that
switches back inside it. `rkui({ settings })` writes fixed ones on every page's `<html>` as it
renders; an attribute the layout already wrote wins.

| Mode | Attribute | Values | Mechanism |
|---|---|---|---|
| Theme | `data-theme` on `<html>` | `light`, `dark`, none = system | sets `color-scheme`; any container can set `color-scheme` itself |
| Palette | `data-palette` | `cream`, `slate`, `greige` | redeclares page colours and their mixes |
| Shadow | `data-shadow` | `outline`, `block`, `color` | dark mode only. `tokens/shadows.css`: the rim (`--rkui-shadow-rim`, unset for `outline` and `color`, transparent for `block`); `tokens/shadow-color.css`: `@scope` from `color` to `outline` or `block` |
| Highlight | `data-highlight` | `cream`, `dark` | dark mode only. `tokens/colors.css`: `--rkui-line-unfilled` is `--rkui-fg` or `--rkui-line` |
| Depth | `data-depth` | `normal`, `deep` | `--rkui-shadow-depth` 1 or 1.5 |
| Light | `--rkui-light-angle` | an angle, default `315deg` | `--rkui-shadow-dx`/`-dy` from its `sin()` and `cos()` on every element; 1, 1 without CSS trigonometry |
| Scroll dots | `data-rkui-dots`; a component's `dots` writes it on its outer element | `plain`, `pill` | `@scope` from `pill` to `plain` (`overflow.css`); both keep the narrow gutters (wider without `anchor-scope`), and the pill draws over the content's edge |

- **Theme:** `:root` is `color-scheme: light dark`. Tokens stay unregistered, because `@property`
  breaks `light-dark()`. The choice is stored under `rkui-theme`, shared by every site on the domain,
  and applied before first paint by `src/head-scripts/settings-init.js`, a classic script inlined in
  `<head>` (a module runs too late and flashes). `<rkui-theme-toggle>` is Light / Dark / System, with
  icons and words (or icons only, `icon-only`), and syncs tabs and sites.
- **No `light-dark()`** (browsers before mid-2024): `tokens/fallback.css` gives the light theme on
  cream everywhere, palettes included. Checked by hand. One gap: a `hue` given as a hex code sets
  its tint inline with `light-dark()` (`hueVars()`), which the fallback can't reach, so there a
  tinted panel loses its fill and its text sits on the page behind it.
- **Light:** the angle names where light comes from, clockwise from 12. The default 315° (top left)
  gives dx = dy = 1: shadows fall down-right. `LightDirection`
  (`src/components/light-direction/LightDirection.vue`, `<rkui-light-direction>` on a plain page)
  sets it from a compass, a whole ring the sun is dragged round, wrapping past 0, with a block in
  the middle casting the page's shadow, over an invisible range. Or it follows the sun (rises left
  at 6:00, overhead at noon, sets right at 18:00, default at night). Every LightDirection on a page
  shares one clock switch.
- A reader's choices are stored under `rkui-theme`, `rkui-palette`, `rkui-shadow`, `rkui-highlight`,
  `rkui-dots` and `rkui-light` through `@oneonefour/rkui/settings` (`src/shared/settings.js`), the
  public API that `ThemeToggle`, `LightDirection` and a site's own controls use.
  `settings-init.js` puts back only the ones the site lists as switchable.

## 3. Typography and maths

### 3.1 Fonts

| Role | Family | Token | Licence |
|---|---|---|---|
| Headings | Roboto Slab, weight 800 | `--rkui-font-display` | Apache-2.0 |
| Body and UI | Xmind | `--rkui-font-body` | OFL |
| Code, readouts | JetBrains Mono, ligatures on | `--rkui-font-mono` | OFL |

- Both main families have Greek and are variable. Slab headings give character; one sans for prose
  and widgets keeps them in one voice. Roboto Slab has no italics, so it never sets body text,
  except a quote (`.rkui-quote`, weight 400), which the serif sets apart from the prose around it.
  A sidebar may set its links in it too (`slab`), for a site's own nav.
- **Self-hosted and vendored.** Xmind isn't on Fontsource, plain files also suit vanilla sites, and
  pinning guards against changes to a very new font.
- Each family is split by `unicode-range` into latin, greek and a maths-symbols subset
  (≈ ≠ ≤ ≥ ∞ ∂ ∑ ∫ √), so "β ≈ 0.3" has no fallback seam; ← → and ∝ fall back. Woff2 files are
  never inlined into CSS. Licences ship beside the fonts.

### 3.2 Scale

Ratio **1.3**; `--rkui-step-0` = 1rem; h1–h4 use steps 4 to 1. **`--rkui-step--1` is fixed at 0.8rem**,
because 1 ÷ 1.3 (12.3px) is too small. Line height 1.6 body, 1.2 headings; `rem` everywhere.

### 3.3 Maths

KaTeX renders on the server when the page is built; there is no runtime maths JavaScript.
`Equation` (display maths) and `Maths` (inline) take the TeX in a `tex` attribute, which MDX leaves
as it is. In MDX, rkui's Astro integration also turns `$…$` into `Maths` and `$$…$$` into
`Equation`. KaTeX is an optional peer dependency, installed by the sites that use them, and a TeX
error stops the build.
- `.katex` is 1.15em (`--rkui-maths-scale`), where KaTeX's italic x-height matches Xmind's (KaTeX's
  default is 1.21em). Load KaTeX's stylesheet before rkui's. The size is still open (DECISIONS).
- **Numbering:** `\tag{n}`, written by hand. A tag on each `align` row numbers each row; one tag
  after an `aligned` or `gathered` display numbers the block once.
- **Equation references:** `EquationReference` links to an equation's `id` (`to`) and writes its
  number (`number`). An equation it links to is written as a tag, `<Equation id="…" tex="…" />`,
  since dollars can't carry an `id`.
  - In prose it is an `.rkui-eqref` pill; its brackets stay in spans, so it reads "(n)" without
    CSS.
  - With `long` it is the long pill, for a reference that leads a sentence: the `function` icon
    and "Equation (n)".
  - Inside larger maths it is KaTeX's own `\href{#…}{(n)}`, unstyled: KaTeX puts the next
    operator's spacing inside the link, so a pill would be lopsided.
- **Pills:** vivid `--rkui-lilac` with ink text in both themes, because the dark lilac tint is too close
  to the dark page.
- **Wrappers:** `.rkui-equation` bare (default), `--panel` (the palette's panel), `--rule` (a grape rule down the
  left), `--key` (raised dashed panel on `--rkui-yellow-tint`, for a key result). `\boxed` keeps a
  thicker toon border. Wrappers are scroll regions for wide equations.
- **Colour-coded terms:** `rkui-maths-<hue>` always puts the hue's tint behind `--rkui-fg` text, never
  coloured text.
- A reference jump scrolls smoothly (off under reduced motion) and the target flashes
  `--rkui-apricot-tint`. KaTeX's `trust` allows only `#` links (`\href`) and `rkui-maths-*` classes
  (`\htmlClass`, behind `\teal{…}`-style macros).

## 4. The toon treatment

### 4.1 Outline and shadow

- 2px `--rkui-line` on interactive things (buttons, chips, linked cards, checkboxes, switches, thumbs,
  tiles). Things with no fill use `--rkui-line-unfilled` so the edge shows in dark mode (§10).
- Dashed outlines mean "a group", not a control: widget frame, file drop panel, pending panel, key
  equation.
- Hard shadow at 4px, zero blur, away from the light: the single biggest toon signal. One light
  drives every shadow and pop; glints sit opposite. A shape a box shadow can't follow (a
  tooltip's tail, an illustration's parts, each an SVG in an HTML box) uses `drop-shadow()` from
  the same tokens, plus a second in `--rkui-shadow-edge`. Plots and diagrams draw it as copies of
  the shape instead, the shadow at the offset on a copy widened by the outline in
  `--rkui-shadow-edge`, because Safari draws no `drop-shadow()` on SVG shapes.
- A static card never lifts, and needs an edge so it doesn't vanish on the raised surface: by
  default the folder sheet's `--rkui-line-unfilled` outline. Three other edges are options: that
  outline and the hard shadow (`raised`), a `--rkui-panel` fill like the quote and the code panel
  (`shaded`), or pushed in like a drawer's tray (`inset`: `--rkui-folder-back` with
  `--rkui-shadow-recess`).
- Insets press a panel into the page with the same two steps, 6px in all (§2.7): code blocks,
  drawer trays and inset cards. The steps are hard, like the raised shadow, never a blur.

### 4.2 Dark-mode shadows and highlight

A near-black shadow is hard to see on night blue, so dark mode has two settings, each on `<html>`
or any container. Light mode is the same in every combination.

**Shadow** (`data-shadow`) sets how the hard shadow is drawn:
- **Outline is the default** (`outline`): the near-black shadow sits on a copy widened by the
  outline in `--rkui-shadow-edge`: a cream rim (`--rkui-fg`) whatever the highlight, transparent
  in light mode.
- **Block** (`block`): the near-black shadow with no rim, sitting straight on the page, as in the
  first mockup.
- **Colour** (`color`): in dark mode a raised thing with a colour of its own casts `--rkui-shade`
  of that colour, with no rim. The colour is its fill, or the colour it shows on a neutral body.
  - Fills: buttons, checked checkboxes, radios and switches, the range thumb, the file button,
    colour tiles, badges (a table's stickers too), the three-dot spinners, the blind's pull, the
    scroll and sidebar pills, sticky notes, the clock's hour tag, the light direction's sun, diagram nodes with a `hue`, the plots' columns and pie slices.
  - Colours on a neutral body: the ring spinner and the flask take their fill (`hue`), the knob and
    arc dials `--rkui-selected` (the notch, the thumb), the alert and the table their band's hue
    (a table's lifted row too), the search bar its button's yellow.
  - Tints take the solid colour of their tint, since a tint's own shade sits too close to the
    page: a tinted folder's sheet and selected tab and a sidebar's current page take
    `--rkui-selected`, the key equation's panel `--rkui-yellow`, a tinted badge its hue, and a
    coloured drawer or blind (`hue`) its hue: the overlay or side drawer, the roller, screen,
    hem and pull, and the first step of the tray's inset.
  - A linked or raised card casts the shade of its `hue`, such as a colour from its image; without
    one it casts `--rkui-shadow-lit`. The hue changes nothing with the other shadows.
  - Checked chips, section buttons and a table with no `hue` take `--rkui-section` where it is set.
  - A page's own filled element joins in by setting `--rkui-shade-of` to its fill and
    `--rkui-extrusion: var(--rkui-shade)`, as the motion page's blocks do.
  - These cast `--rkui-shadow-lit`:
    - navy buttons and badges, and chips and section buttons on the default ink: their darkened
      fills sit too close to the page;
    - neutral things with no colour of their own: the page, panels, plain cards, popups and
      tooltips, the untinted folder, inputs, unchecked controls and tiles, the drawer and the
      blind's roller and screen with no `hue`, the top bar, the sidebar's card, folders and deck
      keys, the light direction's block;
    - things with more than one colour: the clock face (day and night), the logo;
    - the custom colour tile and the colour input, whose colour CSS can't read.
  - An element's extrusion is its own (`--rkui-extrusion` doesn't inherit), so the controls on a
    sticky note cast their own shadows, not the note's.
  - Without `@scope` or `light-dark()`, browsers draw the outline shadow.

**Highlight** (`data-highlight`) sets the colour of the outlines on things with no fill (`--rkui-line-unfilled`: inputs, chips, tiles, folder tabs, unchecked
controls):
- **Cream is the default** (`cream`): `--rkui-fg`, so those edges show on the dark page.
- **Dark** (`dark`): the near-black `--rkui-line`, like the mockup's Surface card. Those edges are
  hard to see on the dark page; that is accepted. The outline shadow's rim stays cream.

### 4.3 Depth

`data-depth="deep"` makes every shadow, inset and pop 1.5× deeper. Use it only where a page asks
for it explicitly; there is no page-wide switch. It combines with every mode, palette, theme and
light.

### 4.4 The pop

Defined once in `interactive.css` for every clickable component. **Hover** (only under
`(hover: hover)`) lifts by `--rkui-lift-offset` towards the light and grows the shadow; **press** moves
by `--rkui-press-offset` onto `--rkui-shadow-pressed`. 120ms, plain `ease`, no springy overshoot. Only
clickable things lift and sink (whether this stays is open: DECISIONS), with two opt-in exceptions:
a Table's `lift` option, where the hovered row lifts though it isn't clickable, and a StickyNote's
`animated` option, where the fold lifts on hover on a note that isn't a link. A Logo with no link
doesn't lift: it plays its motifs once on load, then while hovered. Something static shows
emphasis with its fill and a small pop in place (scale 1.08 on `--rkui-ease-snap`).

### 4.5 Pressed, checked and busy

- **The pressed state is the centred one.** Where a control rests in a frame or row, the layout
  places its pressed or checked pose, and the resting pose sits back towards the light:
  - range thumb: at rest one press offset off the track's centre, centred when pressed;
  - file button: at rest one press offset towards the light, centred in its frame when pressed;
  - ballot: the checked tile is centred on its row; a resting tile sits back by the shadow offset;
  - deck plate: centred on where a pushed-in key sits.
- **Pushed in:** a checked deck key goes in by the whole shadow offset, flush, no shadow; a checked
  (or current-page) tile the same, with `--rkui-shadow-inset`. Neither pops. Both land with the
  "kerchunk": a keyframe drives past the depth, then settles.
- **Pressed button:** a `toggle` that is on, or a button with `aria-pressed="true"`, is pushed in
  like a tile, with `--rkui-shadow-inset`, at the toggles' pace. Its fill doesn't change and it
  doesn't pop.
- **Selected folder tab:** joined to the sheet, no pop, takes the state at once so the press
  doesn't ease back across the join.
- **Checked fills:** `--rkui-selected` for checkboxes, radios, switches, segmented pills and tiles;
  `--rkui-section` for chips.
- **Busy button:** `aria-busy="true"` plus `aria-disabled="true"` (not `disabled`, so focus isn't
  lost). It keeps its resting shadow and doesn't pop.
- **Disabled:** opacity 0.45, no shadow, no pop, `cursor: not-allowed`.

### 4.6 Unfilled buttons

Discouraged: use a filled button wherever possible. An unfilled one sits flush with no resting
shadow. Pressed, it doesn't move: it fills with `--rkui-raised` (so the near-black inset shows in dark
mode) and takes `--rkui-shadow-inset`, and its label sinks by `--rkui-press-offset` through padding.

### 4.7 Focus

- **The highlighter:** a 6px tangerine outline hugging the ink outline, shadow off. Its 3:1 edge is
  against the outline (6.41:1 light, 8.69:1 dark); tangerine on cream alone is about 2.2:1.
- **Marker pen** for things with no outline (text links, a disclosure's summary): tangerine behind
  ink text, with a transparent outline that shows in forced colours.
- Where tangerine surrounds the element (tangerine buttons, apricot panels and notes, warnings) use
  `--rkui-focus: var(--rkui-focus-alt)`; such components set it themselves.
- Groups show the band on the group, never one option; chips, cards and tiles show it for the input
  inside. An outline-less pill (an equation reference) gets a ring for the band to hug.
- The band never animates.

### 4.8 Text fields

Outlined and flat at rest and on hover. Errors: `aria-invalid="true"`, a `--rkui-coral-deep` outline.
Hover cue: the background sinks to the page by default; `.rkui-hover-ring`, `.rkui-hover-underline` or
`.rkui-hover-none` on a field or any ancestor opts in to another.

## 5. Motion

**When.** Motion explains: it answers input, shows work under way, or shows how a change happens.
Never decoration.
- **Never moves:** readable text, layout, scroll position (smooth scrolling only for in-page jumps),
  the light, the outline width, the focus band. Accepted exceptions, each brief and in answer to
  the reader: a drawer's slam jolts its parent, text and all, by about 2px (DECISIONS,
  2026-11-08); a newly checked Segmented option and an opening Alert pop; a Range's value rides
  over its thumb; a plot readout's words ride with its crosshair as it steps; a Stat with
  `animate` counts up over 1.2s the first time it comes into view.
- **Never turns**, so shadows stay on the light's side. Parts that turn have no shadow: the spinner
  wedge, the dial's notch (the knob stays still), the clock hands, whose tags counter-turn. The
  orbit spinner's dots counter-turn too.

| | Input response | Ambient loop |
|---|---|---|
| Starts | on input, same frame; never on page load | by itself, while a state lasts |
| Length | `--rkui-duration-fast` 120ms (hover, press); `--rkui-duration-spring` 180ms (toggles, snapping); `--rkui-duration-slide` 320ms (travel, panels) | `--rkui-loop-quick` 0.6s (a hop); `--rkui-loop-short` 0.9s (small busy marks); `--rkui-loop-steady` 1.2s (a turn, a rolling wave); `--rkui-loop-medium` 1.8s (a circuit, the reduced-motion fade); `--rkui-loop-long` 2.4s (fills); `--rkui-loop-panel` 4s (diagrams) |
| Repeats | never | until the state ends or the reader pauses it |

**Easing.** Plain `ease` for input responses; `linear` for steady travel; `ease-out` up and
`ease-in` down for gravity; `ease-in-out` `alternate` for fills. `--rkui-ease-spring`
(`cubic-bezier(0.34, 1.56, 0.64, 1)`) recovers from a squash or press. `--rkui-ease-snap`
(`cubic-bezier(0.38, 1.35, 0.52, 1)`, about 4% overshoot, 90% there at 35% of the time) is a jump
to a new place or state with one visible overshoot. No other curves and no elastic easing, except
the ring spinner's wedge, which eases each half turn with its own mirrored pair of curves, and a
drawer's tray, which opens `ease-out` and closes `ease-in`.

**Toon phases.** Wind-up, go, overshoot, settle, with holds; a loop that steps between poses holds
for a third or more of its cycle (steady travel, a turn or a rolling wave, never stops). A
sequence uses equal steps of 0.6–1s and ends on a held step.
- **Squash:** up to 1.3 × 0.7 on impact, 0.8–0.9 × 1.1–1.25 in flight, 0.95 × 1.05 to settle.
  Area within about 10%, pinned to the contact point.
- **Overshoot:** one swing only, from the snap curves or one keyframe past the target (10% at most).
  The drawer's slam and the blind's settle make their one swing with a delayed transition of a
  number instead (DECISIONS, 2026-11-08).

**Shadows while moving.** Offsets from `--rkui-shadow-dx`/`-dy`, never literal; lengths that go with a
shadow multiply by `--rkui-shadow-depth`.

**Stagger.** Neighbours start `--rkui-stagger` (0.15s) apart (the nth `calc(n * var(--rkui-stagger))`
after the first), in reading order or the order a cause travels. An entrance spreads over 0.6s at most; staggered loops
share one period.

**Entrances start** once the element's top is a third of the way up the window. One too near the
end of the page to rise that far starts once it is wholly in view (`src/shared/first-seen.js`).

**Third-party widgets and canvases.**
- Colour library marks with classes and tokens in CSS, so a theme change needs no redraw.
- On a canvas, resolve a token through a probe element inside the widget
  (`probe.style.color = 'var(--rkui-teal)'`, then read the computed colour). The raw property is
  `light-dark(…)` text.
- Redraw on `data-theme`/`data-palette` changes, system theme changes, light turns and
  reduced-motion changes. Turn off library tooltips and animations, or time them with the tokens.

**Reduced motion, forced colours, pausing.**
- Reduced motion: the tokens zero durations and press/lift offsets. State loops (spinners, loaders,
  progress bars, water, pending panels) become a fade (`rkui-spinner-fade`, `--rkui-loop-medium`);
  illustrative loops stop (this split is open: DECISIONS).
- Forced colours: `CanvasText` outlines, `Highlight` for lit parts, `Canvas` behind.
- Self-moving content over five seconds, other than a loader, gets a pause control (WCAG 2.2.2):
  the Motion component's Pause button. JS loops stop when paused, off-screen or hidden.

**Performance.** Animate `transform` and `opacity`; never layout in a loop; no permanent
`will-change`. The one exception: an indeterminate progress bar moves its stripes with
`background-position`, as a native progress bar has no part to transform. **At a join, move with inset offsets, not `translate`:** a `translate` transition
gets its own compositor layer, which snaps to whole pixels and can open a hairline seam.

## 6. Iconography

- **Phosphor duotone (MIT)** from the GitHub `raw/duotone/` sources, which keep the fill separate
  from the round-capped strokes. `build/icons.js` reads them from the `phosphor-raw` dev dependency,
  rewrites stroke → `currentColor` and fill → `var(--rkui-icon-fill, <default>)`, and writes them
  to `dist/icons/` (nothing generated is committed). The icon list and default fills are design
  data in `src/icons/icon-set.js`; the satellite is hand-adapted in `src/icons/sources/`.
  The npm and Iconify builds are pre-flattened (no adjustable
  stroke), so they aren't used. **Tabler (MIT)** fills gaps (the satellite).
- `--rkui-icon-stroke` is in the 256-unit viewBox: 21 at 24px (about 2px), 24 for `.rkui-icon--small`.
  Globes have `--rkui-icon-ocean`.
- Icons take their control's fill (buttons, chips, badges, segmented options). Unfilled buttons
  unset `--rkui-icon-fill`, so their icons keep their defaults.
- **Inline SVG or `<use>` only:** the hooks don't reach `<img>` or CSS backgrounds. Astro inlines
  via SVG imports; vanilla sites use `<use href="…/sprite.svg#name"/>` from a same-origin copy of
  `dist/icons/sprite.svg`.
  SVGO `preset-default` keeps the hooks. Don't use `astro-icon` (untested).
- Small glyphs drawn as CSS masks in `currentColor` (search, date pickers, carets, the brush) keep
  that fill in forced colours.
- **Brand marks are not in rkui:** trademarks live in each site (a code block's language logo
  arrives through its `logo` slot). They stay single flat black or
  white (brand rules forbid recolouring); the colour, outline and shadow go on the button. The
  one logo rkui holds is its own (`Logo`), drawn in the library's tokens.
- **Avoid:** Remix Icon (restrictive licence), Solar and Streamline (credit required), OpenMoji
  (share-alike), IconPark (archived).
- Custom drawing only for a few marks (DECISIONS lists the candidates).

## 7. Components

`src/index.css` imports the tokens, fonts, type, base and the colour shadow, then
every component, then `interactive.css` last so the shared states win. "Open" means the options are
built and the pick is in [DECISIONS.md](DECISIONS.md#open-decisions).

### 7.1 Actions and form controls

| Component | Class | Default and options |
|---|---|---|
| Button | `.rkui-button` (`--<hue>` for every hue, `--section`, `--small`) | filled; yellow by default |
| Toggle button | `.rkui-button` holding a checkbox (`toggle`), or `[aria-pressed]` | pushed in while on (§4.5) |
| Unfilled button | `.rkui-button--unfilled` | discouraged (§4.6) |
| Filling (busy) button | `.rkui-button[aria-busy]` + `.rkui-water` | |
| Field wrapper | `.rkui-field`, `.rkui-check` | |
| Text input, textarea | `.rkui-input` | hover cues opt-in (§4.8) |
| Select | `.rkui-select` | toon open list where `appearance: base-select` works, the browser's own elsewhere |
| Checkbox, radio, switch | `.rkui-checkbox`, `.rkui-radio`, `.rkui-switch` | |
| Range | `.rkui-range`, `.rkui-range-control`, `.rkui-range-thumb`, `.rkui-range-popup` | value shown in the thumb (`--thumb`) or a popup (raised, or `--flat`), all opt-in |
| Range ticks | `.rkui-range-scale` (`ticks`) | |
| Segmented | `.rkui-segmented`; `--deck`, `--plate` | deck keys opt-in; pill or deck open |
| Tiles | `.rkui-tiles`, `.rkui-tile` (`--compact`, `--vertical`) | |
| Colour picker | `.rkui-tile--color`, `--custom-color`, `.rkui-color-input`, `<rkui-color-picker>` | flair open (none, A `--brush`, B `--drops`, C `--stroke`) |
| Ballot | `.rkui-ballot` (`--mark-end`, `--overlap`, `--inside`, `--tight`) | layouts opt-in |
| File | A `.rkui-input[type=file]`, B `.rkui-file-drop` | open |
| Date and time | `.rkui-input[type=date…]` | |
| Search | A `.rkui-search`, B `.rkui-search-bar` | open |
| Number stepper | `<rkui-stepper>` `--split`, `--stacked` | open |
| Dial | `<rkui-dial>` A `--knob`, B `--arc`; `--ramp`, `--ramp-heat` | knob or arc open; ramp lighting open |
| Clock | `<rkui-clock>` | hour-hand length open |
| Light direction | `<rkui-light-direction>`, `.rkui-light-direction` | a compass: the sun dragged round a ring, a block casting the shadow |

### 7.2 Navigation, containers and feedback

| Component | Class | Default and options |
|---|---|---|
| Chips | `.rkui-chip`, `.rkui-chip-group` | checked takes `--rkui-section`, or inverts the page colours |
| Breadcrumbs | `.rkui-breadcrumbs` (chips; `--path`) | open |
| Pagination | `.rkui-pagination`; folder-tab version in `folder.css` | open |
| Folder tabs | `.rkui-folder` (`--tinted`) | bar above the tabs; flat scrollbar |
| Top bar | `.rkui-topbar--toast`, `--flush` | toast by default; flush for full-width headers |
| Top bar links | `.rkui-topbar-nav`, `.rkui-topbar-link` | at the start of the bar, controls at the end, on one row; links in `--rkui-fg`, bold (600), no underline until hovered, scrolling sideways when they don't fit; the current page (`aria-current="page"`, set by the page) looks like a checked chip, flat; under 35rem wide (the library's one viewport breakpoint) a second row of their own, opened at the current link (`topbar-nav-enhance.js`) |
| Popup | `.rkui-popup` (Popover API) | |
| Alert | `.rkui-alert` (modal `<dialog>`) | coral band; blurs the page behind, which stays still |
| Tooltip | `.rkui-tooltip`, `--flat` | toon by default; flat swaps the page's colours |
| Card | `.rkui-card`, `--link`; static `--outline`, `--raised`, `--shaded`, `--inset` | outline by default; content variants proposed (DECISIONS) |
| Stat | `.rkui-stat` (`--small`, `--animate`) | value in the display face at step 3 (step 2 small, or any `size`), in a hue's `-deep` shade with `hue` (`--rkui-stat-color`, `--rkui-stat-size`), muted note under it, a solid `trend` arrow in the value's colour; static by default; with `animate` (`--animate`) the number counts up on entering view over 1.2s (`--rkui-stat-count-duration`), then pops once, and rolls to each new value over about 0.3s (`--rkui-stat-change-duration`) with no pop |
| Callout | `.rkui-callout--note` (sky tint), `--warning` (apricot tint), `--error` (coral tint) | `role="note"` for every kind; a page announces one through its own live region |
| Disclosure | `.rkui-disclosure` (`<details>`) | closed; dashed rule above, summary in the link colour with a turning caret, body in the small step; no rule inside a callout |
| Sticky note | `.rkui-sticky-note` (hues, `--tilt`, `--tape`, `--pin`) | |
| Widget frame | `.rkui-widget-frame` (dashed, lilac tint) | |
| Figure | `.rkui-figure` | |
| Quote | `.rkui-quote` (panel, slab serif; `--italic`) | upright by default; `slant="italic"` slants it; one line, two steps larger; two lines, one step (`quote-enhance.js`); `--short` always two steps |
| Code block | `.rkui-code` (`--tab`) | inset panel by default |
| Drawer | `.rkui-drawer` (`<details>`), `--blind` (`--show-label`), `--top`, `--left`, `--right`, `--remote` (a `<div>` that a button's `popovertarget` opens), `--overlay` (hangs over the page beyond its parent, as `--left` and `--right` always do), `--hue` (`hue`: the tray or screen in the hue's tint, carrying `--rkui-fg`, with the inset's grey step mixed from it; the pull and the blind's hem in its solid fill); `.rkui-cabinet` | drawer by default, pulling out from the bottom |
| Equations | `.rkui-equation` (`--panel`, `--rule`, `--key`), `.rkui-eqref` | bare by default; §3.3 |
| Table | `.rkui-table` (`--ledger`, `--small`, `--messy`, `--still`, `--lift`) | sheet by default; sheet or ledger open |
| Scroll region | `.rkui-scroll`, `--bar` | dots plus a hover scrollbar by default; `--bar` always on; its colours (`--rkui-scroll-*`, `--rkui-pill-*`) pass down from wherever they are set; every other scrollbar takes the page's |
| Sidebar | `.rkui-sidebar` (`--card`, `--folders`, `--deck`, `--note`; `--slab`, `--selected-slab`, `--bold`, `--columns`), `.rkui-sidebar-link--hue` | plain by default; open |
| Header band | `.rkui-header-band` | takes `--rkui-section`; a prototype, open |
| Badge | `.rkui-badge` (`--tint`, hues, `--corner`, `--dot`); corner `--ring`, `--sticker` | corner edge open |
| Fill patterns | `.rkui-pattern-hatch`, `-cross`, `-dots` | none; `pattern` on Card, StickyNote, Callout, Alert, Button, Badge, Chip and Progress (§2.5) |
| Spinners | `.rkui-spinner` `--ring`, `--dots` (with `--squash`), `--water`, `--orbit`, `--triangle` | |
| Loader | `.rkui-loader--hop` | |
| Progress, meter | `.rkui-progress` (hatched, or a fill pattern's class), `--flat`; `.rkui-meter` | hatched by default; whether `--flat` stays is open |
| Water, pending | `.rkui-water`, `--rise`; `.rkui-pending` | a filling panel |
| Motion pause | `.rkui-motion` | |

### 7.3 Behaviour and distribution

- Custom elements, for plain HTML pages: each component with behaviour is also an element,
  registered from its own `.vue` file by a small `<name>-element.ts` beside it, with
  `defineElement()` (`src/shared/define-element.ts`):
  - `<rkui-clock>`, `<rkui-color-picker>`, `<rkui-dial>`, `<rkui-light-direction>`, `<rkui-range>`,
    `<rkui-stepper>` and `<rkui-theme-toggle>`;
  - `dist/rkui.js` bundles them, with the Vue runtime and the helper scripts.
- Helpers: `src/head-scripts/settings-init.js`, `src/head-scripts/table-init.js` (inlined beside it;
  tables and animated stats visible on load keep their values hidden until they play),
  `afterSlide()` in `src/shared/after-slide.js`, and the enhance scripts that `src/enhance.js`
  loads, such as `src/components/table/table-enhance.js` (plays each table's entrance the first
  time it is seen, in every browser).
- Plain CSS and JS, fonts by relative path, icons and sprite. There is no CDN, so pages make no
  third-party requests: plain-HTML sites copy a tagged release into `vendor/`.
- Layers: tokens → fonts and base → CSS classes → icons → Vue components → custom elements.
  Astro, MDX and Vue pages use the same `.vue` files; plain pages use the classes and the custom
  elements. An optional Astro integration (`rkui()`) renders fenced code and dollar maths in MDX
  with rkui's components.
- The prefix `rkui-` is fixed: it is in every consumer's markup and namespaces storage keys.

## 8. Illustration style

A flat cartoon style. Its tokens and `explode.css` are in the old styleguide
(`OneOneFour.github.io`, branch `redesign`); they can move into the library if the style is kept.

- **The pop look, with the UI's own fills.**
  - Fills aren't dimmed in dark mode.
  - Each assembly casts the resting shadow, handing over to its parts' shadows while apart.
  - No per-part keylines. A sticker outline, if any, goes round the whole drawing only (open:
    DECISIONS).
- **Palette:** `--rkui-illustration-red`, `-ochre`, `-steel`, `-navy` = `--rkui-coral`, `--rkui-yellow`,
  `--rkui-sky`, `--rkui-navy`. At most one more step each:
  - `-ochre-light` and `-steel-light`: 55% hue, the rest glint;
  - `-red-shade`: 80% red, the rest ink;
  - navy is never shaded.

  No `--rkui-surface`, so every palette gets the same drawing.
- **Outline:** 2.5px (`--rkui-illustration-outline`, 1.25 × the UI's) in `--rkui-line`, round joins and caps,
  non-scaling, outside each shape so overlaps outline as one. Ground lines use `--rkui-line-unfilled`.
- **Tones:** two per part, the fill plus one light *or* shade band. A third only where the form
  needs it, or hatching instead. Bands are flat, cut off at the outline.
- **Hatching:** the `hatch` fill pattern (§2.5), the progress bar's 45° `--rkui-stripe` stripes,
  as an SVG pattern, never animated.
- **Light:** drawn lit from the top left. Bands and hatching flip by quadrant to face the light (a
  CSS `scale` from `sign()` of `--rkui-shadow-dx/-dy`, no JS). They jump rather than slide: toon shading
  is stepped.
- **Detail:** cartoony, short of technical. Simple geometry, only what makes the thing read,
  nothing much under half a grid unit.
- **Build:** an HTML stage with an inline SVG per part, so each keeps an HTML box (`drop-shadow()`
  in screen pixels, `z-index`). Parts are drawn back to front. A drawing never pops, so it never
  looks like a button.

## 9. Data visualisation

Plots, colour scales and diagrams are a separate package, `@oneonefour/rkui-plots`, in
`packages/plots/`, with its own docs at `/rkui/plots/`. Nothing chart-related ships in rkui itself.
The package's colours are in `src/tokens/plots.css`: each is a core token or a `color-mix()` of
them, so plots follow dark mode, the page palettes and the light-only fallback.

- **Names:** tokens are `--rkui-plot-*` and classes `rkui-plot-*`.
- **Series order:** teal, yellow, navy, green, sky, coral, grape, tangerine (`--rkui-plot-1…8`).
  Adjacent pairs stay apart for protan and deutan viewers in both themes (worst ΔE 19.2). A mark
  given a `hue` takes that instead.
- Light-mode yellow, sky, teal, green and tangerine are under 3:1 on cream, so **marks carry the ink
  outline or direct labels**.
- **Context and grid:** `--rkui-plot-context` (`--rkui-muted` 45%) for background series;
  `--rkui-plot-grid` (`--rkui-fg` 12%) for grid lines; `--rkui-plot-bundle`, between the two, for
  many thin lines that overlap. All three are see-through.
- **Sequential** `--rkui-plot-seq-1…9`: nine even steps of navy in oklab, from the bare
  `--rkui-navy-tint` to `--rkui-navy-deep`. Five steps are the odd ones.
- **Diverging** `--rkui-plot-div-cold-5…1`, `--rkui-plot-div-mid`, `--rkui-plot-div-warm-1…5`:
  navy below and coral above, five steps a side, each side from 33% of its strongest step into its
  tint. The warm end is `--rkui-coral-deep` 70% into `--rkui-fg`, so both ends are about as light.
  `mid` is a faint neutral, `--rkui-muted` 12% into the plot's background. The bin the centre falls
  in takes `mid`; a centre on a bin edge leaves no `mid`.
- **The plot's background:** `--rkui-plot-bg`, unset, is the colour behind a plot, for a plot on
  something other than the page (a raised card, a panel, a tint); `--rkui-surface` when left out.
  Label halos and the mixes below use it.
- **Recipes,** declared on `*` so each element mixes its own:
  - fan: a mark sets `--rkui-plot-hue`; `--rkui-plot-fan-outer` is that hue 35% into the plot's
    background and `--rkui-plot-fan-inner` 65%. The median line is the hue itself;
  - quiet band: `--rkui-plot-quiet-outer` and `--rkui-plot-quiet-inner`, `--rkui-muted` 38% and 60%
    into the plot's background, with its edge in `--rkui-plot-quiet-edge` (`--rkui-muted`).
- **The toon look:**
  - a line is 3px over a 6px ink casing;
  - bars, points, dots and diagram nodes are flat fills with the ink outline;
  - a fan's outer band has a 2.5px ink edge, like a sticker, and its inner bands 1.25px;
  - labels have a halo in the plot's background;
  - pie slices and diagram nodes cast the hard shadow as copies of their shape (§4.1). Bars
    (columns and a histogram's bars) are flat, with only the ink outline, unless `raised`, when
    they cast it too; with `highlight`, a lit flat series rises onto the hover shadow;
  - a histogram's bars touch, the ink outline between them. Its dots are one per value, stacked
    in their bin in rows of as many as fit, so the stack's top is at its count; like points, they
    cast no shadow. A dot is 6px across at the least, so the dots form holds about 250 values;
  - a heatmap's cells sit side by side, the ink showing between them as gutters, in one ink frame
    on the hard shadow;
  - a pie's slices are flat fills with the ink outline between them and round the edge, on the
    hard shadow. Its labels sit round it, each leader bent where its label would sit; a label too
    long for the room gives way to a key beside the pie.
- **Fill patterns** are the core's (§2.5), so marks stay apart without colour. Pie slices,
  columns, histogram bars, areas and colour-scale steps take them, and so do their key swatches.
- **Motion** follows §5. A plot's entrance plays once, when it is first seen, and finishes within
  0.6s. A histogram's dots drop into their stacks from above the plot, as balls into a Galton
  board: the bottom rows first, stretched as they fall, squashing as they land and bouncing once.
  A heatmap's cells pop in, in blocks, in a ripple from the first cell, each block on its own
  piece of the frame and hard shadow.
  The readout's crosshair and bubble glide between steps; a hovered or focused cell pops a
  raised copy with its tooltip; a diagram's loop has a Pause button and pauses off screen.
  With `highlight`, a hovered or focused series lights: on a Plot, hovering or focusing a layer's
  key line, end label or marks raises a copy of its lines, area, bars, points or dots two lifts
  out of the plot on the hover shadow, over the other layers, which stay as they are, and a line
  is thicker. Its key swatch rises onto a small hard shadow, and a quiet label and its leader go
  to the text colour. The focus band goes round the key line or end label. A Pie's slice moves
  out of the pie the same way. Under reduced motion nothing rises, but the lit series still stands
  on the hover shadow. Without `highlight`, plots and pies don't answer hover.

## 10. Accessibility and known gaps

- **Contrast targets, checked by hand on the docs page** (it prints each ratio as painted):
  - text 4.5:1 on surfaces, tints, fills and notes; code 7:1;
  - 3:1 for the focus band against the outline, unfilled outlines, fill edges, and the colour
    shadow's shades against the page;
  - every palette, both themes, and the fallback.
- **Dark outline gap:** near-black `--rkui-line` on the dark page is about 1.2–1.4:1. Filled components
  get their 3:1 edge from the fill; outline-only ones use `--rkui-line-unfilled`, except with the dark
  highlight, where they take the near-black outline (§4.2). It is a known gap.
- **`--rkui-section` in dark mode** defaults to ink, nearly the page colour. Sites set their own hues.
- **Accepted shortfalls** (Rob's reasons are in DECISIONS.md):
  - ink icon lines on the coral note's fold in dark mode, 2.8:1 against 3;
  - colour shadow: coral's shade on the dark page (2.4–2.9:1) and grape's on `--rkui-raised` (2.6–2.8:1),
    as the ink outline marks the edge.
- **A busy `--rkui-section` button's** empty part keeps 70% of the fill, so its label stays at
  6.0–6.2:1.
- **Without JavaScript:** the clock and dial fall back to native inputs, folder panels all show, the
  copy button stays hidden, colour tiles check from the keyboard.
- **Tooltips** are plain text (`aria-describedby`), dismissable with Escape; interactive content
  goes in a popup.
- **Progressive features** (plain fallback without them): anchor positioning, scroll-driven
  animations, `appearance: base-select`, `@scope`, `sign()`.
- **Browser-owned parts** that can't be styled: date picker popups, Firefox's date icon, datalist
  ticks on a styled slider.
