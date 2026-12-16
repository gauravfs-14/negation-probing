import { useState } from 'react'
import { Check, Copy } from '@phosphor-icons/react'

export function CopyBlock({ code, label }: { code: string; label: string }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const t = document.createElement('textarea')
      t.value = code
      document.body.appendChild(t)
      t.select()
      document.execCommand('copy')
      t.remove()
    }
    setDone(true)
    window.setTimeout(() => setDone(false), 1800)
  }
  return (
    <div className="rounded-xl border border-line bg-card">
      <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-5">
        <span className="text-xs text-muted">{label}</span>
        <button
          onClick={copy}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-line bg-raised px-2.5 text-[13px] text-ink transition-colors duration-150 hover:border-line-strong"
          aria-label={`Copy: ${label}`}
        >
          {done ? <Check size={18} weight="regular" /> : <Copy size={18} weight="regular" />}
          <span aria-live="polite">{done ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="scroll-thin overflow-x-auto p-5 font-mono text-[13px] leading-6 text-ink2" tabIndex={0} aria-label={label}>
        <code>{code}</code>
      </pre>
    </div>
  )
}
