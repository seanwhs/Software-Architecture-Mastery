import boundaries from "eslint-plugin-boundaries";
import tseslint from "typescript-eslint";

// Governance config (main book Ch. 7.2, tutorial Part 06).
// The element taxonomy IS the architecture: the dependency policy below makes
// ring violations red at write time, so "the domain never imports transport"
// is enforced by the build, not by memory.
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
            // The domain imports nothing from the other rings.
            { from: "domain", allow: [] },
            // Use cases orchestrate the domain through ports.
            { from: "application", allow: ["domain"] },
            // Adapters may know the core; the core never knows them.
            { from: "infrastructure", allow: ["application", "domain"] },
            // The UI drives the application ring only.
            { from: "ui", allow: ["application", "domain"] },
            // The composition root wires everything (and only it).
            { from: "root", allow: ["domain", "application", "infrastructure", "ui"] },
          ],
        },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
);
