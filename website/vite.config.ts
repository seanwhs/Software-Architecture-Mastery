import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages publishing guarantee (master prompt §5):
//   base comes from VITE_BASE so project pages under /<repo>/ resolve;
//   BrowserRouter uses import.meta.env.BASE_URL (see src/main.tsx).
const base = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    sourcemap: false,
    // Keep every emitted JS file under the 2 MB per-file budget (checks/check-bundle-budget.mjs):
    // the 3D stack (three + react-three-fiber + drei) and the markdown/highlighting stack are
    // split into their own chunks, loaded in parallel alongside the app chunk.
    rollupOptions: {
      output: {
        manualChunks: {
          "chunk-3d": ["three", "@react-three/fiber", "@react-three/drei"],
          "chunk-markdown": ["marked", "highlight.js"],
        },
      },
    },
  },
});
