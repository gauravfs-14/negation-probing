# Updating the companion

The paper will change. Updating this repository is one command plus a push.

1. Run the sync script. It copies the latest `main.pdf` (or a PDF you pass in), the data files, the figure PDFs and the figure scripts from the paper folder, redraws the figures, and prints `git status`.

   ```bash
   scripts/sync_from_paper.sh                 # uses the paper folder's main.pdf
   scripts/sync_from_paper.sh path/to/some.pdf
   ```

   The source folder is set by `SRC` in `scripts/sync.local.env` (a local, uncommitted file; see the comment at the top of the script). While the paper is under review the script refuses a PDF that does not contain the word "Anonymous".

2. Review the diff (`git diff --stat`, then the CSVs and figures).
3. If a number that appears only in the paper text changed, edit `site/src/content.ts`. Everything computed from `data/` updates by itself.
4. Check the site locally: `cd site && pnpm install && pnpm dev`.
5. Commit and push to `main`. The workflow in `.github/workflows/pages.yml` rebuilds the site and republishes the `gh-pages` branch.

## After review: switching to the named version

- Replace `paper/paper.pdf` (and `site/public/paper.pdf`) with the final PDF. Run the sync script with that PDF and `ALLOW_NAMED=1`.
- Replace "Anonymous" with the author names in `CITATION.cff`, the BibTeX block in `README.md` and `site/src/content.ts`, and drop the "under review" note.
- Update the copyright line in `LICENSE`.
