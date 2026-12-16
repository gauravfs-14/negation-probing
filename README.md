# Layerwise negation probing of sentiment Transformers

Companion repository for the paper **"When Accuracy Hides Shortcuts: Layerwise Negation Probing of Sentiment Transformers"**.

Website: https://gauravfs-14.github.io/negation-probing/

## The question

A sentiment classifier can score well on a benchmark while deciding mostly from the polarity of single words. That shortcut fails when negation reverses a sentence ("not bad"). At which layer of a fine-tuned encoder does the correct label of such a sentence become linearly decodable, and does it happen at all in smaller models?

## The result

The method pairs 400 template sentences with a logistic-regression probe at every encoder layer. Easy items have a sentiment word that agrees with the label. Hard items have negation that makes it disagree. It was applied to four BERT encoders (4 to 12 layers) fine-tuned on SST-2 and on IMDB, five seeds each.

- All models solve the easy items.
- Only the 12-layer BERT-base reaches high hard accuracy, through a sharp rise at layer 9 in nine of ten runs (layer 8 in the tenth).
- Paired exact McNemar tests confirm that the change from layer 6 to layer 9 is large and consistent across items.
- Shallower encoders keep last-layer gaps of 0.41-0.80 between easy and hard accuracy, despite 0.82-0.89 benchmark accuracy.

## What is in this repository

The repository contains the challenge set, the per-layer probe results, the McNemar tests, and the scripts that redraw the figures and recompute the numbers. It does not contain model checkpoints, notebooks or the training code.

| Path | What it is |
| --- | --- |
| `paper/paper.pdf` | The paper (anonymous version) |
| `data/layerwise_results.csv` | Easy and hard probe accuracy at every layer, per dataset, model and seed |
| `data/mcnemar.csv` | BERT-base layer 6 versus layer 9 exact McNemar tests, one row per run |
| `data/challenge_set.json` | The 400 challenge sentences: `text`, `label` (1 positive, 0 negative), `group` (`easy` or `hard`), `phen` (phenomenon) |
| `data/challenge_set.csv` | The same challenge set as a table |
| `data/challenge_set_summary.csv` | Counts by group, phenomenon and label |
| `figures/` | Paper figures as PDF, with PNG (200 dpi) and SVG exports |
| `scripts/make_figures.py` | Redraws Figures 2 and 3 from `data/` |
| `scripts/paper_numbers.py` | Recomputes every number in the paper from `data/` |
| `scripts/sync_from_paper.sh` | Refreshes this repository from the paper folder |
| `site/` | Source of the website (Vite, React, TypeScript, Tailwind CSS) |
| `UPDATING.md` | How to update the companion when the paper changes |

### The challenge set

All 400 sentences are identical in every run: every model, seed and dataset was scored on the same file, which is `data/challenge_set.json`. It has 120 easy items (plain statements) and 280 hard items (160 with local negation, 120 with neg-raising frames). Labels are balanced, 200 each.

| `phen` | Group | Count | Example |
| --- | --- | --- | --- |
| `base_pos` | easy | 60 | The meal is good. |
| `base_neg` | easy | 60 | The meal is bad. |
| `not_neg` | hard | 80 | This movie is not bad. |
| `not_pos` | hard | 80 | The meal was not great. |
| `neg_raising_neg` | hard | 60 | I don't think this film is poor. |
| `neg_raising_pos` | hard | 60 | I do not believe the meal seems excellent. |

## Rebuild the figures

Run from the repository root:

```bash
uv run --with matplotlib --with pandas --with numpy --with scipy python scripts/make_figures.py
uv run --with pandas --with numpy python scripts/paper_numbers.py
```

The first command writes `fig_layerwise` and `fig_diagnostic` as PDF, PNG and SVG into `figures/`. The second prints the table rows and the statistics quoted in the text.

## Run the website locally

```bash
cd site
pnpm install
pnpm dev
```

The site reads `data/` directly at build time, so changing a CSV changes the charts.

## Cite

```bibtex
@misc{negationprobing2026,
  title  = {When Accuracy Hides Shortcuts: Layerwise Negation Probing of Sentiment Transformers},
  author = {Anonymous},
  year   = {2026},
  note   = {Manuscript under review}
}
```

## License

Code is under the MIT license (`LICENSE`). Data, figures and the paper PDF are under CC BY 4.0 (`LICENSE-DATA`).
