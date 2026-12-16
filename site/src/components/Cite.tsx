import { CopyBlock } from './CopyBlock'
import { BIBTEX, REPO_URL } from '../content'

export function Cite() {
  return (
    <>
      <section id="cite" className="border-t border-line bg-raised/40">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <div className="lg:col-span-4">
            <h2 className="text-2xl leading-[1.2] font-medium tracking-[-0.01em] sm:text-3xl">Cite</h2>
            <p className="mt-3 text-[15px] text-ink2">The manuscript is under review, so the entry is anonymous.</p>
          </div>
          <div className="lg:col-span-8">
            <CopyBlock code={BIBTEX} label="BibTeX" />
          </div>
        </div>
      </section>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-8 text-[13px] text-muted sm:px-8">
          <p>Code under the MIT license. Data, figures and paper under CC BY 4.0.</p>
          <a href={REPO_URL} className="text-ink2 underline decoration-line-strong underline-offset-4 hover:text-ink">
            github.com/gauravfs-14/negation-probing
          </a>
        </div>
      </footer>
    </>
  )
}
