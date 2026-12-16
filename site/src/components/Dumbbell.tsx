import { scaleLinear } from 'd3-scale'
import { allConfigs, DATASETS, MODELS, fmt, getConfig } from '../lib/data'
import { useWidth } from '../lib/hooks'

const ROW = 32
const GROUP_GAP = 28

// Benchmark accuracy (DevAcc, diamond) against last-layer hard probe accuracy (dot), per configuration.
export function Dumbbell() {
  const [ref, w] = useWidth<HTMLDivElement>()
  const compact = w < 480
  const left = compact ? 84 : 112
  const right = 52
  const top = 24
  const iw = Math.max(w - left - right, 40)
  const x = scaleLinear().domain([0, 1]).range([0, iw])
  const rows: { ds: string; model: string; dev: number; hard: number; sd: number; y: number }[] = []
  let y = top
  DATASETS.forEach((ds, di) => {
    MODELS.forEach((m) => {
      const c = getConfig(ds, m)
      rows.push({ ds, model: m, dev: c.dev.mean, hard: c.last.hard, sd: c.last.hardSd, y })
      y += ROW
    })
    if (di === 0) y += GROUP_GAP
  })
  const height = y + 36
  const summary = allConfigs()
    .map((c) => `${c.dataset} ${c.model}: benchmark ${fmt(c.dev.mean, 3)}, hard ${fmt(c.last.hard, 3)}`)
    .join('; ')

  return (
    <div ref={ref} className="w-full">
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label={`Benchmark accuracy versus last-layer hard probe accuracy. ${summary}`} className="block overflow-visible">
          <g transform={`translate(${left},0)`}>
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={top - 12} y2={height - 36} stroke="var(--line)" />
                <text x={x(t)} y={height - 14} textAnchor="middle" className="ltick" fill="var(--muted)">
                  {t === 0 ? '0' : t === 1 ? '1' : t.toFixed(2)}
                </text>
              </g>
            ))}
            <line x1={x(0.5)} x2={x(0.5)} y1={top - 12} y2={height - 36} stroke="var(--muted)" strokeDasharray="4 4" />
            {rows.map((r) => (
              <g key={r.ds + r.model}>
                <text x={-12} y={r.y} dy="0.32em" textAnchor="end" fontSize={12} fill="var(--text-2)">
                  {compact ? r.model.replace('BERT-', '') : r.model}
                </text>
                <line x1={x(Math.min(r.dev, r.hard))} x2={x(Math.max(r.dev, r.hard))} y1={r.y} y2={r.y} stroke="var(--line-strong)" strokeWidth={4} strokeLinecap="round" />
                <line x1={x(Math.max(0, r.hard - r.sd))} x2={x(Math.min(1, r.hard + r.sd))} y1={r.y} y2={r.y} stroke="var(--accent)" strokeWidth={1.5} />
                <circle cx={x(r.hard)} cy={r.y} r={5} fill="var(--accent)" />
                <rect x={x(r.dev) - 4.5} y={r.y - 4.5} width={9} height={9} transform={`rotate(45 ${x(r.dev)} ${r.y})`} fill="var(--text-2)" />
                <text x={iw + 14} y={r.y} dy="0.32em" className="num" fontSize={12} fill="var(--text)">
                  {fmt(r.dev - r.hard)}
                </text>
              </g>
            ))}
            {DATASETS.map((ds) => {
              const first = rows.find((r) => r.ds === ds)!
              return (
                <text key={ds} x={-left} y={first.y - 20} className="ltick" fill="var(--text)" fontWeight={500}>
                  {ds}
                </text>
              )
            })}
            <text x={iw + 14} y={top - 14} className="ltick" fill="var(--muted)">
              diff.
            </text>
          </g>
        </svg>
      )}
    </div>
  )
}
