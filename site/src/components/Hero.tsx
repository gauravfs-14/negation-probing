import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, FilePdf, GithubLogo } from '@phosphor-icons/react'
import { DATASETS, MODELS, LAYERS, getConfig, fmt, type Config, type Dataset, type Model } from '../lib/data'
import { LayerChart, type SeedView } from './LayerChart'
import { Segmented } from './Segmented'
import { REPO_URL, TITLE } from '../content'

const paperHref = `${import.meta.env.BASE_URL}paper.pdf`

function meanBreak(cfg: Config) {
  // breakthrough layer from the mean hard curve (Eq. 2 of the paper)
  let best = 1
  let bv = -Infinity
  for (let l = 1; l < cfg.hardMean.length; l++) {
    const d = cfg.hardMean[l] - cfg.hardMean[l - 1]
    if (d > bv) {
      bv = d
      best = l
    }
  }
  return best
}

function caption(cfg: Config, jump: number | null) {
  const L = cfg.layers
  const upTo = (n: number) => Math.max(...cfg.runs.flatMap((r) => r.hard.slice(1, n + 1)))
  if (jump !== null) {
    const before = upTo(jump - 1)
    return `Look at the amber line. Through L${jump - 1} no seed's hard accuracy exceeds ${fmt(before)}, below chance. Then the mean rises by ${fmt(
      cfg.hardMean[jump] - cfg.hardMean[jump - 1],
    )} in one layer, to ${fmt(cfg.hardMean[jump])} at L${jump}.`
  }
  if (cfg.model === 'BERT-medium') {
    return `Look at the amber line. A smaller step appears at L6 in every run. Hard accuracy peaks at ${fmt(cfg.bestHardMax)} in any seed and ends at ${fmt(
      cfg.last.hard,
    )} at L${L}, while the easy items sit near the top.`
  }
  return `Look at the amber line. From L1 on, hard accuracy never exceeds ${fmt(cfg.bestHardMax)} in any seed. The probe sorts negated sentences by their adjective, so the easy line stays high and the hard line stays under chance.`
}

export function Hero() {
  const [model, setModel] = useState<Model>('BERT-base')
  const [dataset, setDataset] = useState<Dataset>('SST-2')
  const [view, setView] = useState<SeedView>('seeds')
  const cfg = useMemo(() => getConfig(dataset, model), [dataset, model])
  const jump = model === 'BERT-base' ? meanBreak(cfg) : null
  const [cursor, setCursor] = useState(jump ?? cfg.layers)

  useEffect(() => {
    setCursor(jump ?? cfg.layers)
  }, [jump, cfg.layers, dataset, model])

  const c = Math.min(cursor, cfg.layers)

  return (
    <section className="mx-auto grid max-w-[1320px] gap-10 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pt-14 lg:pb-24">
      <div className="rise lg:col-span-5">
        <h1 className="text-[40px] leading-[1.06] font-medium tracking-[-0.02em] text-ink sm:text-5xl lg:text-[52px]">
          At which layer does a sentiment model start reading negation?
        </h1>
        <p className="mt-6 max-w-[34rem] text-lg leading-[1.6] text-ink2">
          Four BERT encoders score alike on the benchmark. A probe at every layer shows that only BERT-base handles negation.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={paperHref}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-5 text-[15px] font-medium text-bg transition-opacity duration-150 hover:opacity-90 active:scale-[0.98]"
          >
            <FilePdf size={18} weight="regular" />
            Read the paper
          </a>
          <a
            href={REPO_URL}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-line-strong bg-card px-5 text-[15px] text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]"
          >
            <GithubLogo size={18} weight="regular" />
            Code and data
            <ArrowRight size={18} weight="regular" />
          </a>
        </div>
        <p className="mt-10 max-w-[30rem] text-[13px] leading-5 text-muted">
          <span className="text-ink2">Paper</span>
          <br />
          {TITLE}
        </p>
      </div>

      <figure className="rise lg:col-span-7" style={{ animationDelay: '80ms' }}>
        <div className="rounded-2xl border border-line bg-card p-4 shadow-[var(--shadow)] sm:p-6">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <Segmented
              label="Model (encoder layers)"
              value={model}
              onChange={setModel}
              options={MODELS.map((m) => ({ value: m, label: m.replace('BERT-', ''), hint: `${m}, ${LAYERS[m]} layers` }))}
            />
            <Segmented label="Dataset" value={dataset} onChange={setDataset} options={DATASETS.map((d) => ({ value: d, label: d }))} />
            <Segmented
              label="Seeds"
              value={view}
              onChange={setView}
              options={[
                { value: 'seeds', label: 'All five' },
                { value: 'mean', label: 'Mean, 1 SD' },
              ]}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-ink2">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-[3px] w-5 rounded-full bg-accent" />
              Hard items: negation flips the label
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-[2px] w-5 rounded-full bg-ink2" />
              Easy items
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-5 border-t border-dashed border-muted" />
              Chance, 0.5
            </span>
          </div>

          <div className="mt-3">
            <LayerChart cfg={cfg} view={view} cursor={c} onCursor={setCursor} jumpLayer={jump} />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
            <Cell label="Benchmark accuracy" value={fmt(cfg.dev.mean, 3)} note="DevAcc, mean of 5" />
            <Cell label={`Easy at L${cfg.layers}`} value={fmt(cfg.last.easy, 3)} note="last layer" />
            <Cell label={`Hard at L${cfg.layers}`} value={fmt(cfg.last.hard, 3)} note={`SD ${fmt(cfg.last.hardSd, 3)}`} accent />
            <Cell label="Easy minus hard" value={fmt(cfg.last.gap, 3)} note="shortcut gap" />
          </div>

          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[13px]" aria-live="polite">
            <p className="text-ink2">
              <span className="ltick !text-[12px] !text-ink">{`L${c}`}</span>
              <span className="mx-2 text-muted">cursor</span>
              hard <span className="num font-medium text-accent-ink">{fmt(cfg.hardMean[c], 3)}</span>
              <span className="mx-2 text-muted">easy</span>
              <span className="num font-medium text-ink">{fmt(cfg.easyMean[c], 3)}</span>
            </p>
            <p className="text-muted">
              Breakthrough layer per seed{' '}
              <span className="num text-ink2">{cfg.breakPerSeed.map((b) => `L${b}`).join(' ')}</span>
            </p>
          </div>
        </div>
        <figcaption className="mt-4 max-w-[42rem] text-sm leading-6 text-ink2">
          {caption(cfg, jump)}
          {jump === null && (
            <span className="text-muted"> The largest one-layer step is not a transition when hard accuracy never leaves chance.</span>
          )}
        </figcaption>
      </figure>
    </section>
  )
}

function Cell({ label, value, note, accent }: { label: string; value: string; note: string; accent?: boolean }) {
  return (
    <div className="bg-card px-4 py-3">
      <div className="text-xs text-muted">{label}</div>
      <div className={'num mt-1 text-2xl leading-none font-medium ' + (accent ? 'text-accent-ink' : 'text-ink')}>{value}</div>
      <div className="mt-1.5 text-xs text-muted">{note}</div>
    </div>
  )
}

