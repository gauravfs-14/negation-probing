"""Data figures for the layerwise negation-probing paper.

Run from the repository root:
    uv run --with matplotlib --with pandas --with numpy --with scipy python scripts/make_figures.py

Inputs (the only data source for every plotted value):
    data/layerwise_results.csv  one row per dataset x model x seed x layer:
                                easy/hard challenge-set probe accuracy, probe dev
                                accuracy and fine-tuned benchmark accuracy (DevAcc)
    data/mcnemar.csv            BERT-base layer-6 vs layer-9 exact McNemar tests
                                (b = right at 6, wrong at 9; c = wrong at 6, right at 9)

Outputs (vector PDF, fonts embedded as TrueType, drawn at final print size):
    figures/fig_layerwise.pdf   Fig. 2, full width (7.16 in)
    figures/fig_diagnostic.pdf  Fig. 3, full width (7.16 in)

Fig. 1 is a TikZ diagram shipped as figures/fig_method.pdf; scripts/sync_from_paper.sh
exports its PNG and SVG. This script also writes PNG (200 dpi) and SVG for Figs. 2 and 3.

Spread is the population standard deviation over the five seeds (ddof=0), the
same convention as Table I. Optional QA: set QA_DIR to write panel-alignment
reports (requires an audit_panel_alignment helper on
FIGURE_QA_SCRIPTS).
"""
import os
import sys

import numpy as np
import pandas as pd
import matplotlib as mpl
import matplotlib.pyplot as plt
from matplotlib.transforms import ScaledTranslation

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # repository root
DATA = os.path.join(HERE, "data")
FIG = os.path.join(HERE, "figures")
QA_DIR = os.environ.get("QA_DIR")

PAGE_W = 7.16  # full text width (figure*), inches

MODELS = ["BERT-mini", "BERT-small", "BERT-medium", "BERT-base"]
DATASETS = ["SST-2", "IMDB"]

# Palette shared with the TikZ diagram (fig_method.tex).
INK = "#1E2A38"
MUTED = "#5D6773"
LIGHT = "#A9AEB4"
SEP = "#E3E5E8"
EASY = "#2F6878"     # slate teal: polarity-aligned items
HARD = "#B8742A"     # ochre: polarity-conflicting items
GAP = "#F3EBDD"      # sand: easy-minus-hard gap
DEV = "#7C8691"      # gray: fine-tuned benchmark accuracy
ACCENT = "#C8341F"   # single red accent for the key outcome

FS = 7.0      # base text size at print (pt)
FS_S = 6.5    # smallest text size at print (pt)

mpl.rcParams.update({
    "font.family": "sans-serif",
    "font.sans-serif": ["Arial", "Helvetica", "Nimbus Sans", "DejaVu Sans"],
    "mathtext.fontset": "custom",
    "mathtext.rm": "Arial",
    "mathtext.it": "Arial:italic",
    "mathtext.bf": "Arial:bold",
    "pdf.fonttype": 42,
    "ps.fonttype": 42,
    "svg.fonttype": "none",
    "svg.hashsalt": "negation-probing",  # deterministic SVG ids
    "font.size": FS,
    "axes.titlesize": FS,
    "axes.labelsize": FS,
    "xtick.labelsize": FS_S,
    "ytick.labelsize": FS_S,
    "legend.fontsize": FS_S,
    "legend.frameon": False,
    "text.color": INK,
    "axes.labelcolor": INK,
    "axes.edgecolor": MUTED,
    "axes.linewidth": 0.6,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.grid": False,
    "xtick.color": MUTED,
    "ytick.color": MUTED,
    "xtick.labelcolor": INK,
    "ytick.labelcolor": INK,
    "xtick.major.width": 0.6,
    "ytick.major.width": 0.6,
    "xtick.major.size": 2.2,
    "ytick.major.size": 2.2,
    "xtick.major.pad": 1.8,
    "ytick.major.pad": 1.8,
    "lines.linewidth": 1.1,
    "lines.markersize": 2.6,
    "savefig.dpi": 600,
})


def load():
    df = pd.read_csv(os.path.join(DATA, "layerwise_results.csv"))
    mc = pd.read_csv(os.path.join(DATA, "mcnemar.csv"))
    # integrity: complete design, 5 seeds per configuration
    n = df.groupby(["dataset", "model", "layer"]).seed.nunique()
    assert (n == 5).all(), "expected 5 seeds for every dataset/model/layer"
    assert set(df.dataset) == set(DATASETS) and set(df.model) == set(MODELS)
    assert len(mc) == 10 and set(mc.model) == {"BERT-base"}
    return df, mc


def panel_label(ax, letter, title=None, sub=None, dy_pt=4.0):
    """Bold lowercase letter + bold title (+ muted subtitle) at a fixed point offset."""
    tr = ax.transAxes + ScaledTranslation(0, dy_pt / 72, ax.figure.dpi_scale_trans)
    ax.text(0, 1, letter, transform=tr, ha="left", va="bottom", fontsize=8.5,
            fontweight="bold", color=INK)
    if title:
        tr2 = ax.transAxes + ScaledTranslation(9.5 / 72, dy_pt / 72, ax.figure.dpi_scale_trans)
        t = ax.text(0, 1, title, transform=tr2, ha="left", va="bottom", fontsize=7.5,
                    fontweight="bold", color=INK)
        if sub:
            ax.figure.canvas.draw()
            bb = t.get_window_extent().transformed(ax.figure.dpi_scale_trans.inverted())
            x0 = ax.get_window_extent().transformed(ax.figure.dpi_scale_trans.inverted()).x0
            tr3 = ax.transAxes + ScaledTranslation(bb.x1 - x0 + 3.5 / 72, dy_pt / 72,
                                                   ax.figure.dpi_scale_trans)
            ax.text(0, 1, sub, transform=tr3, ha="left", va="bottom", fontsize=FS, color=MUTED)


def alignment_gate(fig, stem, **kw):
    if not QA_DIR:
        return
    if not os.environ.get("FIGURE_QA_SCRIPTS"):
        return
    sys.path.insert(0, os.environ["FIGURE_QA_SCRIPTS"])
    try:
        from audit_panel_alignment import require_matplotlib_panel_alignment
    except ImportError:
        return
    os.makedirs(QA_DIR, exist_ok=True)
    rep = require_matplotlib_panel_alignment(
        fig, json_out=os.path.join(QA_DIR, f"{stem}.alignment.json"),
        overlay_svg=os.path.join(QA_DIR, f"{stem}.alignment.svg"),
        tolerance_pt=1.5, gutter_tolerance_pt=1.5, strict=True, **kw)
    print(f"{stem}: panel alignment {rep.get('verdict', rep.get('status'))}")


def save(fig, stem):
    fig.savefig(os.path.join(FIG, f"{stem}.pdf"))
    if QA_DIR:
        fig.savefig(os.path.join(QA_DIR, f"{stem}.png"), dpi=300)
    plt.close(fig)


def seed_stats(d, col):
    g = d.groupby("layer")[col]
    return g.mean().values, g.std(ddof=0).values


# ---------------------------------------------------------------- Figure 2
def fig_layerwise(df):
    """Easy vs hard probe accuracy per layer; columns = encoders, rows = datasets."""
    fig, axes = plt.subplots(2, 4, figsize=(PAGE_W, 2.62), sharey=True, layout="constrained")
    fig.get_layout_engine().set(w_pad=2 / 72, h_pad=2 / 72, wspace=0.035, hspace=0.06)
    for r, ds in enumerate(DATASETS):
        for c, m in enumerate(MODELS):
            ax = axes[r, c]
            d = df[(df.dataset == ds) & (df.model == m)]
            L = np.array(sorted(d.layer.unique()))
            em, es = seed_stats(d, "easy")
            hm, hs = seed_stats(d, "hard")
            ax.fill_between(L, hm, em, color=GAP, lw=0, zorder=0)
            ax.axhline(0.5, color=LIGHT, lw=0.6, ls=(0, (2.5, 2)), zorder=1)
            ax.fill_between(L, np.clip(em - es, 0, 1), np.clip(em + es, 0, 1), color=EASY,
                            alpha=0.22, lw=0, zorder=2)
            ax.fill_between(L, np.clip(hm - hs, 0, 1), np.clip(hm + hs, 0, 1), color=HARD,
                            alpha=0.25, lw=0, zorder=2)
            ax.plot(L, em, "-o", color=EASY, mec="white", mew=0.3, zorder=4)
            ax.plot(L, hm, "-o", color=HARD, mec="white", mew=0.3, zorder=4)

            if m == "BERT-base":
                ls = int(d.groupby("layer").hard.mean().diff().idxmax())  # breakthrough layer of the mean curve
                ax.axvline(ls, color=ACCENT, lw=0.7, zorder=3)
                ax.text(ls + 0.35, 0.06, f"ℓ* = {ls}", color=ACCENT,
                        fontsize=FS, fontweight="bold", ha="left", va="bottom")

            # direct labels, first panel only
            if r == 0 and c == 0:
                ax.text(2.0, em[2] - 0.09, "Easy", color=EASY, fontsize=FS, fontweight="bold",
                        ha="center", va="top")
                ax.text(3.0, hm[3] + hs[3] + 0.05, "Hard", color=HARD, fontsize=FS,
                        fontweight="bold", ha="center", va="bottom")
                ax.text(3.0, 0.64, "gap", color=MUTED, fontsize=FS_S, style="italic",
                        ha="center", va="center")
            if r == 1 and c == 0:
                ax.text(L[-1], 0.5 + 0.03, "chance", color=MUTED, fontsize=FS_S,
                        ha="right", va="bottom")

            ax.set_ylim(0, 1.03)
            ax.set_yticks([0, 0.5, 1])
            ax.set_yticklabels(["0", "0.5", "1"])
            ax.set_xlim(L[0] - 0.25, L[-1] + 0.25)
            ax.set_xticks(L if len(L) <= 9 else L[::2])
            ax.spines["left"].set_bounds(0, 1)
            if r == 0:
                panel_label(ax, "abcd"[c], m, f"{len(L) - 1} layers")
            if r == 1:
                ax.set_xlabel("Layer", labelpad=1.5)
            if c == 0:
                ax.set_ylabel("Probe accuracy", labelpad=2)
                tr = ax.transAxes + ScaledTranslation(-34 / 72, 0, fig.dpi_scale_trans)
                ax.text(0, 0.5, ds, transform=tr, rotation=90, ha="center", va="center",
                        fontsize=FS, fontweight="bold", color=INK)
    fig.canvas.draw()
    alignment_gate(fig, "fig_layerwise", require_panel_labels=False)
    save(fig, "fig_layerwise")


# ---------------------------------------------------------------- Figure 3
def row_layout(groups, gap=0.6):
    """y positions for grouped dot-plot rows (top to bottom)."""
    ypos, y = [], 0.0
    for n in groups:
        ypos.append(np.arange(n) + y)
        y += n + gap
    return ypos


def group_frame(ax, ypos, names, label_dx_pt=-50):
    """Light separator between groups and bold rotated group labels at the left."""
    for k in range(len(ypos) - 1):
        ax.axhline((ypos[k][-1] + ypos[k + 1][0]) / 2, color=SEP, lw=0.6, zorder=0)
    tr = ax.get_yaxis_transform() + ScaledTranslation(label_dx_pt / 72, 0, ax.figure.dpi_scale_trans)
    for yy, name in zip(ypos, names):
        ax.text(0, yy.mean(), name, transform=tr, ha="center", va="center", rotation=90,
                fontsize=FS, fontweight="bold", color=INK)


def right_col(ax, x, y, s, header=False, dx_pt=0, **kw):
    tr = ax.get_yaxis_transform() + ScaledTranslation(dx_pt / 72, 0, ax.figure.dpi_scale_trans)
    ax.text(x, y, s, transform=tr, ha="right", va="bottom" if header else "center",
            fontsize=FS_S if header else FS, **kw)


def fig_diagnostic(df, mc):
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(PAGE_W, 2.0), width_ratios=[1.32, 1],
                                 layout="constrained")
    fig.get_layout_engine().set(w_pad=2 / 72, h_pad=2 / 72, wspace=0.06)

    # ---- a: benchmark accuracy vs last-layer hard accuracy, per encoder
    last = df.sort_values("layer").groupby(["dataset", "model", "seed"]).tail(1)
    ypa = row_layout([len(MODELS)] * len(DATASETS))
    labels_a = []
    for ds, yy in zip(DATASETS, ypa):
        g = last[last.dataset == ds].groupby("model")
        dev, hm, hs = g.finetune_dev.mean(), g.hard.mean(), g.hard.std(ddof=0)
        for m, yi in zip(MODELS, yy):
            ax.plot([hm[m], dev[m]], [yi, yi], color="#D5D9DD", lw=2.0, solid_capstyle="round", zorder=1)
            ax.errorbar(hm[m], yi, xerr=hs[m], fmt="o", color=HARD, ms=3.6, mec="white", mew=0.4,
                        elinewidth=0.8, capsize=0, zorder=3)
            ax.plot(dev[m], yi, "D", color=DEV, ms=3.1, mec="white", mew=0.4, zorder=3)
            right_col(ax, 1, yi, f"{dev[m] - hm[m]:.2f}", dx_pt=26, fontweight="bold", color=ACCENT)
            labels_a.append(m)
            if m == MODELS[0] and ds == DATASETS[0]:
                top = (hm[m], dev[m])
    group_frame(ax, ypa, DATASETS, label_dx_pt=-52)
    ya = np.concatenate(ypa)
    ax.vlines(0.5, ya[0] - 0.45, ya[-1] + 0.6, color=LIGHT, lw=0.6, ls=(0, (2.5, 2)), zorder=0)
    ax.text(top[0], ya[0] - 0.62, "Hard probe", color=HARD, fontsize=FS_S, fontweight="bold",
            ha="center", va="bottom")
    ax.text(top[1], ya[0] - 0.62, "DevAcc", color=DEV, fontsize=FS_S, fontweight="bold",
            ha="center", va="bottom")
    right_col(ax, 1, ya[0] - 0.62, "Diff.", header=True, dx_pt=26, fontweight="bold", color=ACCENT)
    ax.set_yticks(ya)
    ax.set_yticklabels(labels_a)
    ax.tick_params(axis="y", length=0, pad=2)
    ax.spines["left"].set_visible(False)
    ax.set_ylim(ya[-1] + 0.6, ya[0] - 1.1)
    ax.set_xlim(0, 1)
    ax.set_xticks([0, 0.25, 0.5, 0.75, 1])
    ax.set_xticklabels(["0", "0.25", "0.5", "0.75", "1"])
    ax.set_xlabel("Accuracy, last layer (mean ± 1 SD, 5 seeds)", labelpad=1.5)
    panel_label(ax, "a", "Benchmark accuracy hides the shortcut")

    # ---- b: paired layer-6 vs layer-9 hard accuracy per seed, BERT-base
    ypb = row_layout([5, 5])
    labels_b = []
    for ds, yy in zip(DATASETS, ypb):
        d = mc[mc.dataset == ds].sort_values("seed")
        assert len(d) == len(yy)
        for (_, r), yi in zip(d.iterrows(), yy):
            bx.annotate("", xy=(r.acc9 - 0.018, yi), xytext=(r.acc6 + 0.018, yi),
                        arrowprops=dict(arrowstyle="-|>", color="#C3C8CD", lw=0.8,
                                        mutation_scale=5, shrinkA=0, shrinkB=0), zorder=1)
            bx.plot(r.acc6, yi, "o", color=HARD, ms=3.4, mec="white", mew=0.4, zorder=3)
            bx.plot(r.acc9, yi, "o", color=ACCENT, ms=3.4, mec="white", mew=0.4, zorder=3)
            right_col(bx, 1, yi, f"{int(r.c)}", dx_pt=24, color=INK)
            right_col(bx, 1, yi, f"{int(r.b)}", dx_pt=44, color=INK)
            labels_b.append(f"seed {int(r.seed)}")
        if ds == DATASETS[0]:
            top = (d.acc6.iloc[0], d.acc9.iloc[0])
    group_frame(bx, ypb, DATASETS, label_dx_pt=-38)
    yb = np.concatenate(ypb)
    bx.vlines(0.5, yb[0] - 0.45, yb[-1] + 0.6, color=LIGHT, lw=0.6, ls=(0, (2.5, 2)), zorder=0)
    bx.text(top[0], yb[0] - 0.62, "Layer 6", color=HARD, fontsize=FS_S, fontweight="bold",
            ha="center", va="bottom")
    bx.text(top[1] + 0.02, yb[0] - 0.62, "Layer 9", color=ACCENT, fontsize=FS_S, fontweight="bold",
            ha="right", va="bottom")
    right_col(bx, 1, yb[0] - 0.62, "Fixed", header=True, dx_pt=24, fontweight="bold", color=INK)
    right_col(bx, 1, yb[0] - 0.62, "Lost", header=True, dx_pt=44, fontweight="bold", color=INK)
    bx.set_yticks(yb)
    bx.set_yticklabels(labels_b)
    bx.tick_params(axis="y", length=0, pad=2)
    bx.spines["left"].set_visible(False)
    bx.set_ylim(yb[-1] + 0.6, yb[0] - 1.1)
    bx.set_xlim(0, 1)
    bx.set_xticks([0, 0.25, 0.5, 0.75, 1])
    bx.set_xticklabels(["0", "0.25", "0.5", "0.75", "1"])
    bx.set_xlabel("Hard accuracy, BERT-base probe", labelpad=1.5)
    panel_label(bx, "b", "Layer 6 → 9, every seed")
    fig.canvas.draw()
    alignment_gate(fig, "fig_diagnostic", require_panel_labels=True)
    save(fig, "fig_diagnostic")


if __name__ == "__main__":
    df, mc = load()
    fig_layerwise(df)
    fig_diagnostic(df, mc)
    print("done")
