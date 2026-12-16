import { Dumbbell } from './Dumbbell'
import { BREAK_RUNS, MCNEMAR_NOTE } from '../content'
import { fmt, fmtP, getConfig, mcnemar, summary } from '../lib/data'

export function Findings() {
  const s = summary()
  const sst = s.mcBy['SST-2']
  const imdb = s.mcBy['IMDB']
  const mini = getConfig('SST-2', 'BERT-mini')
  const base = getConfig('SST-2', 'BERT-base')
  const dDev = base.dev.mean - mini.dev.mean
  const dHard = base.last.hard - mini.last.hard
  return (
    <section id="findings" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
      <h2 className="max-w-3xl text-3xl leading-[1.15] font-medium tracking-[-0.01em] sm:text-4xl">Benchmark accuracy is not negation sensitivity</h2>

      <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="num text-5xl leading-none font-medium tracking-[-0.02em] sm:text-6xl">
            {fmt(s.shallowGapMin)}-{fmt(s.shallowGapMax)}
          </p>
          <h3 className="mt-4 text-xl font-medium">Shallower encoders keep large last-layer gaps</h3>
          <p className="mt-2 max-w-[38rem] text-ink2">
            BERT-mini, small and medium reach {fmt(s.shallowDevMin)}-{fmt(s.shallowDevMax)} benchmark accuracy. Their last-layer probes still
            separate easy from hard items by {fmt(s.shallowGapMin)} to {fmt(s.shallowGapMax)}. BERT-mini and BERT-base differ by {fmt(dDev)} in benchmark accuracy
            on SST-2 and by {fmt(dHard)} in hard accuracy.
          </p>

          <figure className="mt-8 rounded-2xl border border-line bg-card p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-ink2">
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-accent" />
                Hard probe at the last layer, with 1 SD
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-2 w-2 rotate-45 bg-ink2" />
                Benchmark accuracy
              </span>
            </div>
            <Dumbbell />
            <figcaption className="mt-3 text-[13px] leading-5 text-muted">
              Each row is one encoder, mean of five seeds. The number on the right is benchmark accuracy minus hard probe accuracy. The dashed line is chance.
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-span-5">
          <ol className="flex flex-col gap-10">
            <li>
              <p className="num text-4xl leading-none font-medium tracking-[-0.01em]">
                {fmt(s.easyLastMin)}-{fmt(s.easyLastMax)}
              </p>
              <h3 className="mt-3 text-lg font-medium">All models solve the easy items</h3>
              <p className="mt-1.5 text-ink2">
                Mean easy accuracy at the last layer is at least {fmt(s.easyLastMin)} for every model, so the word polarity is linearly decodable even in the
                4-layer encoders.
              </p>
            </li>
            <li>
              <p className="num text-4xl leading-none font-medium tracking-[-0.01em]">
                {s.breakAt9} of {s.baseRuns} <span className="text-2xl font-normal text-muted">at L{BREAK_RUNS.rise}</span>
              </p>
              <h3 className="mt-3 text-lg font-medium">Only BERT-base reaches high hard accuracy</h3>
              <p className="mt-1.5 text-ink2">
                Its breakthrough layer is {BREAK_RUNS.rise} in {s.breakAt9} of {s.baseRuns} runs, and layer {BREAK_RUNS.exception} in the other. Hard accuracy ends at{' '}
                {fmt(s.baseHardLast['SST-2'], 3)} on SST-2 and {fmt(s.baseHardLast['IMDB'], 3)} on IMDB. No shallower encoder ends above {fmt(s.shallowHardLastMax, 2)}.
              </p>
            </li>
            <li>
              <p className="num text-4xl leading-none font-medium tracking-[-0.01em]">
                p &lt; 1e{Math.ceil(Math.log10(s.mcMaxP))}
              </p>
              <h3 className="mt-3 text-lg font-medium">Layer 6 to layer 9 is large and consistent</h3>
              <p className="mt-1.5 text-ink2">
                Paired exact McNemar tests on the same hard items, one per BERT-base run. On SST-2, {sst.fixed[0]}-{sst.fixed[1]} items move from wrong to right and at most{' '}
                {sst.lostMax} the other way. On IMDB, {imdb.fixed[0]}-{imdb.fixed[1]} and at most {imdb.lostMax}.
              </p>
            </li>
          </ol>
        </div>
      </div>

      <details className="group mt-14 rounded-xl border border-line bg-card">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-[15px] font-medium">
          <span>The ten McNemar tests, one per BERT-base run</span>
          <span className="text-[13px] font-normal text-muted group-open:hidden">Show</span>
          <span className="hidden text-[13px] font-normal text-muted group-open:inline">Hide</span>
        </summary>
        <div className="scroll-thin overflow-x-auto px-5 pb-5">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <caption className="sr-only">Hard-item accuracy of the layer 6 and layer 9 probes, items fixed and lost, and exact McNemar p-values for BERT-base.</caption>
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-2 pr-4 font-normal">Dataset</th>
                <th className="py-2 pr-4 font-normal">Seed</th>
                <th className="py-2 pr-4 text-right font-normal">Hard at L6</th>
                <th className="py-2 pr-4 text-right font-normal">Hard at L9</th>
                <th className="py-2 pr-4 text-right font-normal">Fixed</th>
                <th className="py-2 pr-4 text-right font-normal">Lost</th>
                <th className="py-2 text-right font-normal">Exact p</th>
              </tr>
            </thead>
            <tbody className="num text-[13px]">
              {mcnemar.map((r) => (
                <tr key={r.dataset + r.seed} className="h-9 border-t border-line">
                  <td className="pr-4 font-sans text-ink2">{r.dataset}</td>
                  <td className="pr-4">{r.seed}</td>
                  <td className="pr-4 text-right">{fmt(r.acc6, 3)}</td>
                  <td className="pr-4 text-right text-accent-ink">{fmt(r.acc9, 3)}</td>
                  <td className="pr-4 text-right">{r.c}</td>
                  <td className="pr-4 text-right">{r.b}</td>
                  <td className="text-right">{fmtP(r.p)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 max-w-[44rem] text-[13px] leading-5 text-muted">
            Fixed counts hard items that only the layer-9 probe labels correctly. Lost counts the reverse. {MCNEMAR_NOTE}
          </p>
        </div>
      </details>
    </section>
  )
}
