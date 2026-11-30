import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import { satteri } from '@astrojs/markdown-satteri'
import vue from '@astrojs/vue'
import rkui from '@oneonefour/rkui/astro'
import pagefindIndex from './pagefind-index.js'
import { demoSource } from './demo-source.js'

/** A path in the docs kit, written out in full so that either site's config can use it. */
function here(path) {
  return fileURLToPath(new URL(path, import.meta.url))
}

/**
 * The Astro config of a docs site: the rkui site (site/) or the rkui-plots site
 * (packages/plots/site/). Both use this folder's Vue setup; each has its own public/ folder.
 * @param {object} site
 * @param {string} site.base where the site is served, from its base.js
 * @param {string} site.settings the path of the site's docs-site.js: what differs between the
 *   sites, for the parts of the docs kit they share (docs-site.d.ts)
 * @param {string} [site.outDir] where the site builds to; its own dist/ when left out
 */
export function docsConfig({ base, settings, outDir }) {
  return defineConfig({
    site: 'https://www.robertcking.com',
    base,
    outDir,
    integrations: [
      mdx(),
      vue({ appEntrypoint: here('./vue-app.js') }),
      // Fenced code renders as rkui's CodeBlock, and dollar maths as Maths and Equation. The docs
      // layout imports the stylesheet itself, after KaTeX's. Readers switch every setting.
      rkui({
        code: { copy: 'hover' },
        head: { styles: false },
        settings: { switchable: ['theme', 'palette', 'shadow', 'highlight', 'dots', 'light'] },
      }),
      pagefindIndex(),
    ],
    markdown: {
      // An inline <Demo> gets its source as its code prop (demo-source.js).
      processor: satteri({ mdastPlugins: [demoSource] }),
      // No page needs Astro's highlighting: fenced code is a CodeBlock, which highlights itself.
      syntaxHighlight: false,
    },
    vite: {
      resolve: { alias: { 'docs-site': settings } },
    },
  })
}
