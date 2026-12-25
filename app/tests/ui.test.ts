import { describe, expect, it } from "vitest";
import { escapeHtml, renderView } from "../src/ui/shell";
import type { TaskSummary } from "../src/application/ports";

const SUMMARY: TaskSummary = {
  id: "t_0001",
  title: "Ship the portal",
  status: "todo",
  priority: "high",
  createdAt: "2026-01-15T09:00:00.000Z",
};

const base = {
  summaries: [SUMMARY],
  filter: "all" as const,
  banner: "Running in client-side sandbox mode — tasks persist in this browser only.",
  message: null,
  storageMode: "memory",
};

describe("renderView (pure UI contract)", () => {
  it("renders the sandbox banner, storage badge and stats line", () => {
    const html = renderView(base);
    expect(html).toContain("client-side sandbox mode");
    expect(html).toContain("storage: memory");
    expect(html).toContain("1 to do · 0 doing · 0 done");
    expect(html).toContain('aria-live="polite"');
  });

  it("renders status-appropriate action buttons with accessible labels", () => {
    const html = renderView(base);
    expect(html).toContain('aria-label="Start task: Ship the portal"');
    expect(html).not.toContain("Complete</button>"); // todo tasks cannot complete yet
    const done: TaskSummary = { ...SUMMARY, status: "done" };
    const doneHtml = renderView({ ...base, summaries: [done] });
    expect(doneHtml).toContain('aria-label="Reopen task: Ship the portal"');
  });

  it("marks the active filter with aria-pressed", () => {
    const html = renderView({ ...base, filter: "doing" });
    expect(html).toContain('data-filter="doing" aria-pressed="true"');
    expect(html).toContain('data-filter="all" aria-pressed="false"');
  });

  it("escapes user-controlled titles (no HTML injection through task text)", () => {
    const hostile: TaskSummary = { ...SUMMARY, title: '<script>alert("x")</script>' };
    const html = renderView({ ...base, summaries: [hostile] });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("renders an empty state instead of an empty list element", () => {
    const html = renderView({ ...base, summaries: [] });
    expect(html).toContain("No tasks yet");
    expect(html).not.toContain("<ul");
  });

  it("escapes HTML in the escapeHtml helper itself", () => {
    expect(escapeHtml('a & b "c" <d>')).toBe("a &amp; b &quot;c&quot; &lt;d&gt;");
  });
});
