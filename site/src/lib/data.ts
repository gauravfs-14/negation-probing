import layerwiseRaw from '../../../data/layerwise_results.csv?raw'
import mcnemarRaw from '../../../data/mcnemar.csv?raw'
import challengeRaw from '../../../data/challenge_set.json'
import { mean, min, max } from 'd3-array'

export const MODELS = ['BERT-mini', 'BERT-small', 'BERT-medium', 'BERT-base'] as const
export type Model = (typeof MODELS)[number]
export const DATASETS = ['SST-2', 'IMDB'] as const
export type Dataset = (typeof DATASETS)[number]

export const LAYERS: Record<Model, number> = {
  'BERT-mini': 4,
  'BERT-small': 4,
  'BERT-medium': 8,
  'BERT-base': 12,
}
export const WIDTH: Record<Model, number> = {
  'BERT-mini': 256,
  'BERT-small': 512,
  'BERT-medium': 512,
  'BERT-base': 768,
}

function parseCsv(raw: string): Record<string, string>[] {
  const [head, ...lines] = raw.trim().split(/\r?\n/)
  const keys = head.split(',')
  return lines.map((l) => {
    const v = l.split(',')
    return Object.fromEntries(keys.map((k, i) => [k, v[i]]))
  })
}

export interface Row {
  dataset: Dataset
  model: Model
  seed: number
  layer: number
  easy: number
  hard: number
  dev: number
}

export const rows: Row[] = parseCsv(layerwiseRaw).map((r) => ({
  dataset: r.dataset as Dataset,
  model: r.model as Model,
  seed: +r.seed,
  layer: +r.layer,
  easy: +r.easy,
  hard: +r.hard,
  dev: +r.finetune_dev,
}))

export interface McNemarRow {
  dataset: Dataset
  seed: number
  acc6: number
  acc9: number
  b: number
  c: number
  p: number
}
export const mcnemar: McNemarRow[] = parseCsv(mcnemarRaw).map((r) => ({
  dataset: r.dataset as Dataset,
  seed: +r.seed,
  acc6: +r.acc6,
  acc9: +r.acc9,
  b: +r.b,
  c: +r.c,
  p: +r.p,
}))

export interface Run {
  seed: number
  easy: number[]
  hard: number[]
  dev: number
}
export interface Config {
  dataset: Dataset
  model: Model
  layers: number // L, the last layer index
  seeds: number[]
  runs: Run[]
  easyMean: number[]
  hardMean: number[]
  easySd: number[]
  hardSd: number[]
  dev: { mean: number; sd: number }
  last: { hard: number; easy: number; gap: number; hardSd: number }
  breakPerSeed: number[]
  bestHardMax: number
}

const argmaxDiff = (h: number[]) => {
  let best = 1
  let bv = -Infinity
  for (let l = 1; l < h.length; l++) {
    const d = h[l] - h[l - 1]
    if (d > bv) {
      bv = d
      best = l
    }
  }
  return best
}

const sd0 = (a: number[]) => {
  const m = mean(a) ?? 0
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length) // population SD, as in the paper
}

export function buildConfig(dataset: Dataset, model: Model): Config {
  const sub = rows.filter((r) => r.dataset === dataset && r.model === model)
  const seeds = [...new Set(sub.map((r) => r.seed))].sort((a, b) => a - b)
  const L = max(sub, (r) => r.layer) ?? 0
  const runs: Run[] = seeds.map((seed) => {
    const g = sub.filter((r) => r.seed === seed).sort((a, b) => a.layer - b.layer)
    return { seed, easy: g.map((r) => r.easy), hard: g.map((r) => r.hard), dev: g[0].dev }
  })
  const col = (k: 'easy' | 'hard', f: (a: number[]) => number) =>
    Array.from({ length: L + 1 }, (_, l) => f(runs.map((r) => r[k][l])))
  const easyMean = col('easy', (a) => mean(a) ?? 0)
  const hardMean = col('hard', (a) => mean(a) ?? 0)
  const lastHard = runs.map((r) => r.hard[L])
  const lastEasy = runs.map((r) => r.easy[L])
  return {
    dataset,
    model,
    layers: L,
    seeds,
    runs,
    easyMean,
    hardMean,
    easySd: col('easy', sd0),
    hardSd: col('hard', sd0),
    dev: { mean: mean(runs.map((r) => r.dev)) ?? 0, sd: sd0(runs.map((r) => r.dev)) },
    last: {
      hard: mean(lastHard) ?? 0,
      easy: mean(lastEasy) ?? 0,
      gap: (mean(lastEasy) ?? 0) - (mean(lastHard) ?? 0),
      hardSd: sd0(lastHard),
    },
    breakPerSeed: runs.map((r) => argmaxDiff(r.hard)),
    bestHardMax: max(runs.flatMap((r) => r.hard.slice(1))) ?? 0,
  }
}

const cache = new Map<string, Config>()
export function getConfig(dataset: Dataset, model: Model): Config {
  const k = dataset + model
  if (!cache.has(k)) cache.set(k, buildConfig(dataset, model))
  return cache.get(k)!
}

export const allConfigs = (): Config[] => DATASETS.flatMap((d) => MODELS.map((m) => getConfig(d, m)))

// ---- derived summary numbers used in the findings ----
export function summary() {
  const cfgs = allConfigs()
  const shallow = cfgs.filter((c) => c.model !== 'BERT-base')
  const base = cfgs.filter((c) => c.model === 'BERT-base')
  const baseRuns = base.flatMap((c) => c.breakPerSeed)
  return {
    shallowGapMin: min(shallow, (c) => c.last.gap) ?? 0,
    shallowGapMax: max(shallow, (c) => c.last.gap) ?? 0,
    shallowDevMin: min(shallow, (c) => c.dev.mean) ?? 0,
    shallowDevMax: max(shallow, (c) => c.dev.mean) ?? 0,
    easyLastMin: min(cfgs, (c) => c.last.easy) ?? 0,
    easyLastMax: max(cfgs, (c) => c.last.easy) ?? 0,
    breakAt9: baseRuns.filter((b) => b === 9).length,
    baseRuns: baseRuns.length,
    baseHardLast: Object.fromEntries(base.map((c) => [c.dataset, c.last.hard])) as Record<Dataset, number>,
    shallowHardLastMax: max(shallow, (c) => c.last.hard) ?? 0,
    mcMaxP: max(mcnemar, (m) => m.p) ?? 0,
    mcBy: Object.fromEntries(
      DATASETS.map((d) => {
        const m = mcnemar.filter((x) => x.dataset === d)
        return [
          d,
          {
            acc6: [min(m, (x) => x.acc6)!, max(m, (x) => x.acc6)!],
            acc9: [min(m, (x) => x.acc9)!, max(m, (x) => x.acc9)!],
            fixed: [min(m, (x) => x.c)!, max(m, (x) => x.c)!],
            lostMax: max(m, (x) => x.b)!,
            pMin: min(m, (x) => x.p)!,
            pMax: max(m, (x) => x.p)!,
          },
        ]
      }),
    ) as Record<Dataset, { acc6: number[]; acc9: number[]; fixed: number[]; lostMax: number; pMin: number; pMax: number }>,
  }
}

export const fmt = (x: number, d = 2) => x.toFixed(d)
export const fmtP = (p: number) => {
  const [m, e] = p.toExponential(1).split('e')
  return `${m}e${e.replace('+', '')}`
}

// ---- challenge set ----
export interface Item {
  text: string
  label: 0 | 1
  group: 'easy' | 'hard'
  phen: string
}
export const items = challengeRaw as Item[]

// Adjective polarity is learned from the easy items (their adjective agrees with the label).
const lastWord = (t: string) => t.replace(/[.!?]$/, '').split(' ').pop()!.toLowerCase()
const adjPolarity = new Map<string, 0 | 1>()
for (const it of items) if (it.group === 'easy') adjPolarity.set(lastWord(it.text), it.label)

export interface Parsed {
  before: string
  cue: string
  mid: string
  adj: string
  after: string
  adjPol: 0 | 1
}
export function parseItem(it: Item): Parsed {
  const t = it.text
  const adj = lastWord(t)
  const ai = t.toLowerCase().lastIndexOf(adj)
  const cm = /\b(do not|don't|not)\b/i.exec(t)
  const adjPol = adjPolarity.get(adj) ?? it.label
  if (cm && cm.index + cm[0].length <= ai) {
    return {
      before: t.slice(0, cm.index),
      cue: cm[0],
      mid: t.slice(cm.index + cm[0].length, ai),
      adj: t.slice(ai, ai + adj.length),
      after: t.slice(ai + adj.length),
      adjPol,
    }
  }
  return { before: t.slice(0, ai), cue: '', mid: '', adj: t.slice(ai, ai + adj.length), after: t.slice(ai + adj.length), adjPol }
}

export const PHEN_LABEL: Record<string, string> = {
  base_pos: 'Plain positive',
  base_neg: 'Plain negative',
  not_neg: 'not + negative word',
  not_pos: 'not + positive word',
  neg_raising_neg: 'Neg-raising, negative word',
  neg_raising_pos: 'Neg-raising, positive word',
}
export const PHEN_ORDER = ['base_pos', 'base_neg', 'not_neg', 'not_pos', 'neg_raising_neg', 'neg_raising_pos']
export const PHEN_GROUP: Record<string, 'easy' | 'hard'> = {
  base_pos: 'easy',
  base_neg: 'easy',
  not_neg: 'hard',
  not_pos: 'hard',
  neg_raising_neg: 'hard',
  neg_raising_pos: 'hard',
}

