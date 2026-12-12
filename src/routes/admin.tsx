import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { CollectionsManager } from "@/components/admin/CollectionsManager";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Pandora Glass Inc." }] }),
  component: AdminPage,
});

type Tab = "gallery" | "collections" | "quotes" | "messages";

function AdminPage() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("gallery");

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const uid = data.session?.user?.id ?? null;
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

  if (isAdmin === null) {
    return <div className="container-page py-24 text-sm text-muted-foreground">Loading…</div>;
  }

  if (!isAdmin) {
    return (
      <div className="container-page py-24 max-w-lg">
        <div className="eyebrow mb-4">Admin</div>
        <h1 className="display text-3xl">Not authorized</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Your account doesn't have admin access.
        </p>
        <button onClick={() => supabase.auth.signOut()} className="mt-6 text-sm border-b border-foreground pb-0.5">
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
        {(["gallery", "collections", "quotes", "messages"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`py-3 text-sm whitespace-nowrap capitalize ${tab === t ? "border-b-2 border-foreground -mb-px font-medium" : "text-muted-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="py-8">
        {tab === "gallery" && <GalleryManager />}
        {tab === "collections" && <CollectionsManager />}
        {tab === "quotes" && <QuotesList />}
        {tab === "messages" && <MessagesList />}
      </div>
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
