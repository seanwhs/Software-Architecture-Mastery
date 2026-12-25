import type { TaskId } from "../domain/ids";
import { StorageUnavailableError } from "../domain/errors";
import type { Task } from "../domain/task";
import type { TaskRepository } from "../application/ports";
import { domainErrorForStatus, taskFromDto, taskToDto, type TaskDto } from "./mappers";

/**
 * Transport seam: the API adapter speaks THIS, not fetch, so the same adapter
 * runs against window.fetch in production and the in-page mock server in
 * sandbox "API mode" (main book Ch. 8.5).
 */
export interface HttpResponse {
  readonly status: number;
  readonly body: string;
}

export type Transport = (path: string, init?: TransportInit) => Promise<HttpResponse>;

export interface TransportInit {
  method?: string;
  body?: string;
  headers?: Record<string, string>;
}

function parseEnvelope(status: number, body: string): unknown {
  try {
    return JSON.parse(body) as unknown;
  } catch {
    throw new StorageUnavailableError(`non-JSON response (${status})`);
  }
}

function expectData(envelope: unknown): unknown {
  if (envelope && typeof envelope === "object" && "data" in envelope) {
    return (envelope as { data: unknown }).data;
  }
  const err = envelope as { error?: { code?: string; message?: string } } | null;
  throw domainErrorForStatus(0, err?.error?.message ?? "malformed envelope");
}

function expectError(status: number, envelope: unknown): never {
  const e = envelope as { error?: { message?: string } } | null;
  throw domainErrorForStatus(status, e?.error?.message ?? `HTTP ${status}`);
}

/**
 * REST adapter implementing TaskRepository over the Appendix C.4 contract.
 * save() maps to PUT /tasks/:id (upsert; server creates on first write).
 */
export class ApiTaskRepository implements TaskRepository {
  constructor(private readonly transport: Transport) {}

  private async request(path: string, init?: TransportInit): Promise<unknown> {
    let response: HttpResponse;
    try {
      response = await this.transport(path, init);
    } catch (e) {
      throw new StorageUnavailableError(`transport failed: ${String(e)}`);
    }
    const envelope = parseEnvelope(response.status, response.body);
    if (response.status >= 200 && response.status < 300) return expectData(envelope);
    expectError(response.status, envelope);
  }

  async save(task: Task): Promise<void> {
    await this.request(`/tasks/${task.id.value}`, {
      method: "PUT",
      body: JSON.stringify(taskToDto(task)),
      headers: { "Content-Type": "application/json" },
    });
  }

  async findById(id: TaskId): Promise<Task | null> {
    try {
      const data = await this.request(`/tasks/${id.value}`);
      return taskFromDto(data as TaskDto);
    } catch (e) {
      if (e instanceof StorageUnavailableError) throw e;
      if ((e as { code?: string }).code === "TASK_NOT_FOUND") return null;
      throw e;
    }
  }

  async findAll(): Promise<Task[]> {
    const data = (await this.request("/tasks")) as TaskDto[];
    return data.map((dto) => taskFromDto(dto));
  }

  async delete(id: TaskId): Promise<void> {
    await this.request(`/tasks/${id.value}`, { method: "DELETE" });
  }

  async clear(): Promise<void> {
    await this.request("/tasks", { method: "DELETE" });
  }
}
