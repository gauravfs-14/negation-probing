import { Download } from '@phosphor-icons/react'
import { CopyBlock } from './CopyBlock'
import { FILES, REBUILD, blobUrl } from '../content'

const size = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

const GROUPS: { name: string; test: (p: string) => boolean }[] = [
  { name: 'Data', test: (p) => p.startsWith('data/') },
  { name: 'Paper, figures and scripts', test: (p) => !p.startsWith('data/') },
]

export function DataFiles() {
  return (
    <section id="data" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
      <h2 className="max-w-3xl text-3xl leading-[1.15] font-medium tracking-[-0.01em] sm:text-4xl">Data and code</h2>
      <p className="mt-4 max-w-[40rem] text-ink2">
        The repository holds the challenge set, the per-layer probe results, the McNemar tests, and the scripts that redraw the figures and recompute the paper&apos;s numbers.
        It does not hold model checkpoints, notebooks or the training code.
      </p>

      <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
        {GROUPS.map((g) => (
          <div key={g.name}>
            <h3 className="text-sm font-medium text-ink2">{g.name}</h3>
            <ul className="mt-3 flex flex-col gap-4">
              {FILES.filter((f) => g.test(f.path)).map((f) => (
                <li key={f.path} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4">
                  <div className="min-w-0">
                    <a href={blobUrl(f.path)} className="num text-[14px] break-all text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                      {f.path}
                    </a>
                    <p className="mt-0.5 text-sm text-ink2">{f.note}</p>
                  </div>
                  <span className="num text-xs text-muted">{size(__FILE_SIZES__[f.path] ?? 0)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-6 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <h3 className="text-lg font-medium">Rebuild the figures and numbers</h3>
          <p className="mt-2 text-[15px] text-ink2">Run from the repository root. The first command writes PDF, PNG and SVG figures into figures/. The second prints the numbers in the paper.</p>
          <a
            href={blobUrl('data/challenge_set.csv')}
            className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-card px-3.5 text-[14px] text-ink transition-colors duration-150 hover:bg-raised"
          >
            <Download size={18} weight="regular" />
            Challenge set (CSV)
          </a>
        </div>
        <div className="lg:col-span-8">
          <CopyBlock code={REBUILD} label="Rebuild commands" />
        </div>
      </div>
    </section>
  )
}
