import methodFig from '../../../figures/fig_method.svg'
import { CHALLENGE, PROBE, TRAINING } from '../content'
import { items } from '../lib/data'
import { Explorer } from './Explorer'

export function Method() {
  const easy = items.filter((i) => i.group === 'easy').length
  const hard = items.length - easy
  const local = items.filter((i) => i.phen.startsWith('not_')).length
  const raising = items.filter((i) => i.phen.startsWith('neg_raising')).length
  const steps = [
    {
      h: 'Build the challenge set',
      b: `${items.length} sentences from ${CHALLENGE.subjects} subjects, ${CHALLENGE.copulas} copulas and two lists of ${CHALLENGE.adjectivesPerPolarity} adjectives. ${easy} easy items are plain statements. ${hard} hard items are negated: ${local} with local not, ${raising} with neg-raising frames. Labels are balanced.`,
    },
    {
      h: 'Fine-tune four encoders',
      b: `BERT-mini, small, medium and base on SST-2 and on IMDB, ${TRAINING.trainSample} training examples, ${TRAINING.epochs} epochs, seeds ${TRAINING.seeds}.`,
    },
    {
      h: 'Freeze and read every layer',
      b: 'The [CLS] hidden state at layers 0 to L. Layer 0 is the embedding output, where every probe sits at chance.',
    },
    {
      h: 'Fit one linear probe per layer',
      b: `Logistic regression with balanced class weights on ${PROBE.sample} task examples. The probe never sees a challenge item in training.`,
    },
    {
      h: 'Score easy and hard apart',
      b: 'Report hard accuracy, the easy minus hard gap, and the breakthrough layer, the layer with the largest one-layer rise in hard accuracy. For BERT-base, compare the layer 6 and layer 9 probes with an exact McNemar test.',
    },
  ]
  return (
    <section id="method" className="border-t border-line bg-raised/40">
      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="max-w-3xl text-3xl leading-[1.15] font-medium tracking-[-0.01em] sm:text-4xl">One linear probe per layer, scored on sentences where the sentiment word and the label disagree</h2>

        <figure className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-line bg-[var(--plate)] p-3 sm:p-5">
              <img
                src={methodFig}
                width={702}
                height={468}
                loading="lazy"
                alt="Diagram of the diagnostic. Panel a: task data fine-tunes and fits probes, the challenge set scores them; a frozen encoder feeds one linear probe per layer, from the embedding at layer 0 to layer L, and each probe is read out as easy accuracy, hard accuracy, gap and breakthrough layer. Panel b: easy items such as 'The meal is good' have an adjective that agrees with the label; hard items such as 'This movie is not bad' have negation that flips the label."
                className="h-auto w-full"
              />
            </div>
            <figcaption className="mt-3 text-[13px] leading-5 text-muted">
              Figure 1 of the paper. Easy and hard membership is set by the template and the label, never by model predictions.
            </figcaption>
          </div>

          <ol className="flex flex-col gap-6 lg:col-span-5">
            {steps.map((s) => (
              <li key={s.h} className="border-l border-line-strong pl-4">
                <h3 className="text-base font-medium">{s.h}</h3>
                <p className="mt-1 text-[15px] leading-6 text-ink2">{s.b}</p>
              </li>
            ))}
          </ol>
        </figure>

        <div className="mt-20">
          <h3 className="text-2xl leading-[1.2] font-medium tracking-[-0.01em]">Browse the challenge set</h3>
          <p className="mt-2 max-w-[40rem] text-ink2">
            Every sentence, with its gold label. Hard items contain a sentiment word whose polarity is the opposite of the label, because of the negation.
          </p>
          <Explorer />
        </div>
      </div>
    </section>
  )
}
