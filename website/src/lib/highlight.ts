/** Syntax highlighting for the reader (highlight.js, FOSS BSD-3-Clause). */
import hljs from "highlight.js/lib/common";
import { withBase } from "./utils";

let cssInjected = false;

/** Load the highlight theme once (dark codebox theme to match .prose-course pre). */
export async function ensureHighlightTheme(): Promise<void> {
  if (cssInjected) return;
  cssInjected = true;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = withBase("hljs/github-dark.min.css");
  document.head.appendChild(link);
}

export function highlightHtml(markdownHtml: string): string {
  const container = document.createElement("div");
  container.innerHTML = markdownHtml;
  container.querySelectorAll("pre code").forEach((el) => {
    try {
      hljs.highlightElement(el as HTMLElement);
      (el as HTMLElement).classList.add("hljs");
    } catch { /* unknown language: leave as-is */ }
  });
  return container.innerHTML;
}
