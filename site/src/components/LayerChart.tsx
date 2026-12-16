import { useMemo } from 'react'
import { scaleLinear } from 'd3-scale'
import { line, area } from 'd3-shape'
import type { Config } from '../lib/data'
import { fmt } from '../lib/data'
import { useWidth } from '../lib/hooks'

export type SeedView = 'seeds' | 'mean'

interface Props {
  cfg: Config
  view: SeedView
  cursor: number
  onCursor: (l: number) => void
  jumpLayer: number | null // layer to annotate with the accent jump (BERT-base only)
}

const M = { top: 12, right: 14, bottom: 30, left: 40 }

export function LayerChart({ cfg, view, cursor, onCursor, jumpLayer }: Props) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const compact = w > 0 && w < 520
  const h = compact ? 300 : 360
  const L = cfg.layers

  const { x, y, mean: meanLine, seedLine, band } = useMemo(() => {
    const iw = Math.max(w - M.left - M.right, 10)
    const ih = h - M.top - M.bottom
    const x = scaleLinear().domain([0, L]).range([0, iw])
    const y = scaleLinear().domain([0, 1]).range([ih, 0])
    const mk = () =>
      line<number>()
        .x((_, i) => x(i))
        .y((d) => y(d))
    const bd = area<[number, number]>()
      .x((_, i) => x(i))
      .y0((d) => y(Math.max(0, d[0] - d[1])))
      .y1((d) => y(Math.min(1, d[0] + d[1])))
    return { x, y, mean: mk(), seedLine: mk(), band: bd }
  }, [w, h, L])

  const iw = Math.max(w - M.left - M.right, 10)
  const ih = h - M.top - M.bottom
  const step = iw / L
  const tickEvery = step >= 34 ? 1 : 2
  const xTicks = Array.from({ length: L + 1 }, (_, i) => i).filter((i) => i % tickEvery === 0 || i === L)

  const pointerLayer = (e: React.PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const l = Math.round(x.invert(e.clientX - r.left))
    onCursor(Math.min(L, Math.max(0, l)))
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') onCursor(Math.min(L, cursor + 1))
    else if (e.key === 'ArrowLeft') onCursor(Math.max(0, cursor - 1))
    else if (e.key === 'Home') onCursor(0)
    else if (e.key === 'End') onCursor(L)
    else return
    e.preventDefault()
  }

  const hardPts = cfg.hardMean
  const easyPts = cfg.easyMean
  const jump =
    jumpLayer !== null
      ? { x0: x(jumpLayer - 1), x1: x(jumpLayer), y0: y(hardPts[jumpLayer - 1]), y1: y(hardPts[jumpLayer]), d: hardPts[jumpLayer] - hardPts[jumpLayer - 1] }
      : null

  return (
    <div
      ref={ref}
      className="relative w-full select-none rounded-md focus-visible:outline-2"
      tabIndex={0}
      role="group"
      aria-label={`Probe accuracy by layer, ${cfg.model} on ${cfg.dataset}. Use the left and right arrow keys to move the layer cursor.`}
      onKeyDown={onKey}
    >
      {w > 0 && (
        <svg width={w} height={h} className="block overflow-visible" aria-hidden="true">
          <g transform={`translate(${M.left},${M.top})`}>
            {/* grid and y axis */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <g key={t}>
                <line x1={0} x2={iw} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} />
                <text x={-8} y={y(t)} dy="0.32em" textAnchor="end" className="ltick" fill="var(--muted)">
                  {t === 0 ? '0' : t === 1 ? '1' : t.toFixed(2)}
                </text>
              </g>
            ))}
            {/* chance level */}
            <line x1={0} x2={iw} y1={y(0.5)} y2={y(0.5)} stroke="var(--muted)" strokeWidth={1.25} strokeDasharray="4 4" />

            {/* x ticks: L0 ... L{L} */}
            {xTicks.map((i) => (
              <g key={i} transform={`translate(${x(i)},${ih})`}>
                <line y1={0} y2={5} stroke="var(--line-strong)" />
                <text y={20} textAnchor="middle" className="ltick" fill={i === cursor ? 'var(--text)' : 'var(--muted)'} fontWeight={i === cursor ? 500 : 400}>
                  {`L${i}`}
                </text>
              </g>
            ))}

            {/* cursor */}
            <line x1={x(cursor)} x2={x(cursor)} y1={0} y2={ih} stroke="var(--line-strong)" strokeWidth={1} />

            {/* layer-9 jump hairline (accent) */}
            {jump && jumpLayer !== null && (
              <line x1={x(jumpLayer)} x2={x(jumpLayer)} y1={0} y2={ih} stroke="var(--accent)" strokeWidth={1} strokeDasharray="2 3" opacity={0.7} />
            )}

            <g key={`${cfg.model}-${cfg.dataset}-${view}`} className="fade">
              {/* easy items: neutral */}
              {view === 'mean' && (
                <path d={band(cfg.easyMean.map((m, i) => [m, cfg.easySd[i]] as [number, number])) ?? ''} fill="var(--text-2)" opacity={0.14} />
              )}
              {view === 'seeds' &&
                cfg.runs.map((r) => (
                  <path key={`e${r.seed}`} d={seedLine(r.easy) ?? ''} fill="none" stroke="var(--text-2)" strokeWidth={1} opacity={0.4} />
                ))}
              <path d={meanLine(easyPts) ?? ''} fill="none" stroke="var(--text-2)" strokeWidth={2} strokeLinejoin="round" />

              {/* hard items: the accent */}
              {view === 'mean' && (
                <path d={band(cfg.hardMean.map((m, i) => [m, cfg.hardSd[i]] as [number, number])) ?? ''} fill="var(--accent)" opacity={0.2} />
              )}
              {view === 'seeds' &&
                cfg.runs.map((r) => (
                  <path key={`h${r.seed}`} d={seedLine(r.hard) ?? ''} fill="none" stroke="var(--accent)" strokeWidth={1} opacity={0.5} />
                ))}
              <path d={meanLine(hardPts) ?? ''} fill="none" stroke="var(--accent)" strokeWidth={2.75} strokeLinejoin="round" />
              {hardPts.map((v, i) => (
                <circle key={i} cx={x(i)} cy={y(v)} r={i === cursor ? 0 : 2.5} fill="var(--accent)" />
              ))}
              {easyPts.map((v, i) => (
                <circle key={i} cx={x(i)} cy={y(v)} r={i === cursor ? 0 : 2} fill="var(--text-2)" />
              ))}
            </g>

            {/* jump annotation: sits right of the jump, below chance, where no line runs */}
            {jump && jumpLayer !== null && (
              <g>
                <text x={x(jumpLayer) + 10} y={y(0.36)} className="num" fontSize={13} fontWeight={500} fill="var(--accent-ink)">
                  {`+${fmt(jump.d)}`}
                </text>
                <text x={x(jumpLayer) + 10} y={y(0.36) + 16} className="ltick" fill="var(--accent-ink)">
                  {`L${jumpLayer - 1} to L${jumpLayer}`}
                </text>
              </g>
            )}

            {/* cursor markers */}
            <circle cx={x(cursor)} cy={y(hardPts[cursor])} r={5} fill="var(--card)" stroke="var(--accent)" strokeWidth={2.25} />
            <circle cx={x(cursor)} cy={y(easyPts[cursor])} r={4.5} fill="var(--card)" stroke="var(--text-2)" strokeWidth={2} />

            {/* pointer capture */}
            <rect
              x={-M.left / 2}
              y={0}
              width={iw + M.left / 2 + M.right}
              height={ih + M.bottom}
              fill="transparent"
              onPointerMove={pointerLayer}
              onPointerDown={pointerLayer}
              style={{ cursor: 'crosshair', touchAction: 'pan-y' }}
            />
          </g>
        </svg>
      )}
      {w === 0 && <div style={{ height: h }} />}
    </div>
  )
}
