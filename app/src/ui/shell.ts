import type { TaskFlowContext } from "../composition";
import type { StatusFilter, TaskSummary } from "../application/ports";

/**
 * The UI ring: it renders state and calls use cases — nothing else.
 * renderView is a PURE function (string in, string out) so the DOM-free test
 * suite can assert the rendered contract (Ch. 8.2's testability claim).
 * Titles are user input: escape them (Chapter 9's validate-at-boundary habit).
 */
export interface UiState {
  summaries: TaskSummary[];
  filter: StatusFilter;
  banner: string | null;
  message: string | null;
  storageMode: string;
}

const FILTERS: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "todo", label: "To do" },
  { id: "doing", label: "Doing" },
  { id: "done", label: "Done" },
];

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function actionButtons(t: TaskSummary): string {
  const buttons: string[] = [];
  if (t.status === "todo")
    buttons.push(
      `<button type="button" data-action="start" data-id="${t.id}" aria-label="Start task: ${escapeHtml(t.title)}">Start</button>`,
    );
  if (t.status === "doing")
    buttons.push(
      `<button type="button" data-action="complete" data-id="${t.id}" aria-label="Complete task: ${escapeHtml(t.title)}">Complete</button>`,
    );
  if (t.status === "done")
    buttons.push(
      `<button type="button" data-action="reopen" data-id="${t.id}" aria-label="Reopen task: ${escapeHtml(t.title)}">Reopen</button>`,
    );
  buttons.push(
    `<button type="button" class="danger" data-action="delete" data-id="${t.id}" aria-label="Delete task: ${escapeHtml(t.title)}">Delete</button>`,
  );
  return buttons.join("");
}

export function renderView(state: UiState): string {
  const counts = { todo: 0, doing: 0, done: 0 } as Record<string, number>;
  for (const t of state.summaries) counts[t.status] = (counts[t.status] ?? 0) + 1;

  const banner = state.banner
    ? `<p class="sandbox-banner" role="note">${escapeHtml(state.banner)}</p>`
    : "";
  const message = state.message
    ? `<p class="ui-message" role="alert" aria-live="assertive">${escapeHtml(state.message)}</p>`
    : "";
  const listItems = state.summaries
    .map(
      (t) => `<li class="task" data-status="${t.status}">
  <div class="task-main">
    <span class="task-title">${escapeHtml(t.title)}</span>
    <span class="chip priority-${t.priority}">${escapeHtml(t.priority)}</span>
    <span class="chip status-${t.status}">${escapeHtml(t.status)}</span>
    ${t.dueAt ? `<span class="due">due ${escapeHtml(t.dueAt.slice(0, 10))}</span>` : ""}
  </div>
  <div class="task-actions">${actionButtons(t)}</div>
</li>`,
    )
    .join("\n");

  return `${banner}
<header class="tf-header">
  <h1>TaskFlow</h1>
  <span class="storage-badge">storage: ${escapeHtml(state.storageMode)}</span>
</header>
${message}
<form id="task-form" aria-label="Add a task">
  <label for="task-title">Title</label>
  <input id="task-title" name="title" maxlength="120" required placeholder="What needs doing?" />
  <label for="task-priority">Priority</label>
  <select id="task-priority" name="priority">
    <option value="high">High</option>
    <option value="medium" selected>Medium</option>
    <option value="low">Low</option>
  </select>
  <button type="submit">Add task</button>
</form>
<nav class="filters" aria-label="Filter tasks">
${FILTERS.map(
  (f) =>
    `<button type="button" data-filter="${f.id}" aria-pressed="${state.filter === f.id}">${f.label}</button>`,
).join("\n")}
</nav>
<p class="stats" aria-live="polite">${counts.todo} to do · ${counts.doing} doing · ${counts.done} done</p>
${state.summaries.length === 0 ? `<p class="empty">No tasks ${state.filter === "all" ? "yet" : `in "${state.filter}"`} — add one above.</p>` : `<ul id="task-list" aria-label="Task list">${listItems}</ul>`}`;
}

export interface MountOptions {
  onStateChange?: () => void;
}

/** Wire the rendered view to the use cases. The only DOM-listening file in ui/. */
export function mountTaskFlow(
  root: HTMLElement,
  ctx: TaskFlowContext,
  options: MountOptions = {},
): { refresh(): Promise<void> } {
  let filter: StatusFilter = "all";
  let message: string | null = null;

  const banner: string | null =
    ctx.degraded || ctx.sandboxBanner
      ? ctx.degraded
        ? "Requested storage is unavailable — running in memory. Nothing persists."
        : "Running in client-side sandbox mode — tasks persist in this browser only."
      : null;

  async function refresh(): Promise<void> {
    const summaries = await ctx.useCases.list.execute({ status: filter });
    root.innerHTML = renderView({
      summaries,
      filter,
      banner,
      message,
      storageMode: ctx.storageMode,
    });
    message = null;
    options.onStateChange?.();
  }

  root.addEventListener("submit", (e) => {
    if (!(e.target instanceof HTMLFormElement) || e.target.id !== "task-form") return;
    e.preventDefault();
    const form = e.target;
    const input = form.querySelector<HTMLInputElement>("#task-title");
    const select = form.querySelector<HTMLSelectElement>("#task-priority");
    if (!input || !select) return;
    void ctx.useCases
      .create.execute({ title: input.value, priority: select.value })
      .then(async (result) => {
        if (!result.ok) {
          message = result.error.message;
        } else {
          input.value = "";
        }
        await refresh();
      });
  });

  root.addEventListener("click", (e) => {
    if (!(e.target instanceof HTMLElement)) return;
    const filterBtn = e.target.closest<HTMLElement>("[data-filter]");
    if (filterBtn) {
      filter = filterBtn.dataset.filter as StatusFilter;
      void refresh();
      return;
    }
    const actionBtn = e.target.closest<HTMLElement>("[data-action]");
    if (!actionBtn) return;
    const id = actionBtn.dataset.id ?? "";
    const map: Record<string, () => Promise<unknown>> = {
      start: () => ctx.useCases.start.execute(id),
      complete: () => ctx.useCases.complete.execute(id),
      reopen: () => ctx.useCases.reopen.execute(id),
      delete: () => ctx.useCases.remove.execute(id),
    };
    const run = map[actionBtn.dataset.action ?? ""];
    if (!run) return;
    void run()
      .then(refresh)
      .catch((err: { message: string }) => {
        message = err.message;
        return refresh();
      });
  });

  void refresh();
  return { refresh };
}
