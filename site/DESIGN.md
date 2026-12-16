# Design

## Design Read

Reading this as: research companion page for NLP researchers and reviewers, with a lab-instrument readout language, leaning toward Tailwind v4 utilities, IBM Plex Sans with Plex Mono, and restrained motion.

## Dials

- DESIGN_VARIANCE: 6. An asymmetric hero (text left, instrument right), a 7/5 findings split, a 7/5 method split and a 4/8 limits split. Nothing is centered.
- MOTION_INTENSITY: 3. One fade-and-rise on load, a fade when the chart changes model, color transitions on controls. All of it is off under `prefers-reduced-motion`.
- VISUAL_DENSITY: 5. A readout panel is allowed to be dense. The rest of the page breathes.

## Direction

- Product: a companion page that lets researchers and reviewers read, in under a minute, at which layer each fine-tuned BERT encoder begins to decode negated sentences, and then download the data.
- Character: exact, patient, quiet.
- World: a bench instrument and a layer stack read from L0 upward. Cool graphite and slate neutrals, one amber signal, nothing glows.
- Moments: the layerwise readout chart (hard and easy probe accuracy at layers 0 to L, with the amber jump at L9 in BERT-base) and the challenge-set explorer, where the negation cue and the sentiment word are marked in each sentence.
- Signature: layer indices set as small mono ticks, `L0 ... L12`, on every chart axis and in every readout.

## Rules the page follows

- Amber is the colour of hard items (negation flips the label). It appears on the hard line, the layer-9 jump, the hard-accuracy figure and the negation cue in the explorer. It is not used on buttons, links or borders.
- Easy items, benchmark accuracy and all chrome use one cool neutral ramp. Three text roles: primary, secondary, muted.
- IBM Plex Sans 400 and 500, IBM Plex Mono 400 and 500 for every number and layer tick. Sentence case. No uppercase tracked labels.
- Radii: controls 8, cards 16, chips and rows 6. Spacing on the 4px scale.
- The paper's Figure 1 is shown on a light plate in both themes because its colours are authored for white.
- Every number on the page is computed from `data/` at build time, except the few that exist only in the paper text, which live in `src/content.ts`.
