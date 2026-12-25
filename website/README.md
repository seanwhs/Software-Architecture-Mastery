# Architecture Mastery Portal (website/)

The public face of the course: a static single-page application that runs entirely client-side — on GitHub Pages, on any static host, or offline after one load.

## What it provides

| Route | What you get |
| --- | --- |
| `/` | Course home: module cards with live progress, quick links, author bio |
| `/books` | Online reader for the **Main Book**, **Companion Workbook** and **Student/Trainer guides** — document filter, in-document search, rigor-mode toggle (Applied / Analytical / Deep-Dive), syntax-highlighted code |
| `/tutorials` | The full TaskFlow tutorial series (Parts 00–06) with status banners |
| `/training` | Direct downloads: main book PDF, workbook PDF, slide deck PDF, student guide PDF, trainer guide PDF (facilitator copy) |
| `/lab` | **Embedded live application** — the compiled TaskFlow bundle (from `app/`) in a sandboxed iframe with storage-adapter switch (memory/local/api), **Reset / sandbox state** control, **View Source / Open Tutorial Step** deep links, full-screen toggle |
| `/game` | **StackTown** — 3D capacity-planning simulator (React Three Fiber) with documented, deterministic scoring |
| `/library` | **Dynamic Content Uploader & Library** — IndexedDB persistence, kind filters, JSON manifest export/import |
| `/tracker` | **Mastery tracker** — visited pages, lab ticks, module quizzes, StackTown passes in `localStorage` only; JSON export/import, reset, printable worksheets, problem-bank JSON/CSV export |

## Stack

React 19 + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui-style components (Radix primitives, cva, tailwind-merge) + React Router DOM v7 + React Three Fiber (`@react-three/drei`) + marked + highlight.js. FOSS only; see `../THIRD_PARTY_NOTICES.md`.

## Commands

```bash
npm ci            # install exactly what package-lock.json pins
npm run sync      # copy book/tutorial/guide markdown, art, problem bank, PDFs into public/
npm run dev       # local dev server
npm run build     # production build + dist/index.html → dist/404.html + asset-path guard
npm run lint      # eslint + boundaries (routes are slices; cross-route imports fail)
npm run check     # typecheck + lint + build
```

## Local verification with a sub-path (replicates GitHub Pages)

```bash
VITE_BASE=/architecture-mastery/ npm run build
npx serve dist -s
# open http://localhost:3000/architecture-mastery/ — deep links like
# /architecture-mastery/books/ch05 survive refresh via dist/404.html
```

## Deployment contract (enforced by build + checks)

- `vite.config.ts` reads `const base = process.env.VITE_BASE ?? "/";`
- `BrowserRouter` uses `basename={import.meta.env.BASE_URL}`
- No root-absolute asset URLs (`scripts/copy-404.mjs` fails the build if one appears)
- `dist/404.html` exists so deep links survive GitHub Pages
- The embedded app bundle (`public/app/`) is built with relative base `./` — see `../app/README.md`
- The GitHub Actions workflow (`.github/workflows/deploy-pages.yml`) builds `app/` first, then `website/` with `VITE_BASE: /<repo-name>/`, runs the checks battery, and publishes via the official Pages actions
