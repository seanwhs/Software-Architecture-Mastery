# Third-Party Notices

This repository is built exclusively with Free and Open-Source Software. This file attributes every third-party component that ships or is used to build it, with its license. If a dependency you added is missing from this file, `checks/check-license-audit.mjs` will fail the build — add it here in the same commit.

## Portal runtime dependencies (website/)

| Component | License | Use |
| --- | --- | --- |
| React, React DOM | MIT | UI runtime |
| React Router DOM (react-router-dom) | MIT | client-side routing |
| three.js | MIT | 3D rendering (StackTown) |
| @react-three/fiber | MIT | React renderer for three.js |
| @react-three/drei | MIT | three.js helpers (OrbitControls) |
| marked | MIT | Markdown rendering in the reader |
| highlight.js | BSD-3-Clause | syntax highlighting (theme: github-dark) |
| lucide-react | ISC | interface icons |
| clsx, tailwind-merge | MIT | class utilities |
| class-variance-authority | Apache-2.0 | component variants (shadcn/ui pattern) |
| @radix-ui/react-dialog | MIT | accessible dialog primitive (shadcn/ui pattern) |
| @radix-ui/react-tabs | MIT | accessible tabs primitive (shadcn/ui pattern) |
| @radix-ui/react-slot | MIT | slot primitive (shadcn/ui pattern) |
| Tailwind CSS | MIT | styling (v4, via @tailwindcss/vite) |

## Portal build tooling (website/, dev)

| Component | License |
| --- | --- |
| Vite, @vitejs/plugin-react | MIT |
| TypeScript | Apache-2.0 |
| eslint, typescript-eslint, eslint-plugin-react-hooks | MIT |
| eslint-plugin-boundaries | MIT |
| vitest | MIT |
| @types/react, @types/react-dom, @types/three, @types/node | MIT / Apache-2.0 |

## Reference application (app/)

The TaskFlow application has **zero runtime dependencies** — the domain, application, infrastructure and UI rings are pure TypeScript. Dev tooling: TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint + typescript-eslint (MIT), eslint-plugin-boundaries (MIT), @types/node (MIT).

## Document & media pipeline (used to produce books/, training/, assets/)

| Component | License | Use |
| --- | --- | --- |
| python-docx | MIT | DOCX generation (books, guides) |
| python-pptx | MIT | PPTX assembly support |
| matplotlib | Matplotlib license (BSD-compatible) | figure rendering engine |
| Pillow (PIL) | HPND/MIT-CMU | image verification |
| LibreOffice | MPL-2.0 | DOCX/PPTX → PDF conversion |
| poppler (pdftoppm) | GPL-2.0/GPL-3.0 dual | visual verification of PDFs |
| Node.js, npm | MIT | build/test toolchain |
| Playwright | Apache-2.0 | slide HTML → PPTX rendering (training pipeline) |
| pptxgenjs | MIT | slide deck assembly |
| esbuild | MIT | bundling inside the checks battery |
| DejaVu fonts | Bitstream Vera/DejaVu license (free) | embedded in rendered diagrams |
| Noto Sans SC | SIL OFL 1.1 | fallback font stack for figures |
| Space Grotesk, Inter, IBM Plex Mono | SIL OFL 1.1 | Google Fonts loaded by the slide HTML sources (not redistributed) |

## Content provenance

All prose, diagrams and the module cartoons in this repository were created specifically for the Architecture Mastery course. Reference repositories listed in Appendix B of the main book were used conceptually (patterns and terminology) and their content is **not** redistributed here; commercial titles are cited by name only. Numeric examples are illustrative teaching values, not measurements from real systems or agencies.

## Licenses of this repository

- **Code** (app/, website/, checks/, tooling): MIT — see LICENSE.
- **Text, books, guides, slide deck text, diagrams, cartoons**: CC BY-SA 4.0.
