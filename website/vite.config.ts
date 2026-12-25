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
  build: { outDir: "dist", sourcemap: false },
});
