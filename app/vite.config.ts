import { defineConfig } from "vitest/config";

// Deployment rule (main book Ch. 8.6): the bundle must be location-independent,
// because it is served from the portal sub-path (…/app/), a standalone host and
// local preview without a rebuild. Relative base keeps asset URLs relative.
export default defineConfig({
  base: "./",
  build: {
    // Land the built bundle inside the portal's public tree so `website`
    // ships it as a static sibling (see .github/workflows/deploy-pages.yml).
    outDir: "../website/public/app",
    emptyOutDir: true,
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
