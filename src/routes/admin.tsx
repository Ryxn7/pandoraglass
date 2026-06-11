import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatPrice } from "@/lib/cart";
import { useServerFn } from "@tanstack/react-start";
import { claimFirstAdmin } from "@/lib/admin.functions";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { CollectionsManager } from "@/components/admin/CollectionsManager";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Pandora Glass Inc." }] }),
  component: AdminPage,
});

type Tab = "products" | "categories" | "gallery" | "collections" | "orders" | "quotes" | "messages";

function AdminPage() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("products");

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const uid = data.session?.user?.id ?? null;
      setUserId(uid);
      if (!uid) { navigate({ to: "/auth" }); return; }
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", uid);
      const admin = (roles ?? []).some((r) => r.role === "admin");
      setIsAdmin(admin);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) navigate({ to: "/auth" });
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, [navigate]);

  const claimAdmin = useServerFn(claimFirstAdmin);
  async function makeMeAdmin() {
    if (!userId) return;
    try {
      const res = await claimAdmin({ data: undefined as never });
      if (res.ok) {
        toast.success("You are now admin.");
        setIsAdmin(true);
      } else if (res.error === "admin_exists") {
        toast.error("An admin already exists. Ask them to grant you access.");
      } else {
        toast.error("Could not claim admin. Please try again.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Could not claim admin. Please try again.");
    }
  }

  if (isAdmin === null) {
    return <div className="container-page py-24 text-sm text-muted-foreground">Loading…</div>;
  }

  if (!isAdmin) {
    return (
      <div className="container-page py-24 max-w-lg">
        <div className="eyebrow mb-4">Admin</div>
        <h1 className="display text-3xl">Not authorized</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Your account doesn't have admin access yet. If you're the first user setting up
          this site, you can claim admin once.
        </p>
        <button onClick={makeMeAdmin} className="mt-6 bg-foreground text-background px-5 py-2.5 text-sm">
          Claim admin (first-user only)
        </button>
        <button onClick={() => supabase.auth.signOut()} className="ml-4 text-sm border-b border-foreground pb-0.5">
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="eyebrow">Admin</div>
          <h1 className="display text-3xl mt-1">Dashboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm hover:underline">View site</Link>
          <button onClick={() => supabase.auth.signOut()} className="text-sm border-b border-foreground pb-0.5">Sign out</button>
        </div>
      </div>

      <div className="border-b border-hairline flex gap-6 overflow-x-auto">
        {(["products", "categories", "gallery", "collections", "orders", "quotes", "messages"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`py-3 text-sm whitespace-nowrap capitalize ${tab === t ? "border-b-2 border-foreground -mb-px font-medium" : "text-muted-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="py-8">
        {tab === "products" && <ProductsAdmin />}
        {tab === "categories" && <CategoriesAdmin />}
        {tab === "gallery" && <GalleryManager />}
        {tab === "collections" && <CollectionsManager />}
        {tab === "orders" && <OrdersList />}
        {tab === "quotes" && <QuotesList />}
        {tab === "messages" && <MessagesList />}
      </div>
    </div>
  );
}

/* ---------- Products ---------- */
function ProductsAdmin() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);

  async function load() {
    const [{ data: p }, { data: c }] = await Promise.all([
      supabase.from("products").select("*").order("sort_order"),
      supabase.from("categories").select("*").order("sort_order"),
    ]);
    setProducts(p ?? []); setCategories(c ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save(form: any) {
    const payload = { ...form, price_cents: Number(form.price_cents) || 0, sort_order: Number(form.sort_order) || 0 };
    const { error } = form.id
      ? await supabase.from("products").update(payload).eq("id", form.id)
      : await supabase.from("products").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved"); setEditing(null); load();
  }
  async function del(id: string) {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); load(); }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm font-medium">Products ({products.length})</h2>
        <button onClick={() => setEditing({ name: "", slug: "", description: "", price_cents: 0, image_url: "", in_stock: true, sort_order: 0, category_id: categories[0]?.id ?? null })}
          className="bg-foreground text-background px-4 py-2 text-xs">Add product</button>
      </div>
      <div className="border border-hairline divide-y divide-hairline">
        {products.map((p) => (
          <div key={p.id} className="p-4 flex gap-4 items-center">
            <div className="w-14 h-14 bg-muted flex-shrink-0">
              {p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{p.name}</div>
              <div className="text-xs text-muted-foreground">{formatPrice(p.price_cents)} · {p.in_stock ? "In stock" : "Out of stock"}</div>
            </div>
            <button onClick={() => setEditing(p)} className="text-xs underline">Edit</button>
            <button onClick={() => del(p.id)} className="text-xs text-destructive underline">Delete</button>
          </div>
        ))}
        {products.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">No products yet.</div>}
      </div>

      {editing && (
        <ProductEditor product={editing} categories={categories} onCancel={() => setEditing(null)} onSave={save} />
      )}
    </div>
  );
}

function ProductEditor({ product, categories, onCancel, onSave }: any) {
  const [f, setF] = useState(product);
  const u = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));
  const [uploading, setUploading] = useState(false);

  async function uploadFile(file: File) {
    setUploading(true);
    const path = `products/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) { toast.error(error.message); setUploading(false); return; }
    const { data } = supabase.storage.from("media").getPublicUrl(path);
    u("image_url", data.publicUrl);
    setUploading(false);
  }

  return (
    <div className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4 overflow-auto">
      <form onSubmit={(e) => { e.preventDefault(); onSave(f); }} className="bg-background w-full max-w-2xl border border-hairline p-6 space-y-4 max-h-[90vh] overflow-auto">
        <h3 className="display text-2xl">{f.id ? "Edit product" : "New product"}</h3>
        <Row label="Name"><input required className="inp" value={f.name} onChange={(e) => u("name", e.target.value)} /></Row>
        <Row label="Slug (unique, lowercase)"><input required className="inp" value={f.slug} onChange={(e) => u("slug", e.target.value)} /></Row>
        <Row label="Description"><textarea rows={3} className="inp" value={f.description ?? ""} onChange={(e) => u("description", e.target.value)} /></Row>
        <div className="grid grid-cols-2 gap-4">
          <Row label="Price (cents)"><input required type="number" className="inp" value={f.price_cents} onChange={(e) => u("price_cents", e.target.value)} /></Row>
          <Row label="Sort order"><input type="number" className="inp" value={f.sort_order} onChange={(e) => u("sort_order", e.target.value)} /></Row>
        </div>
        <Row label="Category">
          <select className="inp" value={f.category_id ?? ""} onChange={(e) => u("category_id", e.target.value || null)}>
            <option value="">(none)</option>
            {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Row>
        <Row label="Image URL">
          <div className="flex gap-2">
            <input className="inp flex-1" value={f.image_url ?? ""} onChange={(e) => u("image_url", e.target.value)} placeholder="https://… or upload below" />
          </div>
          <input type="file" accept="image/*" disabled={uploading}
            onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0])}
            className="mt-2 text-xs" />
          {uploading && <div className="text-xs mt-1">Uploading…</div>}
          {f.image_url && <img src={f.image_url} alt="" className="mt-2 h-24 object-cover" />}
        </Row>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.in_stock} onChange={(e) => u("in_stock", e.target.checked)} />
          In stock
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCancel} className="text-sm">Cancel</button>
          <button className="bg-foreground text-background px-5 py-2 text-sm">Save</button>
        </div>
      </form>
    </div>
  );
}

const Row = ({ label, children }: any) => (
  <label className="block">
    <span className="eyebrow block mb-1.5">{label}</span>
    {children}
  </label>
);

/* ---------- Categories ---------- */
function CategoriesAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const load = () => supabase.from("categories").select("*").order("sort_order").then(({ data }) => setItems(data ?? []));
  useEffect(() => { load(); }, []);
  async function save(f: any) {
    const payload = { ...f, sort_order: Number(f.sort_order) || 0 };
    const { error } = f.id ? await supabase.from("categories").update(payload).eq("id", f.id) : await supabase.from("categories").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved"); setEditing(null); load();
  }
  async function del(id: string) {
    if (!confirm("Delete?")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) toast.error(error.message); else load();
  }
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm font-medium">Categories</h2>
        <button onClick={() => setEditing({ name: "", slug: "", description: "", sort_order: 0 })} className="bg-foreground text-background px-4 py-2 text-xs">Add category</button>
      </div>
      <div className="border border-hairline divide-y divide-hairline">
        {items.map((c) => (
          <div key={c.id} className="p-4 flex items-center gap-4">
            <div className="flex-1">
              <div className="text-sm font-medium">{c.name}</div>
              <div className="text-xs text-muted-foreground">/{c.slug}</div>
            </div>
            <button onClick={() => setEditing(c)} className="text-xs underline">Edit</button>
            <button onClick={() => del(c.id)} className="text-xs text-destructive underline">Delete</button>
          </div>
        ))}
      </div>
      {editing && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4">
          <form onSubmit={(e) => { e.preventDefault(); save(editing); }} className="bg-background w-full max-w-md border border-hairline p-6 space-y-4">
            <h3 className="display text-xl">{editing.id ? "Edit" : "New"} category</h3>
            <Row label="Name"><input required className="inp" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Row>
            <Row label="Slug"><input required className="inp" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></Row>
            <Row label="Description"><textarea className="inp" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Row>
            <Row label="Sort order"><input type="number" className="inp" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></Row>
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setEditing(null)}>Cancel</button><button className="bg-foreground text-background px-4 py-2 text-sm">Save</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ---------- Gallery ---------- */
function GalleryAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  async function load() {
    const [{ data: items }, { data: cols }] = await Promise.all([
      supabase.from("gallery_items").select("*").order("sort_order"),
      supabase.from("gallery_collections").select("*").order("sort_order"),
    ]);
    setItems(items ?? []); setCollections(cols ?? []);
  }
  useEffect(() => { load(); }, []);
  const [uploading, setUploading] = useState(false);
  async function upload(file: File) {
    setUploading(true);
    const path = `gallery/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) { toast.error(error.message); setUploading(false); return; }
    const { data } = supabase.storage.from("media").getPublicUrl(path);
    setEditing((x: any) => ({ ...x, image_url: data.publicUrl }));
    setUploading(false);
  }
  async function save(f: any) {
    const payload = { ...f, collection_slug: f.collection_slug || null };
    const { error } = f.id ? await supabase.from("gallery_items").update(payload).eq("id", f.id) : await supabase.from("gallery_items").insert(payload);
    if (error) return toast.error(error.message);
    setEditing(null); load();
  }
  async function del(id: string) {
    if (!confirm("Delete?")) return;
    await supabase.from("gallery_items").delete().eq("id", id); load();
  }
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm font-medium">Gallery items</h2>
        <button onClick={() => setEditing({ title: "", description: "", image_url: "", category: "", collection_slug: collections[0]?.slug ?? "", sort_order: 0 })} className="bg-foreground text-background px-4 py-2 text-xs">Add item</button>
      </div>
      {collections.length === 0 && (
        <div className="mb-4 p-3 border border-hairline text-xs text-muted-foreground">
          Create a collection first in the <b>Collections</b> tab so you can group photos (e.g. Frameless Showers).
        </div>
      )}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((g) => (
          <div key={g.id} className="border border-hairline p-3">
            {g.image_url && <img src={g.image_url} alt="" className="w-full aspect-square object-cover" />}
            <div className="text-sm font-medium mt-2">{g.title}</div>
            <div className="text-xs text-muted-foreground">{g.collection_slug || g.category || "—"}</div>
            <div className="flex gap-3 mt-2">
              <button onClick={() => setEditing(g)} className="text-xs underline">Edit</button>
              <button onClick={() => del(g.id)} className="text-xs text-destructive underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
      {editing && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4 overflow-auto">
          <form onSubmit={(e) => { e.preventDefault(); save(editing); }} className="bg-background w-full max-w-lg border border-hairline p-6 space-y-4 max-h-[90vh] overflow-auto">
            <h3 className="display text-xl">{editing.id ? "Edit" : "New"} gallery item</h3>
            <Row label="Title"><input required className="inp" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Row>
            <Row label="Collection">
              <select className="inp" value={editing.collection_slug ?? ""} onChange={(e) => setEditing({ ...editing, collection_slug: e.target.value })}>
                <option value="">(none)</option>
                {collections.map((c: any) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
              </select>
            </Row>
            <Row label="Description"><textarea className="inp" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Row>
            <Row label="Image">
              <input className="inp" placeholder="URL or upload below" value={editing.image_url ?? ""} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} />
              <input type="file" accept="image/*" className="mt-2 text-xs" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
              {uploading && <div className="text-xs mt-1">Uploading…</div>}
              {editing.image_url && <img src={editing.image_url} alt="" className="mt-2 h-24 object-cover" />}
            </Row>
            <Row label="Sort order"><input type="number" className="inp" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} /></Row>
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setEditing(null)}>Cancel</button><button className="bg-foreground text-background px-4 py-2 text-sm">Save</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ---------- Collections ---------- */
function CollectionsAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [uploading, setUploading] = useState(false);
  const load = () => supabase.from("gallery_collections").select("*").order("sort_order").then(({ data }) => setItems(data ?? []));
  useEffect(() => { load(); }, []);
  async function upload(file: File) {
    setUploading(true);
    const path = `collections/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) { toast.error(error.message); setUploading(false); return; }
    const { data } = supabase.storage.from("media").getPublicUrl(path);
    setEditing((x: any) => ({ ...x, cover_image_url: data.publicUrl }));
    setUploading(false);
  }
  async function save(f: any) {
    const payload = { ...f, sort_order: Number(f.sort_order) || 0 };
    const { error } = f.id ? await supabase.from("gallery_collections").update(payload).eq("id", f.id) : await supabase.from("gallery_collections").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved"); setEditing(null); load();
  }
  async function del(id: string) {
    if (!confirm("Delete this collection? Photos inside will become uncategorized.")) return;
    const { error } = await supabase.from("gallery_collections").delete().eq("id", id);
    if (error) toast.error(error.message); else load();
  }
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm font-medium">Collections ({items.length})</h2>
        <button onClick={() => setEditing({ slug: "", title: "", description: "", cover_image_url: "", sort_order: 0 })} className="bg-foreground text-background px-4 py-2 text-xs">Add collection</button>
      </div>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((c) => (
          <div key={c.id} className="border border-hairline p-3">
            {c.cover_image_url && <img src={c.cover_image_url} alt="" className="w-full aspect-[4/3] object-cover" />}
            <div className="text-sm font-medium mt-2">{c.title}</div>
            <div className="text-xs text-muted-foreground">/{c.slug}</div>
            <div className="flex gap-3 mt-2">
              <button onClick={() => setEditing(c)} className="text-xs underline">Edit</button>
              <button onClick={() => del(c.id)} className="text-xs text-destructive underline">Delete</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="col-span-full p-6 text-center text-sm text-muted-foreground border border-dashed border-hairline">No collections yet.</div>}
      </div>
      {editing && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4 overflow-auto">
          <form onSubmit={(e) => { e.preventDefault(); save(editing); }} className="bg-background w-full max-w-lg border border-hairline p-6 space-y-4 max-h-[90vh] overflow-auto">
            <h3 className="display text-xl">{editing.id ? "Edit" : "New"} collection</h3>
            <Row label="Title"><input required className="inp" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Row>
            <Row label="Slug (e.g. frameless-showers)"><input required className="inp" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} /></Row>
            <Row label="Description"><textarea className="inp" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Row>
            <Row label="Cover image">
              <input className="inp" placeholder="URL or upload below" value={editing.cover_image_url ?? ""} onChange={(e) => setEditing({ ...editing, cover_image_url: e.target.value })} />
              <input type="file" accept="image/*" className="mt-2 text-xs" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
              {uploading && <div className="text-xs mt-1">Uploading…</div>}
              {editing.cover_image_url && <img src={editing.cover_image_url} alt="" className="mt-2 h-24 object-cover" />}
            </Row>
            <Row label="Sort order"><input type="number" className="inp" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></Row>
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setEditing(null)}>Cancel</button><button className="bg-foreground text-background px-4 py-2 text-sm">Save</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ---------- Orders / Quotes / Messages ---------- */
function OrdersList() {
  const [items, setItems] = useState<any[]>([]);
  const load = () => supabase.from("orders").select("*").order("created_at", { ascending: false }).then(({ data }) => setItems(data ?? []));
  useEffect(() => { load(); }, []);
  async function setStatus(id: string, status: string) {
    await supabase.from("orders").update({ status }).eq("id", id); load();
  }
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium">Orders ({items.length})</h2>
      {items.map((o) => (
        <details key={o.id} className="border border-hairline">
          <summary className="p-4 cursor-pointer flex justify-between items-center">
            <div>
              <div className="text-sm font-medium">{o.customer_name}</div>
              <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()} · {o.fulfillment} · {formatPrice(o.total_cents)}</div>
            </div>
            <span className="text-xs px-2 py-1 border border-hairline">{o.status}</span>
          </summary>
          <div className="p-4 border-t border-hairline text-sm space-y-2">
            <div>📧 {o.customer_email} {o.customer_phone && `· ☎ ${o.customer_phone}`}</div>
            {o.shipping_address && <div>Address: {o.shipping_address}</div>}
            {o.notes && <div>Notes: {o.notes}</div>}
            <ul className="list-disc list-inside text-xs">
              {(o.items as any[]).map((it, idx) => <li key={idx}>{it.name} × {it.qty} · {formatPrice(it.price_cents)}</li>)}
            </ul>
            <div className="flex gap-2 pt-2">
              {["pending", "confirmed", "fulfilled", "cancelled"].map((s) => (
                <button key={s} onClick={() => setStatus(o.id, s)} className="text-xs border border-hairline px-2 py-1 hover:border-foreground">{s}</button>
              ))}
            </div>
          </div>
        </details>
      ))}
      {items.length === 0 && <div className="text-sm text-muted-foreground">No orders yet.</div>}
    </div>
  );
}

function QuotesList() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { supabase.from("quote_requests").select("*").order("created_at", { ascending: false }).then(({ data }) => setItems(data ?? [])); }, []);
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium">Quote requests ({items.length})</h2>
      {items.map((q) => (
        <div key={q.id} className="border border-hairline p-4 text-sm space-y-1">
          <div className="font-medium">{q.name} <span className="text-muted-foreground">· {q.email}</span></div>
          <div className="text-xs text-muted-foreground">{new Date(q.created_at).toLocaleString()} · {q.project_type}</div>
          {q.dimensions && <div>Dimensions: {q.dimensions}</div>}
          {q.details && <div className="text-foreground/80">{q.details}</div>}
        </div>
      ))}
      {items.length === 0 && <div className="text-sm text-muted-foreground">No quote requests yet.</div>}
    </div>
  );
}

function MessagesList() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).then(({ data }) => setItems(data ?? [])); }, []);
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium">Messages ({items.length})</h2>
      {items.map((m) => (
        <div key={m.id} className="border border-hairline p-4 text-sm space-y-1">
          <div className="font-medium">{m.name} <span className="text-muted-foreground">· {m.email}</span></div>
          <div className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</div>
          <div className="text-foreground/80 mt-1">{m.message}</div>
        </div>
      ))}
      {items.length === 0 && <div className="text-sm text-muted-foreground">No messages yet.</div>}
    </div>
  );
}
