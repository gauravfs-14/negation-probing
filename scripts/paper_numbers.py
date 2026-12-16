"""Compute every number reported in the paper from data/*.csv.

Prints the Table I rows (LaTeX) and the statistics quoted in the text, so the
manuscript can be checked or updated against the data in one place.

Run from the repository root: uv run --with pandas --with numpy python scripts/paper_numbers.py [DATA_DIR]
"""
import sys

import numpy as np
import pandas as pd

D = sys.argv[1] if len(sys.argv) > 1 else "data"
df = pd.read_csv(f"{D}/layerwise_results.csv")
mc = pd.read_csv(f"{D}/mcnemar.csv")
MODELS = ["BERT-mini", "BERT-small", "BERT-medium", "BERT-base"]


def per_seed(d):
    """One row per seed with the per-run statistics used in Table I."""
    rows = []
    for seed, g in d.groupby("seed"):
        g = g.sort_values("layer")
        hard, easy = g.hard.to_numpy(), g.easy.to_numpy()
        last = len(hard) - 1
        rows.append({
            "seed": seed,
            "dev": g.finetune_dev.iloc[0],
            "best_hard": hard.max(),
            "best_layer": int(np.argmax(hard)),
            "hard_last": hard[last],
            "easy_last": easy[last],
            "gap_last": easy[last] - hard[last],
            "break": int(np.argmax(np.diff(hard)) + 1),  # Eq. 2: argmax over l>=1 of hard[l]-hard[l-1]
        })
    return pd.DataFrame(rows)


stats = {}
for ds in ["SST-2", "IMDB"]:
    for m in MODELS:
        stats[(ds, m)] = per_seed(df[(df.dataset == ds) & (df.model == m)])


def ms(x, d=3):
    return f"{x.mean():.{d}f}", f"{x.std(ddof=0):.{d}f}"


print("% Table I rows (bold = best per dataset is applied by hand)")
for ds in ["SST-2", "IMDB"]:
    for m in MODELS:
        s = stats[(ds, m)]
        bl = s.best_layer
        cells = [ms(s.dev), ms(s.best_hard), None, ms(s.hard_last), ms(s.easy_last), ms(s.gap_last), ms(s["break"], 1)]
        out = []
        for c in cells:
            out.append(f"{int(np.median(bl))} [{bl.min()}, {bl.max()}]" if c is None else f"\\pmsd{{{c[0]}}}{{{c[1]}}}")
        print(f"{ds:5s} & {m:11s} & " + " & ".join(out) + " \\\\")

print("\n% Text numbers")
for ds in ["SST-2", "IMDB"]:
    devs = [stats[(ds, m)].dev.mean() for m in MODELS]
    print(f"{ds}: DevAcc range {min(devs):.3f}-{max(devs):.3f}; shallow (mini..medium) {min(devs[:3]):.3f}-{max(devs[:3]):.3f}")
    for m in MODELS:
        s = stats[(ds, m)]
        print(f"  {m}: break layers {sorted(s['break'].tolist())}, best layers {sorted(s.best_layer.tolist())}, "
              f"min easy@last {s.easy_last.min():.3f}")
gaps = [stats[(ds, m)].gap_last.mean() for ds in ["SST-2", "IMDB"] for m in MODELS[:3]]
hl = [stats[(ds, m)].hard_last.mean() for ds in ["SST-2", "IMDB"] for m in MODELS]
el = [stats[(ds, m)].easy_last.mean() for ds in ["SST-2", "IMDB"] for m in MODELS]
print(f"shallow-model gap@last range {min(gaps):.2f}-{max(gaps):.2f}; min hard@last {min(hl):.3f}; min easy@last (mean) {min(el):.3f}")

print("\n% Layerwise means (per layer), BERT-base")
for ds in ["SST-2", "IMDB"]:
    g = df[(df.dataset == ds) & (df.model == "BERT-base")].groupby("layer")[["easy", "hard"]].agg(["mean", "max"])
    print(ds)
    print(g.round(3).to_string())

print("\n% McNemar (BERT-base, layer 6 vs 9)")
for ds in ["SST-2", "IMDB"]:
    d = mc[mc.dataset == ds]
    print(f"{ds}: acc6 {d.acc6.min():.3f}-{d.acc6.max():.3f} -> acc9 {d.acc9.min():.3f}-{d.acc9.max():.3f}; "
          f"fixed(c) {d.c.min()}-{d.c.max()}; lost(b) {d.b.min()}-{d.b.max()}; p {d.p.min():.1e}..{d.p.max():.1e}")
print(f"all p max: {mc.p.max():.1e}")
