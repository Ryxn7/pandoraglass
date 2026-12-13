import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { removeUnusedImages, uploadImage } from "@/lib/media";
import type { Tables } from "@/integrations/supabase/types";
import { toast } from "sonner";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2, Upload, X, Check, Pencil } from "lucide-react";

type Collection = Tables<"gallery_collections">;
type Item = Tables<"gallery_items">;

const ALL = "__all__";
const UNASSIGNED = "__unassigned__";

export function GalleryManager() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState<string>(ALL);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const uploading = progress !== null;
  const [uploadTarget, setUploadTarget] = useState<string>(UNASSIGNED);
  const [editingTitle, setEditingTitle] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const [{ data: cols }, { data: its }] = await Promise.all([
      supabase.from("gallery_collections").select("*").order("sort_order"),
      supabase.from("gallery_items").select("*").order("sort_order"),
    ]);
    setCollections((cols ?? []) as Collection[]);
    setItems((its ?? []) as Item[]);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  // New uploads go into the collection being viewed, unless the admin picks another.
  useEffect(() => {
    if (active !== ALL) setUploadTarget(active);
  }, [active]);

  const visible = useMemo(() => {
    if (active === ALL) return items;
    if (active === UNASSIGNED) return items.filter((i) => !i.collection_slug);
    return items.filter((i) => i.collection_slug === active);
  }, [items, active]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of items) {
      const key = it.collection_slug ?? UNASSIGNED;
      m.set(key, (m.get(key) ?? 0) + 1);
    }
    return m;
  }, [items]);

  const activeCollection = collections.find((c) => c.slug === active) ?? null;

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function clearSelection() {
    setSelected(new Set());
  }

  /* ---- Drag reorder within current view ---- */
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function onDragEnd(e: DragEndEvent) {
    const { active: a, over } = e;
    if (!over || a.id === over.id) return;
    const ids = visible.map((i) => i.id);
    const oldIdx = ids.indexOf(String(a.id));
    const newIdx = ids.indexOf(String(over.id));
    if (oldIdx < 0 || newIdx < 0) return;
    const reordered = arrayMove(visible, oldIdx, newIdx);
    // Optimistic local
    const byId = new Map(reordered.map((it, i) => [it.id, i]));
    setItems((prev) =>
      [...prev].sort((x, y) => {
        const xi = byId.get(x.id);
        const yi = byId.get(y.id);
        if (xi != null && yi != null) return xi - yi;
        return x.sort_order - y.sort_order;
      }),
    );
    // Persist sort_order for the visible set
    const updates = reordered.map((it, i) =>
      supabase.from("gallery_items").update({ sort_order: i }).eq("id", it.id),
    );
    const results = await Promise.all(updates);
    if (results.some((r) => r.error)) {
      toast.error("Couldn't save new order");
      load();
    }
  }

  /* ---- Bulk upload: compress in the browser, store in media/gallery/ ---- */
  async function uploadFiles(files: FileList | File[]) {
    const arr = Array.from(files).filter(
      (f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name),
    );
    const skipped = files.length - arr.length;
    if (skipped)
      toast.error(
        `Skipped ${skipped} file${skipped === 1 ? "" : "s"} that ${skipped === 1 ? "isn't an image" : "aren't images"}`,
      );
    if (arr.length === 0) return;
    const targetSlug = uploadTarget === UNASSIGNED ? null : uploadTarget;
    const targetName = targetSlug
      ? (collections.find((c) => c.slug === targetSlug)?.title ?? targetSlug)
      : "Unassigned";
    let nextOrder =
      items
        .filter((i) => i.collection_slug === targetSlug)
        .reduce((m, i) => Math.max(m, i.sort_order), -1) + 1;
    setProgress({ done: 0, total: arr.length });
    let ok = 0;
    const errors: string[] = [];
    for (const file of arr) {
      try {
        const url = await uploadImage(file, "gallery");
        const titleBase = file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .trim();
        const ins = await supabase.from("gallery_items").insert({
          title: titleBase || "Untitled",
          image_url: url,
          collection_slug: targetSlug,
          sort_order: nextOrder++,
        });
        if (ins.error) {
          await removeUnusedImages([url]); // don't leave an orphaned file behind
          throw new Error(`${file.name}: ${ins.error.message}`);
        }
        ok++;
      } catch (e) {
        errors.push(e instanceof Error ? e.message : `${file.name}: upload failed`);
      }
      setProgress((p) => (p ? { ...p, done: p.done + 1 } : p));
    }
    setProgress(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (ok) toast.success(`Added ${ok} photo${ok === 1 ? "" : "s"} to ${targetName}`);
    for (const msg of errors) toast.error(msg);
    if (active !== ALL && active !== uploadTarget) setActive(uploadTarget);
    load();
  }

  /* ---- Per-item actions ---- */
  async function moveItems(ids: string[], toSlug: string | null) {
    // Moved photos go to the end of the destination collection, in their current order.
    const moving = items.filter((i) => ids.includes(i.id));
    const start =
      items
        .filter((i) => i.collection_slug === toSlug && !ids.includes(i.id))
        .reduce((m, i) => Math.max(m, i.sort_order), -1) + 1;
    const results = await Promise.all(
      moving.map((it, k) =>
        supabase
          .from("gallery_items")
          .update({ collection_slug: toSlug, sort_order: start + k })
          .eq("id", it.id),
      ),
    );
    const failed = results.find((r) => r.error);
    if (failed?.error) toast.error(failed.error.message);
    else toast.success(`Moved ${ids.length} photo${ids.length === 1 ? "" : "s"}`);
    clearSelection();
    load();
  }
  async function deleteItems(ids: string[]) {
    if (
      !confirm(
        `Delete ${ids.length} photo${ids.length === 1 ? "" : "s"}? This also deletes the image file${ids.length === 1 ? "" : "s"} and can't be undone.`,
      )
    )
      return;
    const urls = items.filter((i) => ids.includes(i.id)).map((i) => i.image_url);
    const { error } = await supabase.from("gallery_items").delete().in("id", ids);
    if (error) return toast.error(error.message);
    const leftover = await removeUnusedImages(urls);
    if (leftover)
      toast.warning(
        `Photos deleted, but ${leftover} image file${leftover === 1 ? "" : "s"} couldn't be removed from storage`,
      );
    else toast.success("Deleted");
    clearSelection();
    load();
  }
  async function renameItem(id: string, title: string) {
    const { error } = await supabase.from("gallery_items").update({ title }).eq("id", id);
    if (error) toast.error(error.message);
    else setItems((p) => p.map((i) => (i.id === id ? { ...i, title } : i)));
  }

  /* ---- Drop zone ---- */
  const [dragOver, setDragOver] = useState(false);
  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (!uploading && e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files);
  }

  const sidebarBtn = (key: string, label: string, count: number) => (
    <button
      key={key}
      onClick={() => {
        setActive(key);
        clearSelection();
      }}
      className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between transition-colors ${
        active === key ? "bg-foreground text-background" : "hover:bg-muted"
      }`}
    >
      <span className="truncate">{label}</span>
      <span
        className={`text-xs tabular-nums ml-2 ${active === key ? "opacity-80" : "text-muted-foreground"}`}
      >
        {count}
      </span>
    </button>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6">
      {/* Sidebar */}
      <aside className="border border-hairline divide-y divide-hairline self-start">
        <div className="p-3 eyebrow">Collections</div>
        <div className="py-1">
          {sidebarBtn(ALL, "All photos", items.length)}
          {sidebarBtn(UNASSIGNED, "Unassigned", counts.get(UNASSIGNED) ?? 0)}
        </div>
        <div className="py-1 max-h-[60vh] overflow-auto">
          {collections.map((c) => sidebarBtn(c.slug, c.title, counts.get(c.slug) ?? 0))}
          {collections.length === 0 && (
            <div className="px-3 py-4 text-xs text-muted-foreground">
              No collections — create one in the Collections tab.
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <section className="min-w-0">
        <header className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0">
            <h2 className="display text-2xl truncate">
              {active === ALL
                ? "All photos"
                : active === UNASSIGNED
                  ? "Unassigned"
                  : (activeCollection?.title ?? active)}
            </h2>
            {activeCollection?.description && (
              <p className="text-xs text-muted-foreground mt-1 max-w-xl">
                {activeCollection.description}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {visible.length} photo{visible.length === 1 ? "" : "s"} · drag to reorder
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <label className="text-xs text-muted-foreground flex items-center gap-1.5">
              Add to
              <select
                value={uploadTarget}
                onChange={(e) => setUploadTarget(e.target.value)}
                disabled={uploading}
                className="text-xs text-foreground bg-transparent border border-hairline px-2 py-2 max-w-[160px]"
              >
                <option value={UNASSIGNED}>Unassigned (hidden)</option>
                {collections.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => e.target.files && uploadFiles(e.target.files)}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="bg-foreground text-background px-4 py-2 text-xs inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />{" "}
              {progress
                ? `Uploading ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…`
                : "Add photos"}
            </button>
          </div>
        </header>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`border border-dashed p-3 transition-colors ${dragOver ? "border-foreground bg-muted/40" : "border-hairline"}`}
        >
          {visible.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              Drop photos here or click <b>Add photos</b> to upload. They're resized and compressed
              for the web automatically.
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={visible.map((i) => i.id)} strategy={rectSortingStrategy}>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {visible.map((it) => (
                    <PhotoTile
                      key={it.id}
                      item={it}
                      collections={collections}
                      selected={selected.has(it.id)}
                      onToggleSelect={() => toggleSelect(it.id)}
                      onMove={(slug) => moveItems([it.id], slug)}
                      onDelete={() => deleteItems([it.id])}
                      editing={editingTitle === it.id}
                      onStartEdit={() => setEditingTitle(it.id)}
                      onFinishEdit={(t) => {
                        setEditingTitle(null);
                        if (t !== it.title) renameItem(it.id, t);
                      }}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </section>

      {/* Selection action bar */}
      {selected.size > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-foreground text-background shadow-lg px-4 py-3 flex items-center gap-3 text-sm">
          <span className="font-medium">{selected.size} selected</span>
          <select
            className="bg-background text-foreground text-xs px-2 py-1.5"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value)
                moveItems([...selected], e.target.value === UNASSIGNED ? null : e.target.value);
              e.currentTarget.value = "";
            }}
          >
            <option value="" disabled>
              Move to…
            </option>
            <option value={UNASSIGNED}>(Unassigned)</option>
            {collections.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
          <button
            onClick={() => deleteItems([...selected])}
            className="text-xs inline-flex items-center gap-1.5 hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
          <button onClick={clearSelection} className="text-xs opacity-70 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

function PhotoTile({
  item,
  collections,
  selected,
  onToggleSelect,
  onMove,
  onDelete,
  editing,
  onStartEdit,
  onFinishEdit,
}: {
  item: Item;
  collections: Collection[];
  selected: boolean;
  onToggleSelect: () => void;
  onMove: (slug: string | null) => void;
  onDelete: () => void;
  editing: boolean;
  onStartEdit: () => void;
  onFinishEdit: (title: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };
  const [val, setVal] = useState(item.title);
  useEffect(() => setVal(item.title), [item.title, editing]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative border ${selected ? "border-foreground ring-1 ring-foreground" : "border-hairline"} bg-background`}
    >
      <div className="relative aspect-square bg-muted overflow-hidden">
        {item.image_url && (
          <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
        )}
        <button
          type="button"
          onClick={onToggleSelect}
          aria-label={selected ? "Deselect" : "Select"}
          className={`absolute top-2 left-2 h-6 w-6 flex items-center justify-center text-xs border ${
            selected
              ? "bg-foreground text-background border-foreground"
              : "bg-background/80 backdrop-blur-sm border-hairline opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity"
          }`}
        >
          {selected && <Check className="h-3.5 w-3.5" />}
        </button>
        <button
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="absolute top-2 right-2 h-6 w-6 flex items-center justify-center bg-background/80 backdrop-blur-sm border border-hairline opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity cursor-grab active:cursor-grabbing touch-none"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="p-2">
        {editing ? (
          <input
            autoFocus
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onBlur={() => onFinishEdit(val.trim() || item.title)}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              if (e.key === "Escape") {
                setVal(item.title);
                onFinishEdit(item.title);
              }
            }}
            className="w-full text-xs font-medium border-b border-foreground bg-transparent outline-none py-0.5"
          />
        ) : (
          <button
            type="button"
            onClick={onStartEdit}
            className="flex items-center gap-1 text-xs font-medium text-left w-full truncate hover:text-foreground/70"
            title="Click to rename"
          >
            <span className="truncate">{item.title}</span>
            <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-60 shrink-0" />
          </button>
        )}
        <div className="mt-1 flex items-center justify-between gap-1">
          <select
            value={item.collection_slug ?? ""}
            onChange={(e) => onMove(e.target.value || null)}
            className="text-[10px] bg-transparent border border-hairline px-1 py-0.5 max-w-[110px] truncate"
            title="Move to collection"
          >
            <option value="">(Unassigned)</option>
            {collections.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
          <button
            onClick={onDelete}
            className="text-destructive opacity-60 hover:opacity-100"
            title="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
