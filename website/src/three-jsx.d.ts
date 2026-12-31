/**
 * Explicit JSX augmentation for react-three-fiber v9 + React 19.
 *
 * R3F v9 augments the JSX namespaces of react, react/jsx-runtime and
 * react/jsx-dev-runtime from its own dist types. Under some package-manager
 * layouts (strict symlinked stores) that augmentation is not always merged
 * into the JSX namespace the compiler picks for .tsx files, which makes every
 * lowercase three.js element a TS2339. Repeating the augmentation here is a
 * harmless interface merge (same members, same source interface) and makes the
 * intrinsic elements resolvable under any layout.
 */
import type { ThreeElements } from "@react-three/fiber";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
declare module "react/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
declare module "react/jsx-dev-runtime" {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
