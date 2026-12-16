import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const sizeOf = (rel: string) => statSync(root + rel).size

// File sizes shown in the "Data and code" section, read from the repository at build time.
const FILE_SIZES: Record<string, number> = {}
for (const f of [
  'data/layerwise_results.csv',
  'data/mcnemar.csv',
  'data/challenge_set.json',
  'data/challenge_set.csv',
  'data/challenge_set_summary.csv',
  'paper/paper.pdf',
  'figures/fig_method.pdf',
  'figures/fig_layerwise.pdf',
  'figures/fig_diagnostic.pdf',
  'scripts/make_figures.py',
  'scripts/paper_numbers.py',
]) {
  FILE_SIZES[f] = sizeOf(f)
}

export default defineConfig({
  base: '/negation-probing/',
  plugins: [react(), tailwindcss()],
  define: { __FILE_SIZES__: JSON.stringify(FILE_SIZES) },
  server: { fs: { allow: ['..'] } },
})
