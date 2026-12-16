import { useState } from 'react'
import { FilePdf, List, X } from '@phosphor-icons/react'

const links = [
  { href: '#findings', label: 'Findings' },
  { href: '#method', label: 'Method' },
  { href: '#data', label: 'Data' },
  { href: '#cite', label: 'Cite' },
]
const paperHref = `${import.meta.env.BASE_URL}paper.pdf`

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between px-5 sm:px-8">
        <a href="#top" className="text-[17px] font-medium tracking-[-0.005em] text-ink">
          negation-probing
        </a>
        <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-[14px] text-ink2 transition-colors duration-150 hover:text-ink">
              {l.label}
            </a>
          ))}
          <a
            href={paperHref}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-3 text-[13px] text-ink transition-colors duration-150 hover:bg-raised"
          >
            <FilePdf size={18} weight="regular" />
            Paper (PDF)
          </a>
        </nav>
        <button
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-line-strong text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={18} weight="regular" /> : <List size={18} weight="regular" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Sections" className="fade border-t border-line bg-bg px-5 pb-4 md:hidden">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="flex h-11 items-center text-[15px] text-ink2">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a href={paperHref} className="flex h-11 items-center gap-2 text-[15px] text-ink">
                <FilePdf size={18} weight="regular" />
                Paper (PDF)
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
