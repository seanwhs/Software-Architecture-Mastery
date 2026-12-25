import { httpStatusFor } from "./mappers";
import type { HttpResponse, TransportInit } from "./api-task-repository";
import type { TaskDto } from "./mappers";

/**
 * MockTaskApiServer — the client-side stand-in for a real backend (Ch. 8.5).
 * Implements the Appendix C.4 contract exactly: envelopes, status codes,
 * transitions and idempotency replay. Sandbox "API mode" wires the SAME
 * ApiTaskRepository adapter to this transport, so adapter logic is tested
 * against a contract-realistic server with zero network.
 */
const VALID_PRIORITIES = ["high", "medium", "low"];
const VALID_STATUSES = ["todo", "doing", "done"];

export class MockTaskApiServer {
  private tasks = new Map<string, TaskDto>();
  private idempotency = new Map<string, { status: number; body: string }>();
  private seq = 0;

  constructor(private readonly now: () => string = () => new Date().toISOString()) {}

  reset(): void {
    this.tasks.clear();
    this.idempotency.clear();
    this.seq = 0;
  }

  private envelope(status: number, payload: unknown): HttpResponse {
    return { status, body: JSON.stringify(status < 400 ? { data: payload } : { error: payload }) };
  }

  private fail(status: number, code: string, message: string): HttpResponse {
    return this.envelope(status, { code, message });
  }

  handle(path: string, init: TransportInit = {}): HttpResponse {
    const method = (init.method ?? "GET").toUpperCase();
    const idempotencyKey = init.headers?.["Idempotency-Key"];
    if (idempotencyKey && method === "POST") {
      const replay = this.idempotency.get(idempotencyKey);
      if (replay) return replay;
    }
    const response = this.route(path, method, init);
    if (idempotencyKey && method === "POST") this.idempotency.set(idempotencyKey, response);
    return response;
  }

  private route(path: string, method: string, init: TransportInit): HttpResponse {
    if (path === "/tasks" && method === "GET") {
      return this.envelope(200, [...this.tasks.values()]);
    }
    if (path === "/tasks" && method === "DELETE") {
      this.tasks.clear();
      return this.envelope(200, { deleted: true });
    }
    if (path === "/tasks" && method === "POST") {
      return this.create(init.body ?? "{}");
    }
    const match = /^\/tasks\/(t_[A-Za-z0-9_-]+)(\/(start|complete|reopen))?$/.exec(path);
    if (!match || !match[1]) return this.fail(404, "TASK_NOT_FOUND", `Unknown route: ${method} ${path}`);
    const id: string = match[1];
    const action: string | undefined = match[3];
    const existing = this.tasks.get(id);
    if (method === "GET") {
      return existing
        ? this.envelope(200, existing)
        : this.fail(404, "TASK_NOT_FOUND", `No task ${id}`);
    }
    if (method === "DELETE") {
      if (!existing) return this.fail(404, "TASK_NOT_FOUND", `No task ${id}`);
      this.tasks.delete(id);
      return this.envelope(200, { deleted: true });
    }
    if (method === "PUT") return this.upsert(id, init.body ?? "{}", existing);
    if (method === "POST" && action) return this.transition(existing, id, action);
    return this.fail(405, "INTERNAL", `Method ${method} not allowed on ${path}`);
  }

  private parseBody(body: string): Record<string, unknown> {
    try {
      return JSON.parse(body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  private validateTitlePriority(title: unknown, priority: unknown): HttpResponse | null {
    const t = typeof title === "string" ? title.trim() : "";
    if (t.length === 0) return this.fail(422, "EMPTY_TITLE", "Title must not be empty.");
    if (t.length > 120) return this.fail(422, "TITLE_TOO_LONG", "Title exceeds 120 characters.");
    if (typeof priority !== "string" || !VALID_PRIORITIES.includes(priority)) {
      return this.fail(422, "INVALID_PRIORITY", `Priority must be one of ${VALID_PRIORITIES.join(", ")}.`);
    }
    return null;
  }

  private create(body: string): HttpResponse {
    const raw = this.parseBody(body);
    const invalid = this.validateTitlePriority(raw.title, raw.priority);
    if (invalid) return invalid;
    this.seq += 1;
    const id = `t_${this.seq.toString().padStart(4, "0")}`;
    const now = this.now();
    const dto: TaskDto = {
      id,
      task_title: String(raw.title).trim(),
      status: "todo",
      priority: String(raw.priority),
      created_at: now,
      updated_at: now,
      ...(typeof raw.due_at === "string" ? { due_at: raw.due_at } : {}),
    };
    this.tasks.set(id, dto);
    return this.envelope(201, dto);
  }

  private upsert(id: string, body: string, existing: TaskDto | undefined): HttpResponse {
    const raw = this.parseBody(body);
    const invalid = this.validateTitlePriority(raw.task_title, raw.priority);
    if (invalid) return invalid;
    const now = this.now();
    if (!existing) {
      const created: TaskDto = {
        id,
        task_title: String(raw.task_title),
        status: "todo",
        priority: String(raw.priority),
        created_at: now,
        updated_at: now,
      };
      this.tasks.set(id, created);
      return this.envelope(201, created);
    }
    // PUT is a repository upsert: the domain already validated the aggregate,
    // so the server persists the full representation it is given (including
    // status), while the POST /:id/start|complete|reopen endpoints keep
    // enforcing transitions for direct API clients (Appendix C.4).
    const rawStatus = String(raw.status);
    const status = VALID_STATUSES.includes(rawStatus) ? rawStatus : existing.status;
    const updated: TaskDto = {
      ...existing,
      task_title: String(raw.task_title),
      priority: String(raw.priority),
      status,
      updated_at: now,
    };
    if (typeof raw.completed_at === "string") updated.completed_at = raw.completed_at;
    else delete updated.completed_at;
    this.tasks.set(id, updated);
    return this.envelope(200, updated);
  }

  private transition(existing: TaskDto | undefined, id: string, action: string): HttpResponse {
    if (!existing) return this.fail(404, "TASK_NOT_FOUND", `No task ${id}`);
    const from = existing.status;
    const target: Record<string, string> = { start: "doing", complete: "done", reopen: "todo" };
    const to = target[action] ?? "";
    const allowed =
      (action === "start" && from === "todo") ||
      (action === "complete" && from === "doing") ||
      (action === "reopen" && from === "done");
    if (!VALID_STATUSES.includes(to) || !allowed) {
      return this.fail(
        409,
        "INVALID_TRANSITION",
        `Task ${id} cannot move from "${from}" via "${action}".`,
      );
    }
    const updated: TaskDto = { ...existing, status: to, updated_at: this.now() };
    if (action === "complete") updated.completed_at = updated.updated_at;
    if (action === "reopen") delete updated.completed_at;
    this.tasks.set(id, updated);
    return this.envelope(200, updated);
  }
}

/** Adapter fn(): wrap the mock server in the Transport shape. */
export function mockTransport(
  server: MockTaskApiServer,
): (path: string, init?: TransportInit) => Promise<HttpResponse> {
  return async (path, init) => server.handle(path, init);
}

export { httpStatusFor };
