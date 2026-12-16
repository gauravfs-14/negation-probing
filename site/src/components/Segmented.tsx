import { useRef } from 'react'

interface Props<T extends string> {
  label: string
  value: T
  options: { value: T; label: string; hint?: string }[]
  onChange: (v: T) => void
}

// Radio group styled as a segmented control, with roving tabindex and arrow keys.
export function Segmented<T extends string>({ label, value, options, onChange }: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const idx = options.findIndex((o) => o.value === value)
  const onKey = (e: React.KeyboardEvent) => {
    let n = idx
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (idx + 1) % options.length
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (idx - 1 + options.length) % options.length
    else return
    e.preventDefault()
    onChange(options[n].value)
    refs.current[n]?.focus()
  }
  return (
    <div className="min-w-0">
      <div className="mb-1 text-xs text-muted" id={`seg-${label}`}>
        {label}
      </div>
      <div
        role="radiogroup"
        aria-labelledby={`seg-${label}`}
        onKeyDown={onKey}
        className="inline-flex max-w-full rounded-lg border border-line bg-raised p-0.5"
      >
        {options.map((o, i) => {
          const on = o.value === value
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el
              }}
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              title={o.hint}
              onClick={() => onChange(o.value)}
              className={
                'h-8 cursor-pointer rounded-md px-3 text-[13px] whitespace-nowrap transition-colors duration-150 ease-out-soft ' +
                (on
                  ? 'bg-card font-medium text-ink shadow-[0_1px_2px_rgb(0_0_0/0.12),inset_0_0_0_1px_var(--line)]'
                  : 'text-ink2 hover:text-ink')
              }
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
