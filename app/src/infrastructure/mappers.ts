import { Task, type TaskSnapshot } from "../domain/task";
import {
  DomainError,
  EmptyTitleError,
  TaskNotFoundError,
  type DomainErrorCode,
  type TaskStatus,
} from "../domain/errors";
import type { Priority } from "../domain/priority";

/**
 * Mappers: the ONLY place that knows both wire/domain shapes (main book Ch. 5.7).
 * The API speaks snake_case; the domain speaks types. Transport error codes map
 * to HTTP statuses here and nowhere else.
 */

/** Wire format of the API contract (Appendix C.4). */
export interface TaskDto {
  id: string;
  task_title: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
  due_at?: string;
  completed_at?: string;
}

export function taskToDto(task: Task): TaskDto {
  const s = task.toSnapshot();
  const dto: TaskDto = {
    id: s.id,
    task_title: s.title,
    status: s.status,
    priority: s.priority,
    created_at: s.createdAt,
    updated_at: s.updatedAt,
  };
  if (s.dueAt !== undefined) dto.due_at = s.dueAt;
  if (s.completedAt !== undefined) dto.completed_at = s.completedAt;
  return dto;
}

export function taskFromDto(dto: TaskDto): Task {
  return Task.fromSnapshot({
    id: dto.id,
    title: dto.task_title,
    priority: dto.priority as Priority,
    status: dto.status as TaskStatus,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
    ...(dto.due_at !== undefined ? { dueAt: dto.due_at } : {}),
    ...(dto.completed_at !== undefined ? { completedAt: dto.completed_at } : {}),
  });
}

/** Domain error codes → HTTP status for transport adapters (Appendix C.3). */
export function httpStatusFor(code: DomainErrorCode): number {
  switch (code) {
    case "EMPTY_TITLE":
    case "TITLE_TOO_LONG":
    case "INVALID_PRIORITY":
    case "INVALID_DUE_DATE":
      return 422;
    case "INVALID_TRANSITION":
      return 409;
    case "TASK_NOT_FOUND":
      return 404;
    case "STORAGE_UNAVAILABLE":
      return 503;
    default:
      return 500;
  }
}

export function domainErrorForStatus(status: number, detail: string): DomainError {
  switch (status) {
    case 404:
      return new TaskNotFoundError(detail);
    case 422:
      return new EmptyTitleError();
    case 409:
      return new DomainError("INVALID_TRANSITION", detail);
    case 503:
      return new DomainError("STORAGE_UNAVAILABLE", detail);
    default:
      return new DomainError("STORAGE_UNAVAILABLE", `Storage error ${status}: ${detail}`);
  }
}

/** Rehydrate a snapshot with domain validation intact (storage may be stale). */
export function rehydrate(s: TaskSnapshot): Task {
  return Task.fromSnapshot(s);
}
