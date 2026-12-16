import { useMemo, useState } from 'react'
import { PHEN_GROUP, PHEN_LABEL, PHEN_ORDER, items, parseItem } from '../lib/data'
import { Segmented } from './Segmented'

type G = 'all' | 'easy' | 'hard'

const counts = (g: G) => items.filter((i) => g === 'all' || i.group === g).length

export function Explorer() {
  const [group, setGroup] = useState<G>('hard')
  const [phen, setPhen] = useState<string | null>(null)

  const phens = PHEN_ORDER.filter((p) => group === 'all' || PHEN_GROUP[p] === group)
  const shown = useMemo(
    () => items.filter((i) => (group === 'all' || i.group === group) && (phen === null || i.phen === phen)),
    [group, phen],
  )

  const setG = (g: G) => {
    setGroup(g)
    setPhen(null)
  }

  return (
    <div className="mt-8 rounded-2xl border border-line bg-card">
      <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
        <Segmented
          label="Group"
          value={group}
          onChange={setG}
          options={[
            { value: 'all', label: `All ${counts('all')}` },
            { value: 'easy', label: `Easy ${counts('easy')}` },
            { value: 'hard', label: `Hard ${counts('hard')}` },
          ]}
        />
        <div>
          <div className="mb-1 text-xs text-muted" id="phen-label">
            Phenomenon
          </div>
          <div role="group" aria-labelledby="phen-label" className="flex flex-wrap gap-1.5">
            <Chip on={phen === null} onClick={() => setPhen(null)}>
              Any
            </Chip>
            {phens.map((p) => (
              <Chip key={p} on={phen === p} onClick={() => setPhen(phen === p ? null : p)}>
                {PHEN_LABEL[p]} <span className="num text-muted">{items.filter((i) => i.phen === p).length}</span>
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-4 pt-3 text-xs text-muted sm:px-5">
        <span>
          <span className="num text-ink2">{shown.length}</span> of {items.length} sentences
        </span>
        <span className="hidden sm:inline">Word is the sentiment word. Gold is the label.</span>
      </div>

      <ul
        className="scroll-thin mt-2 max-h-[440px] overflow-y-auto px-2 pb-2 sm:px-3"
        tabIndex={0}
        aria-label={`Challenge sentences, ${shown.length} shown`}
      >
        <li className="sticky top-0 z-[1] grid grid-cols-[1fr_72px] items-center gap-3 bg-card px-2 py-2 text-xs text-muted sm:grid-cols-[minmax(0,30rem)_96px_96px]">
          <span>Sentence</span>
          <span className="hidden sm:block">Word</span>
          <span>Gold</span>
        </li>
        {shown.map((it, idx) => {
          const p = parseItem(it)
          const conflict = p.adjPol !== it.label
          return (
            <li
              key={idx}
              className="grid min-h-10 grid-cols-[1fr_72px] items-center gap-3 rounded-md px-2 py-1.5 text-[15px] odd:bg-raised/50 sm:h-9 sm:grid-cols-[minmax(0,30rem)_96px_96px] sm:py-0"
            >
              <span className="sm:truncate">
                {p.before}
                {p.cue && <mark className="rounded-[3px] bg-[var(--accent-wash)] px-0.5 text-ink underline decoration-accent decoration-2 underline-offset-[3px]">{p.cue}</mark>}
                {p.mid}
                <span className="font-medium underline decoration-line-strong decoration-dotted decoration-1 underline-offset-[3px]">{p.adj}</span>
                {p.after}
              </span>
              <span className={'num hidden text-xs sm:block ' + (conflict ? 'text-ink' : 'text-muted')}>{p.adjPol ? '+ positive' : '- negative'}</span>
              <span className="num text-xs text-ink">{it.label ? '+ positive' : '- negative'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={
        'h-8 cursor-pointer rounded-md border px-2.5 text-[13px] whitespace-nowrap transition-colors duration-150 ' +
        (on ? 'border-ink bg-ink text-bg [&_span]:!text-bg' : 'border-line bg-card text-ink2 hover:border-line-strong hover:text-ink')
      }
    >
      {children}
    </button>
  )
}
