import type { TaskFlowContext } from "./composition";

/**
 * Portal bridge (Appendix C.5): the four-message postMessage protocol between
 * the embedded TaskFlow iframe and the Architecture Mastery portal.
 * Both sides verify the peer before acting — the portal may only reset us,
 * and we only announce facts.
 */
const RESET_TYPE = "taskflow:reset";

export interface PortalBridge {
  notifyState(): void;
}

export function wirePortalBridge(ctx: TaskFlowContext): PortalBridge | null {
  if (typeof window === "undefined" || window.parent === window) return null;

  const send = (type: string, payload: Record<string, unknown>): void => {
    window.parent.postMessage({ type, ...payload }, window.location.origin);
  };

  const notifyState = (): void => {
    void ctx.counts().then((counts) => {
      send("taskflow:state", { counts, storage: ctx.storageMode });
    });
  };

  send("taskflow:ready", { storage: ctx.storageMode, degraded: ctx.degraded });

  window.addEventListener("message", (event: MessageEvent) => {
    if (event.source !== window.parent) return;
    // Same-origin embedding only (the portal serves the bundle from its own origin).
    if (event.origin !== window.location.origin) return;
    const data = event.data as { type?: string } | null;
    if (data?.type === RESET_TYPE) {
      void ctx.reset().then(() => {
        send("taskflow:state", { counts: { todo: 0, doing: 0, done: 0 }, storage: ctx.storageMode });
      });
    }
  });

  return { notifyState };
}
