# Part 06 — Governance, GitHub Pages Deployment, and the Checks Battery

> **Status:** Completed — Parts 00–05 (TaskFlow spine complete) | **Active:** Part 06 | **Next:** Capstone (workbook Module 6), then the extension track — Part 07 (Book Ch. 11)
> **Prerequisites:** Part 05 build green · **Reading time:** 15 min · **Hands-on time:** 45 min

## The Target

The repository's governance battery green end-to-end: boundaries lint blocking ring violations, the app bundle deployed to GitHub Pages at a sub-path with SPA fallback, the portal's own checks passing (`checks/check-*.mjs`), and the GitHub Actions workflow that rebuilds everything on push. This part is where the architecture you built becomes an architecture that *stays built*.

## The Concept

- **Every rule executes itself** (main book Ch. 7.2). The boundaries config from Part 01 is the fitness function for the ring rule; the checks scripts are the fitness functions for deployment properties (relative base, 404 fallback, bundle budget, license hygiene). Rule → threshold → failure action, for each.
- **Sub-path deployment is a contract, not a config file** (Ch. 8.6). Three separate bundles live here: TaskFlow (relative `base: "./"` — location-independent), the portal SPA (`VITE_BASE` pinned at build time — it owns routing), and GitHub Pages' expectation that a missing path returns 404 (hence the `index.html → 404.html` copy, which turns any deep link into the SPA).
- **CI is the reviewer that never sleeps** (Ch. 9). The workflow runs `npm ci` (lockfile-pinned), builds `app/` before `website/` (so the embedded bundle is always current), and deploys with the official Pages actions.

## The Implementation

### Step 06.1 — Prove the governance works

```bash
cd app
npx eslint src --max-warnings 0          # green
# sabotage, then observe the red:
sed -i '1i import { LocalStorageStore } from "./infrastructure/local-store";' src/domain/errors.ts
npx eslint src                            # 🚨 boundaries/element-types error
git checkout -- src/domain/errors.ts      # restore
npx eslint src --max-warnings 0           # green again
```

The failure message names the elements (`domain → infrastructure`), the file, and the rule — exactly the review-comment a human would have written, arriving before the human.

### Step 06.2 — The checks battery (repository root `checks/`)

Eight Node scripts, each with an explicit pass condition printed on success:

| Check | Asserts | Failure means |
| --- | --- | --- |
| `check-license-audit.mjs` | `LICENSE` (MIT) exists; every runtime dependency of `app/` and `website/` appears in `THIRD_PARTY_NOTICES.md` | a dependency shipped without attribution |
| `check-artifact-audit.mjs` | every promised deliverable exists and is non-empty (books, training, tutorials, app sources, workflow) — `--built` adds `website/dist` when CI has built | a deliverable regressed to zero bytes |
| `check-bundle-budget.mjs` | `website/dist` total JS ≤ 4 MB, per-file ≤ 2 MB (ADR-recorded budget) | someone shipped three.js twice |
| `check-offline-fallback.mjs` | `dist/404.html` exists; portal `index.html` has no root-absolute asset URLs; `public/app/index.html` uses relative `./assets` | deep links or sub-path assets break on Pages |
| `check-tracker.mjs` | mastery-tracker schema round-trips: serialize → deserialize → merge → export/import equal | progress data could corrupt on import |
| `check-a11y.mjs` | static heuristics over built HTML: `lang` attribute, viewport meta, images with `alt`, iframes with `title`, buttons with text or `aria-label` | an inaccessible regression shipped |
| `check-embedded-app.mjs` | `website/public/app/index.html` + hashed assets exist; app suite passes (spawned `npm test`) | the embedded bundle is stale or the port broke |
| `check-simulation.mjs` | StackTown engine fixtures: each scenario's scoring formulas produce the documented outcomes for fixed placements | the game grades differently than documented |

Run them all from the repository root:

```bash
node checks/check-license-audit.mjs        # → PASS: …
node checks/run-all-checks.mjs             # orchestrator; exit 0 = battery green
```

### Step 06.3 — The GitHub Actions workflow

`.github/workflows/deploy-pages.yml` (abridged; full file in the repo):

```yaml
on:
  push: { branches: [main] }
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    env:
      VITE_BASE: /${{ github.event.repository.name }}/
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm, cache-dependency-path: "**/package-lock.json" }
      - run: npm ci                              # app/
        working-directory: app
      - run: npm test && npm run lint            # app/ quality gates
        working-directory: app
      - run: npm run build                       # app/ → website/public/app
        working-directory: app
      - run: npm ci                              # website/
        working-directory: website
      - run: npm run build                       # website/ with VITE_BASE
        working-directory: website
      - run: cp dist/index.html dist/404.html    # SPA fallback for deep links
        working-directory: website
      - run: node checks/run-all-checks.mjs --built   # battery must pass to ship
      - uses: actions/upload-pages-artifact@v3
        with: { path: website/dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: ${{ steps.deployment.outputs.page_url }} }
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Note the ordering: `app/` builds **before** `website/`, so the embedded bundle is regenerated on every push; the battery runs with `--built` so a broken artifact cannot deploy.

### Step 06.4 — Publish

1. Push `main` to your GitHub repository.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. The workflow builds and deploys; the site is at `https://<user>.github.io/<repo>/`.

Local pre-verification (the same command reviewers run):

```bash
cd website
VITE_BASE=/architecture-mastery/ npm run build
npx serve dist -s          # browse http://localhost:3000/architecture-mastery/ paths
```

## The Verification

```bash
# from the repository root:
node checks/run-all-checks.mjs --built        # exit 0, every line PASS
cd app && npm run check                        # typecheck + lint + 48 tests + build
git push origin main                           # Actions goes green and deploys
```

**Pass condition:** local battery exit 0; GitHub Actions run green; the live site loads at `https://<user>.github.io/<repo>/`, the reader serves a book chapter at a deep-linked URL (refresh survives, thanks to `404.html`), and `/app` runs TaskFlow embedded.

## The series is complete

You built a governed hexagon: a pure domain, an application ring over ports, three verified adapters, a sandbox UI, an embed protocol, and a deployment that survives sub-paths — every rule with a receipt. Next stop: the workbook's Module 6 capstone (extend TaskFlow with your own feature and defend it under the ten-line rubric), then the 30-60-90 plan from the student guide to carry the reflexes into your own codebase.
