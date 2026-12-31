import { useCallback, useEffect, useRef, useState } from "react";
import { Expand, Minimize, RotateCcw, SquareCode, ExternalLink } from "lucide-react";
import { Badge, Card, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { withBase } from "../lib/utils";
import { markLab } from "../lib/tracker";
import { TUTORIAL_PARTS } from "../lib/content";

const RESET_TYPE = "taskflow:reset";
const STORAGE_MODES = ["memory", "local", "api"] as const;
type StorageMode = (typeof STORAGE_MODES)[number];

/**
 * Embedded live view of the reference application (master prompt §4.8):
 * the compiled bundle from app/ is served at <base>app/ inside a sandboxed
 * iframe, with Reset / sandbox-state control, View Source / Open Tutorial
 * Step deep links, full-screen toggle, and an explicit sandbox banner.
 */
export default function Lab() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<StorageMode>("memory");
  const [state, setState] = useState<string>("connecting…");
  const [fullscreen, setFullscreen] = useState(false);

  const appUrl = withBase(`app/?storage=${mode}`);

  const postReset = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage({ type: RESET_TYPE }, window.location.origin);
  }, []);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as { type?: string; storage?: string; counts?: Record<string, number> };
      if (data.type === "taskflow:ready") {
        // Idempotent: announcing readiness must never mutate the iframe src —
        // a changing src reloads the app, which re-announces ready, which is a
        // reload loop (visible as screen flicker on the Lab route).
        setState((prev) =>
          prev.startsWith(`ready · storage: ${data.storage ?? "memory"}`) ? prev : `ready · storage: ${data.storage ?? "memory"}`,
        );
      } else if (data.type === "taskflow:state" && data.counts) {
        setState(`${data.counts.todo ?? 0} todo · ${data.counts.doing ?? 0} doing · ${data.counts.done ?? 0} done`);
      } else if (data.type === "taskflow:task-done") {
        markLab(window.localStorage, "/lab", true);
        window.dispatchEvent(new Event("tracker-changed"));
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const toggleFullscreen = async () => {
    if (!fullscreen && shellRef.current?.requestFullscreen) {
      await shellRef.current.requestFullscreen();
      setFullscreen(true);
    } else if (fullscreen && document.exitFullscreen) {
      await document.exitFullscreen();
      setFullscreen(false);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="Embedded live application"
        title="TaskFlow — running in client-side sandbox mode"
        sub="This is the app you build in tutorial Parts 00–06: the same domain and use cases, wired to a browser adapter. No backend exists here — tasks persist in this browser only, exactly as the sandbox banner says."
      />

      <Card className="flex flex-wrap items-center gap-3 p-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[color:var(--color-inksub)]">Storage adapter:</span>
          <div role="group" aria-label="Storage adapter" className="flex overflow-hidden rounded-lg border border-[color:var(--color-line)]">
            {STORAGE_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === m ? "bg-[color:var(--color-teal)] text-white" : "bg-[color:var(--color-surface)] text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={postReset}>
          <RotateCcw size={14} aria-hidden="true" /> Reset / sandbox state
        </Button>
        <Button variant="outline" size="sm" onClick={toggleFullscreen}>
          {fullscreen ? <Minimize size={14} aria-hidden="true" /> : <Expand size={14} aria-hidden="true" />}
          {fullscreen ? "Exit full screen" : "Full screen"}
        </Button>
        <a
          href={withBase(`app/?storage=${mode}`)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3 text-xs font-medium text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)] hover:text-[color:var(--color-teal-deep)]"
        >
          <ExternalLink size={14} aria-hidden="true" /> Standalone
        </a>
        <span className="font-[family-name:var(--font-num)] text-xs text-[color:var(--color-inksub)]" role="status">{state}</span>
      </Card>

      <div ref={shellRef} className={fullscreen ? "flex min-h-screen items-stretch justify-center bg-black p-0" : ""}>
        <iframe
          ref={iframeRef}
          src={appUrl}
          title="TaskFlow embedded application (client-side sandbox)"
          className={`w-full rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] ${fullscreen ? "h-screen" : "h-[640px]"}`}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-center gap-2">
            <SquareCode size={16} className="text-[color:var(--color-teal)]" aria-hidden="true" />
            <h3 className="text-sm font-semibold">View source / open the tutorial step</h3>
          </div>
          <p className="mt-2 text-xs text-[color:var(--color-inksub)]">
            Every screen you see was built in a numbered tutorial part. Open the part that produced it:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {TUTORIAL_PARTS.map((p) => (
              <a
                key={p.id}
                href={`#/tutorials/${p.id}`}
                className="inline-flex items-center rounded-full border border-[color:var(--color-line)] bg-[color:var(--color-surface2)] px-3 py-1 text-xs font-medium text-[color:var(--color-teal-deep)] hover:border-[color:var(--color-teal)]"
              >
                {p.title.replace(" — ", ": ")}
              </a>
            ))}
          </div>
          <p className="mt-3 text-xs text-[color:var(--color-inksub)]">
            Source tree: <code className="font-[family-name:var(--font-num)]">app/src/</code> — domain, application,
            infrastructure, ui rings, each guarded by the boundaries lint rule from Part 06.
          </p>
        </Card>
        <Card>
          <div className="flex items-center gap-2">
            <Badge tone="orange">Sandbox</Badge>
            <h3 className="text-sm font-semibold">Running without a backend</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[color:var(--color-inksub)]">
            <strong>memory</strong> is ephemeral (resets on reload), <strong>local</strong> persists in this browser's
            localStorage, and <strong>api</strong> drives the REST adapter against the in-page mock server
            (<code className="font-[family-name:var(--font-num)]">apiBase: "mock"</code>). A real deployment uses the same
            API contract (Appendix C.4).
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[color:var(--color-inksub)]">
            Run the full stack locally:
            <code className="mt-1 block rounded-lg bg-[color:var(--color-surface2)] p-2 font-[family-name:var(--font-num)] text-[11px]">
              cd app && npm ci && npm run check && npm run dev
            </code>
          </p>
        </Card>
      </div>
    </div>
  );
}
