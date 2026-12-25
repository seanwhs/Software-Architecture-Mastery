import { useEffect, useMemo, useState } from "react";
import { Download, FileUp, Trash2, Upload } from "lucide-react";
import { Badge, Card, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  deleteItem, detectKind, exportManifest, importManifest, listItems, putItem,
  type LibraryItem, type LibraryKind,
} from "../lib/idb";
import { download } from "../lib/problemBank";
import { RenderMarkdown } from "./Reader";

const KINDS: Array<LibraryKind | "all"> = ["all", "doc", "book", "comic", "slides", "guide", "video", "story"];

function sizeLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Dynamic Content Uploader & Library (master prompt §4.8): browser-owned
 * content (books, docs, comics, videos, slides, guides, stories) persisted in
 * IndexedDB with JSON manifest export/import.
 */
export default function Library() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [kindFilter, setKindFilter] = useState<LibraryKind | "all">("all");
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<LibraryItem | null>(null);

  const refresh = () => {
    listItems().then(setItems).catch((e: Error) => setError(e.message));
  };
  useEffect(refresh, []);

  const visible = useMemo(
    () => items.filter((it) =>
      (kindFilter === "all" || it.kind === kindFilter) &&
      (!search.trim() || it.title.toLowerCase().includes(search.toLowerCase()))),
    [items, kindFilter, search],
  );

  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    setError(null); setNotice(null);
    for (const file of Array.from(files)) {
      const kind = detectKind(file.name);
      const isText = file.type.startsWith("text/") || /\.(md|markdown|txt|json)$/i.test(file.name);
      const item: LibraryItem = {
        id: `lib-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: file.name,
        kind,
        mime: file.type || "application/octet-stream",
        size: file.size,
        addedAt: new Date().toISOString(),
        tags: [kind],
        ...(isText ? { text: await file.text() } : { blob: file }),
      };
      await putItem(item);
    }
    setNotice(`${files.length} item${files.length === 1 ? "" : "s"} added to your library.`);
    refresh();
  };

  const doExport = async () => {
    const json = await exportManifest();
    download(`library-manifest-${new Date().toISOString().slice(0, 10)}.json`, json, "application/json");
  };

  const doImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const count = await importManifest(await file.text());
      setNotice(`Imported ${count} item(s) from manifest.`);
      refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        kicker="Dynamic content"
        title="Your library"
        sub="Upload your own material — books, documents, comics, videos, slide decks, guides, stories. Everything persists in this browser's IndexedDB and can be exported or re-imported as a JSON manifest. Nothing is uploaded anywhere."
      />

      <Card className="flex flex-wrap items-center gap-3 p-4">
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[color:var(--color-teal)] px-4 text-sm font-medium text-white hover:bg-[color:var(--color-teal-deep)]">
          <Upload size={15} aria-hidden="true" /> Add files
          <input
            type="file"
            multiple
            className="sr-only"
            aria-label="Choose files to add to the library"
            onChange={(e) => { void onFiles(e.target.files); e.currentTarget.value = ""; }}
          />
        </label>
        <Button variant="outline" size="sm" onClick={() => void doExport()}>
          <Download size={14} aria-hidden="true" /> Export manifest (JSON)
        </Button>
        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3 text-xs font-medium text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)] hover:text-[color:var(--color-teal-deep)]">
          <FileUp size={14} aria-hidden="true" /> Import manifest
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Choose a library manifest JSON to import"
            onChange={(e) => { void doImport(e.target.files?.[0]); e.currentTarget.value = ""; }}
          />
        </label>
        {notice && <span className="text-xs text-[color:var(--color-teal-deep)]" role="status">{notice}</span>}
        {error && <span className="text-xs text-[color:var(--color-orange-deep)]" role="alert">{error}</span>}
      </Card>

      <Card className="flex flex-wrap items-center gap-3 p-4">
        <select
          aria-label="Filter by kind"
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value as LibraryKind | "all")}
          className="rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-2 py-1.5 text-sm"
        >
          {KINDS.map((k) => <option key={k} value={k}>{k === "all" ? "All kinds" : k}</option>)}
        </select>
        <input
          type="search"
          aria-label="Search library"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="search titles…"
          className="w-56 rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3 py-1.5 text-sm"
        />
        <span className="text-xs text-[color:var(--color-inksub)]">{visible.length} item{visible.length === 1 ? "" : "s"}</span>
      </Card>

      {viewing ? (
        <Card>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="teal">{viewing.kind}</Badge>
              <h3 className="font-semibold">{viewing.title}</h3>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setViewing(null)}>Close</Button>
          </div>
          {viewing.text ? (
            <RenderMarkdown md={viewing.text} rigor="analytical" />
          ) : viewing.blob ? (
            viewing.mime.startsWith("image/") ? (
              <img src={URL.createObjectURL(viewing.blob)} alt={viewing.title} className="max-h-96 rounded-xl" />
            ) : (
              <a href={URL.createObjectURL(viewing.blob)} download={viewing.title} className="text-sm text-[color:var(--color-teal-deep)] underline">
                Open / download {viewing.title} ({viewing.mime})
              </a>
            )
          ) : null}
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((it) => (
            <Card key={it.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="muted">{it.kind}</Badge>
                <span className="font-[family-name:var(--font-num)] text-[10px] text-[color:var(--color-inksub)]">{sizeLabel(it.size)}</span>
              </div>
              <button type="button" className="text-left text-sm font-semibold text-[color:var(--color-teal-deep)] hover:underline" onClick={() => setViewing(it)}>
                {it.title}
              </button>
              <p className="text-[11px] text-[color:var(--color-inksub)]">added {new Date(it.addedAt).toLocaleString()}</p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-auto w-fit text-[color:var(--color-orange-deep)]"
                onClick={() => { void deleteItem(it.id).then(refresh); }}
              >
                <Trash2 size={13} aria-hidden="true" /> Remove
              </Button>
            </Card>
          ))}
          {visible.length === 0 && (
            <p className="text-sm text-[color:var(--color-inksub)]">Nothing here yet — add files above, or import a manifest from a previous session.</p>
          )}
        </div>
      )}
    </div>
  );
}
