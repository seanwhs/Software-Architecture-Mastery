# Part 01 — Project Scaffold: Strict TypeScript, Vitest, and the First Red Test

> **Status:** Completed — Part 00 | **Active:** Part 01 | **Next:** Part 02
> **Prerequisites:** Part 00 workspace setup · **Reading time:** 10 min · **Hands-on time:** 25 min

## The Target

After this part you have an `app/` project that: compiles under the strictest TypeScript settings; runs `vitest` with a config shared with the build; has ESLint wired with the ring taxonomy (dormant until Part 02 fills the rings); and contains one deliberately failing test that turns green when the first domain type exists. The scaffold is where governance starts — tooling choices here are architecture decisions and get their own ADR.

## The Concept

Three decisions shape everything that follows (record them as ADRs now — the habit is the lesson):

- **ADR-001 — Pure TypeScript core, no runtime framework.** The domain and application rings use zero runtime dependencies. Frameworks are UI-ring decisions, and this app's UI is deliberately framework-free to keep the hexagon visible. (Main book Ch. 5.1, Ch. 8.1.)
- **ADR-002 — Tests share the Vite config.** Vitest reuses `vite.config.ts`, so build and test resolve modules identically and the test environment stays Node (no browser needed until the UI ring).
- **ADR-003 — Strictness is non-negotiable.** `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals` and friends are on from the first commit; loosening them later is a team-wide cost, tightening them later is a refactor.

## The Implementation

### Step 01.1 — Project files

Create `app/package.json`:

```json
{
  "name": "taskflow",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest run",
    "lint": "eslint src --max-warnings 0",
    "typecheck": "tsc --noEmit",
    "check": "npm run typecheck && npm run lint && npm run test && npm run build"
  },
  "devDependencies": {
    "@types/node": "^24.0.0",
    "eslint": "^9.0.0",
    "eslint-plugin-boundaries": "^5.0.0",
    "typescript": "^5.9.0",
    "typescript-eslint": "^8.0.0",
    "vite": "^7.0.0",
    "vitest": "^3.0.0"
  }
}
```

Create `app/tsconfig.json` — read every line; each flag is a decision:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["vite/client"]
  },
  "include": ["src", "tests", "vite.config.ts"]
}
```

Create `app/vite.config.ts` — note the two deployment rules baked in:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",                                  // relative assets: survives any sub-path
  build: {
    outDir: "../../website/public/app",        // the portal ships the bundle as a sibling
    emptyOutDir: true,
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
```

Create `app/eslint.config.js` (the ring taxonomy — enforced from Part 02 onward):

```js
import boundaries from "eslint-plugin-boundaries";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**"] },
  tseslint.configs.base,
  {
    files: ["src/**/*.ts"],
    plugins: { boundaries },
    settings: {
      "boundaries/include": ["src/**/*.ts"],
      "boundaries/elements": [
        { type: "domain", pattern: "src/domain/**" },
        { type: "application", pattern: "src/application/**" },
        { type: "infrastructure", pattern: "src/infrastructure/**" },
        { type: "ui", pattern: "src/ui/**" },
        { type: "root", pattern: "src/*.ts" },
      ],
    },
    rules: {
      "boundaries/element-types": [
        2,
        {
          default: "disallow",
          rules: [
            { from: "domain", allow: [] },
            { from: "application", allow: ["domain"] },
            { from: "infrastructure", allow: ["application", "domain"] },
            { from: "ui", allow: ["application", "domain"] },
            { from: "root", allow: ["domain", "application", "infrastructure", "ui"] },
          ],
        },
      ],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
);
```

### Step 01.2 — Install

```bash
cd app && npm install
```

### Step 01.3 — The first red test

The TDD beat that repeats all series: red → green → refactor. Write `tests/domain.test.ts` with just one test for a type that does not exist yet:

```ts
import { describe, expect, it } from "vitest";
import { TaskTitle } from "../src/domain/task-title";

describe("TaskTitle value object", () => {
  it("trims whitespace and accepts ordinary titles", () => {
    expect(TaskTitle.from("  Ship v2  ").value).toBe("Ship v2");
  });
});
```

**The Verification.**

```bash
npx tsc --noEmit        # fails: cannot find module '../src/domain/task-title'
npx vitest run          # fails: same, red
```

Both failing for the right reason — a missing module — is the pass condition for this part. Part 02 turns exactly this test green, then locks down the whole value-object family.

## Common pitfalls in this part

- **`npm install` runs from the repository root.** The `app/` folder is its own package; run installs inside it so `app/package-lock.json` is created (the portal's CI runs `npm ci` in both `app/` and `website/`).
- **Vitest "no test files found".** The `include` glob is `tests/**/*.test.ts` relative to `app/` — create `app/tests/`, not a root-level `tests/`.
- **ESLint flat-config confusion.** `eslint.config.js` (flat) is the v9 format; there is no `.eslintrc`. If your editor shows old-style config errors, point it at the flat file.
