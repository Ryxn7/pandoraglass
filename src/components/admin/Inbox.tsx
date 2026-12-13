import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

function useNewestFirst<T>(load: () => PromiseLike<{ data: T[] | null }>) {
  const [rows, setRows] = useState<T[] | null>(null);
  useEffect(() => {
    load().then(({ data }) => setRows(data ?? []));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount
  }, []);
  return rows;
}

function Sender({ name, email, phone }: { name: string; email: string; phone: string | null }) {
  return (
    <div className="font-medium">
      {name}{" "}
      <span className="text-muted-foreground font-normal">
        ·{" "}
        <a href={`mailto:${email}`} className="hover:underline">
          {email}
        </a>
        {phone && (
          <>
            {" · "}
            <a href={`tel:${phone}`} className="hover:underline">
              {phone}
            </a>
          </>
        )}
      </span>
    </div>
  );
}

function List<T extends { id: string }>({
  title,
  empty,
  rows,
  render,
}: {
  title: string;
  empty: string;
  rows: T[] | null;
  render: (row: T) => ReactNode;
}) {
  if (rows === null) return <div className="text-sm text-muted-foreground">Loading…</div>;
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium">
        {title} ({rows.length})
      </h2>
      {rows.map((row) => (
        <div key={row.id} className="border border-hairline p-4 text-sm space-y-1">
          {render(row)}
        </div>
      ))}
      {rows.length === 0 && <div className="text-sm text-muted-foreground">{empty}</div>}
    </div>
  );
}

const when = (iso: string) => new Date(iso).toLocaleString();

export function QuotesList() {
  const rows = useNewestFirst<Tables<"quote_requests">>(() =>
    supabase.from("quote_requests").select("*").order("created_at", { ascending: false }),
  );
  return (
    <List
      title="Quote requests"
      empty="No quote requests yet."
      rows={rows}
      render={(q) => (
        <>
          <Sender name={q.name} email={q.email} phone={q.phone} />
          <div className="text-xs text-muted-foreground">
            {when(q.created_at)}
            {q.project_type && ` · ${q.project_type}`}
          </div>
          {q.dimensions && <div>Dimensions: {q.dimensions}</div>}
          {q.details && <div className="text-foreground/80 whitespace-pre-line">{q.details}</div>}
        </>
      )}
    />
  );
}

export function MessagesList() {
  const rows = useNewestFirst<Tables<"contact_messages">>(() =>
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
  );
  return (
    <List
      title="Messages"
      empty="No messages yet."
      rows={rows}
      render={(m) => (
        <>
          <Sender name={m.name} email={m.email} phone={m.phone} />
          <div className="text-xs text-muted-foreground">{when(m.created_at)}</div>
          <div className="text-foreground/80 mt-1 whitespace-pre-line">{m.message}</div>
        </>
      )}
    />
  );
}
