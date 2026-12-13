import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { uploadImage } from "@/lib/media";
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
import { GripVertical, Pencil, Trash2 } from "lucide-react";

type Collection = Tables<"gallery_collections">;

export function CollectionsManager() {
  const [items, setItems] = useState<Collection[]>([]);
  const [editing, setEditing] = useState<Partial<Collection> | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from("gallery_collections").select("*").order("sort_order");
    setItems((data ?? []) as Collection[]);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const ids = items.map((i) => i.id);
    const oldIdx = ids.indexOf(String(active.id));
    const newIdx = ids.indexOf(String(over.id));
    if (oldIdx < 0 || newIdx < 0) return;
    const reordered = arrayMove(items, oldIdx, newIdx);
    setItems(reordered);
    const updates = reordered.map((it, i) =>
      supabase.from("gallery_collections").update({ sort_order: i }).eq("id", it.id),
    );
    const r = await Promise.all(updates);
    if (r.some((x) => x.error)) {
      toast.error("Couldn't save order");
      load();
    }
  }

  async function uploadCover(file: File) {
    setUploading(true);
    try {
      const url = await uploadImage(file, "collections");
      setEditing((x) => ({ ...x, cover_image_url: url }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save(f: Partial<Collection>) {
    if (!f.title || !f.slug) return toast.error("Title and slug required");
    const payload = {
      title: f.title,
      slug: f.slug,
      description: f.description ?? null,
      cover_image_url: f.cover_image_url ?? null,
      sort_order: f.sort_order ?? items.length,
    };
    const { error } = f.id
      ? await supabase.from("gallery_collections").update(payload).eq("id", f.id)
      : await supabase.from("gallery_collections").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setEditing(null);
    load();
  }

  async function del(id: string) {
    if (!confirm("Delete this collection? Photos inside will become unassigned.")) return;
    const { error } = await supabase.from("gallery_collections").delete().eq("id", id);
    if (error) toast.error(error.message);
    else load();
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-sm font-medium">Collections ({items.length})</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Drag to reorder how they appear on the public gallery page.
          </p>
        </div>
        <button
          onClick={() =>
            setEditing({
              slug: "",
              title: "",
              description: "",
              cover_image_url: "",
              sort_order: items.length,
            })
          }
          className="bg-foreground text-background px-4 py-2 text-xs"
        >
          Add collection
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((i) => i.id)} strategy={rectSortingStrategy}>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {items.map((c) => (
              <CollectionTile
                key={c.id}
                c={c}
                onEdit={() => setEditing(c)}
                onDelete={() => del(c.id)}
              />
            ))}
            {items.length === 0 && (
              <div className="col-span-full p-6 text-center text-sm text-muted-foreground border border-dashed border-hairline">
                No collections yet.
              </div>
            )}
          </div>
        </SortableContext>
      </DndContext>

      {editing && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4 overflow-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save(editing);
            }}
            className="bg-background w-full max-w-lg border border-hairline p-6 space-y-4 max-h-[90vh] overflow-auto"
          >
            <h3 className="display text-xl">{editing.id ? "Edit" : "New"} collection</h3>
            <label className="block">
              <span className="eyebrow block mb-1.5">Title</span>
              <input
                required
                className="inp"
                value={editing.title ?? ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="eyebrow block mb-1.5">Slug</span>
              <input
                required
                className="inp"
                value={editing.slug ?? ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                  })
                }
              />
            </label>
            <label className="block">
              <span className="eyebrow block mb-1.5">Description</span>
              <textarea
                className="inp"
                value={editing.description ?? ""}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="eyebrow block mb-1.5">Cover image</span>
              <input
                className="inp"
                placeholder="URL or upload below"
                value={editing.cover_image_url ?? ""}
                onChange={(e) => setEditing({ ...editing, cover_image_url: e.target.value })}
              />
              <input
                type="file"
                accept="image/*"
                className="mt-2 text-xs"
                onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0])}
              />
              {uploading && <div className="text-xs mt-1">Uploading…</div>}
              {editing.cover_image_url && (
                <img src={editing.cover_image_url} alt="" className="mt-2 h-24 object-cover" />
              )}
            </label>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button className="bg-foreground text-background px-4 py-2 text-sm">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function CollectionTile({
  c,
  onEdit,
  onDelete,
}: {
  c: Collection;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: c.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative border border-hairline p-3 bg-background"
    >
      <button
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="absolute top-2 right-2 h-7 w-7 flex items-center justify-center bg-background/80 backdrop-blur-sm border border-hairline opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      {c.cover_image_url ? (
        <img src={c.cover_image_url} alt="" className="w-full aspect-[4/3] object-cover" />
      ) : (
        <div className="w-full aspect-[4/3] bg-muted" />
      )}
      <div className="text-sm font-medium mt-2">{c.title}</div>
      <div className="text-xs text-muted-foreground">/{c.slug}</div>
      <div className="flex gap-3 mt-2">
        <button onClick={onEdit} className="text-xs underline inline-flex items-center gap-1">
          <Pencil className="h-3 w-3" /> Edit
        </button>
        <button
          onClick={onDelete}
          className="text-xs text-destructive underline inline-flex items-center gap-1"
        >
          <Trash2 className="h-3 w-3" /> Delete
        </button>
      </div>
    </div>
  );
}
