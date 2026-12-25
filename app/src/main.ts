// TaskFlow entry point — the only file that touches the global window config.
// Deployment contract: window.__TASKFLOW_CONFIG__ selects the adapter set
// (Appendix C.5). Absent config means the ephemeral sandbox default.
import "./ui/styles.css";
import { buildContext, type TaskFlowConfig } from "./composition";
import { mountTaskFlow } from "./ui/shell";
import { wirePortalBridge } from "./iframe-protocol";

declare global {
  interface Window {
    __TASKFLOW_CONFIG__?: TaskFlowConfig;
  }
}

function boot(): void {
  const config = window.__TASKFLOW_CONFIG__ ?? { storage: "memory", sandboxBanner: true };
  // Portal override: the Lab route can request a storage mode via query string
  // (e.g. ?storage=local) without rebuilding the bundle (tutorial Part 00.3).
  const override = new URLSearchParams(window.location.search).get("storage");
  if (override === "memory" || override === "local" || override === "api") {
    config.storage = override;
    if (override === "api" && !config.apiBase) config.apiBase = "mock";
    if (override !== "memory") config.sandboxBanner = true;
  }
  const ctx = buildContext(config);
  const bridge = wirePortalBridge(ctx);
  const root = document.getElementById("app");
  if (!root) throw new Error("TaskFlow: missing #app mount point");
  mountTaskFlow(root, ctx, bridge ? { onStateChange: () => bridge.notifyState() } : {});
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
