import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { CollectionsManager } from "@/components/admin/CollectionsManager";
import { MessagesList, QuotesList } from "@/components/admin/Inbox";
import { pageTitle } from "@/content/site";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: pageTitle("Admin") }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

const TABS = ["gallery", "collections", "quotes", "messages"] as const;
type Tab = (typeof TABS)[number];

function AdminPage() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("gallery");

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const uid = data.session?.user?.id ?? null;
      if (!uid) {
        navigate({ to: "/auth" });
        return;
      }
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", uid);
      const admin = (roles ?? []).some((r) => r.role === "admin");
      setIsAdmin(admin);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) navigate({ to: "/auth" });
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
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
        <button
          onClick={() => supabase.auth.signOut()}
          className="mt-6 text-sm border-b border-foreground pb-0.5"
        >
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
          <Link to="/" className="text-sm hover:underline">
            View site
          </Link>
          <button
            onClick={() => supabase.auth.signOut()}
            className="text-sm border-b border-foreground pb-0.5"
          >
            Sign out
          </button>
        </div>
      </div>

      <div className="border-b border-hairline flex gap-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`py-3 text-sm whitespace-nowrap capitalize ${tab === t ? "border-b-2 border-foreground -mb-px font-medium" : "text-muted-foreground"}`}
          >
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
