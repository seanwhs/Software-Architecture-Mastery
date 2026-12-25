import boundaries from "eslint-plugin-boundaries";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// Portal governance: routes are vertical slices and may not reach into each
// other (main book Ch. 4.5) — the same policy the portal teaches.
export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**", "public/**"] },
  tseslint.configs.base,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { boundaries, "react-hooks": reactHooks },
    settings: {
      "boundaries/include": ["src/**/*.{ts,tsx}"],
      "boundaries/elements": [
        { type: "root", pattern: "src/*.{ts,tsx}" },
        { type: "route", pattern: "src/routes/*/**", capture: ["route"] },
        { type: "game", pattern: "src/game/**" },
        { type: "ui", pattern: "src/components/ui/**" },
        { type: "lib", pattern: "src/lib/**" },
      ],
    },
    rules: {
      "boundaries/element-types": [
        2,
        {
          default: "disallow",
          rules: [
            { from: "root", allow: ["route", "game", "ui", "lib"] },
            { from: "route", allow: ["ui", "lib", "game"] },
            { from: "game", allow: ["lib", "game"] },
            { from: "ui", allow: ["lib"] },
            { from: "lib", allow: ["lib"] },
          ],
        },
      ],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "react-hooks/rules-of-hooks": "error",
    },
  },
);
