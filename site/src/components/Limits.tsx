import { LIMITATIONS } from '../content'

export function Limits() {
  return (
    <section id="limits" className="border-t border-line">
      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-24">
        <h2 className="max-w-3xl text-2xl leading-[1.2] font-medium tracking-[-0.01em] sm:text-3xl">What the numbers do not show</h2>
        <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {LIMITATIONS.map((l) => (
            <div key={l.head} className="border-t border-line-strong pt-4">
              <dt className="text-base font-medium">{l.head}</dt>
              <dd className="mt-2 text-[15px] leading-6 text-ink2">{l.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
