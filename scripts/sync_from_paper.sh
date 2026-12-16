#!/usr/bin/env bash
# Refresh this repository from the paper's source folder.
# Usage: scripts/sync_from_paper.sh [path/to/paper.pdf]
# Set ALLOW_NAMED=1 to accept a non-anonymous PDF after the review period.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# Source locations live in scripts/sync.local.env (not committed). Example:
#   SRC=$HOME/path/to/paper-folder          folder with main.pdf, data/, figures/, make_figures.py, paper_numbers.py
#   RUNS=$HOME/path/to/runs                 optional: folder of per-run challenge_set.json files, used for a check only
[ -f "$ROOT/scripts/sync.local.env" ] && source "$ROOT/scripts/sync.local.env"
SRC="${SRC:-}"
RUNS="${RUNS:-}"
[ -n "$SRC" ] || { echo "Set SRC (the paper's source folder), for example in scripts/sync.local.env" >&2; exit 1; }
PDF="${1:-$SRC/main.pdf}"

cd "$ROOT"

[ -d "$SRC" ] || { echo "Source folder not found: $SRC" >&2; exit 1; }
[ -f "$PDF" ] || { echo "PDF not found: $PDF" >&2; exit 1; }

# 1. Paper PDF, anonymity check first.
TEXT="$(pdftotext "$PDF" -)"
if ! grep -q "Anonymous" <<<"$TEXT"; then
  if [ "${ALLOW_NAMED:-0}" != "1" ]; then
    echo "WARNING: $PDF does not contain the word 'Anonymous'." >&2
    echo "The paper is under review. Refusing to copy a non-anonymous PDF." >&2
    echo "After review, rerun with ALLOW_NAMED=1." >&2
    exit 1
  fi
  echo "Note: copying a non-anonymous PDF because ALLOW_NAMED=1."
fi
cp "$PDF" paper/paper.pdf
cp "$PDF" site/public/paper.pdf

# 2. Data files (the two aggregate tables only).
cp "$SRC/data/layerwise_results.csv" "$SRC/data/mcnemar.csv" data/

# 3. Figure PDFs and scripts.
cp "$SRC"/figures/fig_method.pdf "$SRC"/figures/fig_layerwise.pdf "$SRC"/figures/fig_diagnostic.pdf figures/
cp "$SRC/make_figures.py" scripts/make_figures.py
cp "$SRC/paper_numbers.py" scripts/paper_numbers.py

# 4. Make the scripts run from the repository root and keep them free of venue text.
python3 - <<'PY'
import re
p = "scripts/make_figures.py"
s = open(p).read()
s = re.sub(r'"""Data figures for the .*?\n', '"""Data figures for the layerwise negation-probing paper.\n', s, count=1)
s = s.replace("Run from this folder:", "Run from the repository root:")
s = s.replace("--with pymupdf python make_figures.py", "--with scipy python scripts/make_figures.py")
s = s.replace("HERE = os.path.dirname(os.path.abspath(__file__))",
              "HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # repository root")
s = s.replace("Fig. 1 is a TikZ diagram (figures/fig_method.tex); it is compiled with\n    cd figures && pdflatex fig_method.tex", "Fig. 1 is a TikZ diagram shipped as figures/fig_method.pdf; scripts/sync_from_paper.sh\nexports its PNG and SVG. This script also writes PNG (200 dpi) and SVG for Figs. 2 and 3.")
s = re.sub(r"# [A-Za-z]+ full text width", "# full text width", s)
s = s.replace("NATURE_FIGURE_SCRIPTS", "FIGURE_QA_SCRIPTS").replace("the nature-figure audit_panel_alignment helper", "an audit_panel_alignment helper")
s = s.replace('    "svg.fonttype": "none",\n', '    "svg.fonttype": "none",\n    "svg.hashsalt": "negation-probing",  # deterministic SVG ids\n', 1) if "svg.hashsalt" not in s else s
s = re.sub(r"    sys\.path\.insert\(0, os\.environ\.get\(.*?import require_matplotlib_panel_alignment",
           """    if not os.environ.get("FIGURE_QA_SCRIPTS"):
        return
    sys.path.insert(0, os.environ["FIGURE_QA_SCRIPTS"])
    try:
        from audit_panel_alignment import require_matplotlib_panel_alignment
    except ImportError:
        return""", s, flags=re.S)
s = s.replace('''    fig.savefig(os.path.join(FIG, f"{stem}.pdf"))
''', '''    fig.savefig(os.path.join(FIG, f"{stem}.pdf"))
    fig.savefig(os.path.join(FIG, f"{stem}.png"), dpi=200)
    fig.savefig(os.path.join(FIG, f"{stem}.svg"))
''', 1) if 'f"{stem}.png"' not in s else s
open(p, "w").write(s)
p = "scripts/paper_numbers.py"
s = open(p).read()
s = s.replace("Run: uv run --with pandas --with numpy python paper_numbers.py [DATA_DIR]",
              "Run from the repository root: uv run --with pandas --with numpy python scripts/paper_numbers.py [DATA_DIR]")
open(p, "w").write(s)
PY

# 5. Redraw the data figures (PDF, PNG, SVG) and export the method diagram.
export SOURCE_DATE_EPOCH=1767225600
uv run --with matplotlib --with pandas --with numpy --with scipy python scripts/make_figures.py
pdftocairo -png -r 200 -singlefile figures/fig_method.pdf figures/fig_method
pdftocairo -svg figures/fig_method.pdf figures/fig_method.svg

# 6. Verify the published challenge set against the per-run files, if they are reachable.
if [ -n "$RUNS" ] && [ -d "$RUNS" ]; then
  n=$(find "$RUNS" -name challenge_set.json -exec shasum {} \; | awk '{print $1}' | sort -u | wc -l | tr -d ' ')
  ref=$(find "$RUNS" -name challenge_set.json | head -1)
  if [ "$n" = "1" ] && python3 -c "import json,sys; a=json.load(open('$ref')); b=json.load(open('data/challenge_set.json')); sys.exit(0 if a==b else 1)"; then
    echo "Challenge set: identical across all runs and matches data/challenge_set.json."
  else
    echo "WARNING: challenge sets differ across runs or from data/challenge_set.json. Regenerate data/challenge_set* before publishing." >&2
  fi
else
  echo "Challenge set check skipped (RUNS folder not found)."
fi

git status --short
