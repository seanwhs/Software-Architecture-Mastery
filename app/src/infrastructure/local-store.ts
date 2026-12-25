import { StorageUnavailableError } from "../domain/errors";
import type { KeyValueStore } from "./local-task-repository";

/**
 * Browser wrapper: the ONLY file that touches window.localStorage directly.
 * Accessing localStorage can itself throw (private mode, disabled storage),
 * and callers of buildContext need that signal to fall back to the in-memory
 * adapter — so the probe is exported for the composition root (Ch. 8.3).
 */
export class LocalStorageStore implements KeyValueStore {
  static available(): boolean {
    try {
      const probe = "__taskflow_probe__";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  getItem(key: string): string | null {
    const value = window.localStorage.getItem(key);
    if (value === null) return null;
    return value;
  }

  setItem(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      throw new StorageUnavailableError(`quota or access denied: ${String(e)}`);
    }
  }

  removeItem(key: string): void {
    window.localStorage.removeItem(key);
  }
}
