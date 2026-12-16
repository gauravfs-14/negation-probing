// Numbers and wording that exist only in the paper text (not derivable from data/*.csv).
// When the paper is revised, edit this file; everything else is computed from data/.

export const REPO = 'gauravfs-14/negation-probing'
export const REPO_URL = `https://github.com/${REPO}`
export const blobUrl = (path: string) => `${REPO_URL}/blob/main/${path}`

export const TITLE = 'When Accuracy Hides Shortcuts: Layerwise Negation Probing of Sentiment Transformers'

// Abstract.
export const BREAK_RUNS = { rise: 9, of: 10, exception: 8 } // "sharp rise at layer 9 in nine of ten runs (layer 8 in the tenth)"

// Section 3.1, Negation Challenge Set.
export const CHALLENGE = {
  subjects: 7,
  copulas: 4,
  adjectivesPerPolarity: 8,
  note: 'Easy and hard membership is set by the template and label, never by model predictions.',
}

// Section 3.2, Models, Data, and Fine-Tuning.
export const TRAINING = {
  seeds: '41-45',
  epochs: 3,
  learningRate: '2e-5',
  batch: 16,
  trainSample: '20k',
  devSample: 872,
}

// Section 3.3, Layerwise Linear Probing.
export const PROBE = { sample: '5k', perClass: '2.5k' }

// Section 4.3, Paired test; Fig. 2 caption.
export const MCNEMAR_NOTE =
  'Layers 6 and 9 were chosen knowing where the breakthrough falls, so the tests confirm the size and consistency of a transition already visible in the curves. They are not a pre-registered hypothesis.'

// Section 5, Discussion and Limitations (condensed).
export const LIMITATIONS: { head: string; body: string }[] = [
  {
    head: 'Synthetic and small',
    body: 'The challenge set covers local not-negation and simple neg-raising with 16 adjectives. A probe could exploit template regularities, so high hard accuracy means decodability under this construction, not general negation competence.',
  },
  {
    head: 'English BERT encoders only',
    body: 'Four encoders of 4 to 12 layers. The results may not transfer to larger or decoder-only models.',
  },
  {
    head: 'Decodability, not causal use',
    body: 'A high probe score does not show the fine-tuned classifier relies on that signal. A low score does not show the information is absent, since it may be encoded non-linearly.',
  },
  {
    head: 'Read the gap with the hard accuracy',
    body: 'The easy-hard gap saturates when easy accuracy is near ceiling and shrinks when easy accuracy drops, so hard accuracy is the primary signal.',
  },
]

export const BIBTEX = `@misc{negationprobing2026,
  title  = {When Accuracy Hides Shortcuts: Layerwise Negation Probing of Sentiment Transformers},
  author = {Anonymous},
  year   = {2026},
  note   = {Manuscript under review}
}`

export const REBUILD = `uv run --with matplotlib --with pandas --with numpy --with scipy python scripts/make_figures.py
uv run --with pandas --with numpy python scripts/paper_numbers.py`

export const FILES: { path: string; note: string }[] = [
  { path: 'data/layerwise_results.csv', note: 'Easy and hard probe accuracy at every layer, per dataset, model and seed' },
  { path: 'data/mcnemar.csv', note: 'BERT-base layer 6 versus layer 9 exact McNemar tests, one row per run' },
  { path: 'data/challenge_set.json', note: 'The 400 challenge sentences with label, group and phenomenon' },
  { path: 'data/challenge_set.csv', note: 'The same challenge set as a table' },
  { path: 'data/challenge_set_summary.csv', note: 'Counts by group, phenomenon and label' },
  { path: 'figures/fig_layerwise.pdf', note: 'Figure 2, probe accuracy by layer (PNG and SVG alongside)' },
  { path: 'figures/fig_diagnostic.pdf', note: 'Figure 3, benchmark accuracy versus hard probe accuracy, and the McNemar shift' },
  { path: 'scripts/make_figures.py', note: 'Redraws the data figures from data/' },
  { path: 'scripts/paper_numbers.py', note: 'Recomputes every number in the paper from data/' },
  { path: 'paper/paper.pdf', note: 'The paper, anonymous version' },
]
