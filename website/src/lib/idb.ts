/**
 * Minimal promise wrapper over IndexedDB for the Content Library
 * (master prompt §4.8): uploaded books/docs/comics/videos/slides/guides/stories
 * persisted in the browser, with JSON manifest export/import.
 */
export type LibraryKind = "book" | "doc" | "comic" | "video" | "slides" | "guide" | "story";

export interface LibraryItem {
  id: string;
  title: string;
  kind: LibraryKind;
  mime: string;
  size: number;
  addedAt: string;
  tags: string[];
  text?: string;      // for text/markdown items — rendered in the portal
  blob?: Blob;        // for binary items — served via object URL
}

const DB_NAME = "archmastery-library";
const STORE = "items";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB unavailable"));
  });
}

function tx(db: IDBDatabase, mode: IDBTransactionMode): IDBObjectStore {
  return db.transaction(STORE, mode).objectStore(STORE);
}

function requestAsPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB request failed"));
  });
}

export async function listItems(): Promise<LibraryItem[]> {
  const db = await openDb();
  const all = await requestAsPromise(tx(db, "readonly").getAll() as IDBRequest<LibraryItem[]>);
  return all.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export async function putItem(item: LibraryItem): Promise<void> {
  const db = await openDb();
  await requestAsPromise(tx(db, "readwrite").put(item));
}

export async function deleteItem(id: string): Promise<void> {
  const db = await openDb();
  await requestAsPromise(tx(db, "readwrite").delete(id));
}

export function detectKind(filename: string): LibraryKind {
  const ext = filename.toLowerCase().split(".").pop() ?? "";
  if (["md", "markdown", "txt"].includes(ext)) return "doc";
  if (ext === "json") return "doc";
  if (["pdf"].includes(ext)) return "book";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) return "comic";
  if (["mp4", "webm", "mov"].includes(ext)) return "video";
  if (["pptx", "ppt"].includes(ext)) return "slides";
  if (["docx", "doc"].includes(ext)) return "guide";
  if (["epub", "mobi"].includes(ext)) return "book";
  return "story";
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(dataUrl: string): Blob {
  const [meta, b64] = dataUrl.split(",");
  const mime = (meta && /:(.*?);/.exec(meta)?.[1]) || "application/octet-stream";
  if (!b64) return new Blob([], { type: mime });
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export interface LibraryManifest {
  app: "architecture-mastery-library";
  version: 1;
  exportedAt: string;
  items: Array<Omit<LibraryItem, "blob"> & { dataUrl?: string }>;
}

export async function exportManifest(): Promise<string> {
  const items = await listItems();
  const manifest: LibraryManifest = {
    app: "architecture-mastery-library",
    version: 1,
    exportedAt: new Date().toISOString(),
    items: [],
  };
  for (const item of items) {
    const { blob, ...rest } = item;
    manifest.items.push({ ...rest, ...(blob ? { dataUrl: await blobToBase64(blob) } : {}) });
  }
  return JSON.stringify(manifest, null, 2);
}

export async function importManifest(json: string): Promise<number> {
  const parsed = JSON.parse(json) as LibraryManifest;
  if (parsed.app !== "architecture-mastery-library" || parsed.version !== 1) {
    throw new Error("Not an Architecture Mastery library export.");
  }
  let count = 0;
  for (const raw of parsed.items) {
    const { dataUrl, ...rest } = raw;
    const item: LibraryItem = { ...rest, ...(dataUrl ? { blob: base64ToBlob(dataUrl) } : {}) };
    await putItem(item);
    count += 1;
  }
  return count;
}
