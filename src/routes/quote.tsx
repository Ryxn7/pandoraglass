import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { sendQuoteConfirmation, sendQuoteNotification } from "@/lib/email.functions";

export const Route = createFileRoute("/quote")({
  head: () => ({
    meta: [
      { title: "Request a Quote — Pandora Glass Inc." },
      { name: "description", content: "Tell us about your custom glass, mirror or shower project. We respond within one business day." },
    ],
  }),
  component: QuotePage,
});

function QuotePage() {
  const sendConfirm = useServerFn(sendQuoteConfirmation);
  const sendNotify = useServerFn(sendQuoteNotification);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", project_type: "", dimensions: "", details: "",
  });
  const update = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.from("quote_requests").insert(form);
    if (error) { setSubmitting(false); toast.error("Could not submit. Try again."); return; }
    // Fire-and-log: never block UX on email delivery
    Promise.allSettled([
      sendConfirm({ data: form }),
      sendNotify({ data: form }),
    ]).then((results) => results.forEach((r) => r.status === "rejected" && console.error("email failed", r.reason)));
    setSubmitting(false);
    toast.success("Quote request sent. Check your email for confirmation.");
    setForm({ name: "", email: "", phone: "", project_type: "", dimensions: "", details: "" });
  }

  return (
    <div className="container-page py-16 md:py-24 max-w-3xl">
      <div className="eyebrow mb-4">Quote</div>
      <h1 className="display text-4xl md:text-6xl leading-[1.05]">Request a custom quote.</h1>
      <p className="mt-6 text-muted-foreground">
        Custom glass and mirror jobs are quoted individually. Share your dimensions and details below.
      </p>

      <form onSubmit={submit} className="mt-12 space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          <F label="Full name" value={form.name} onChange={(v) => update("name", v)} required />
          <F label="Email" type="email" value={form.email} onChange={(v) => update("email", v)} required />
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          <F label="Phone" value={form.phone} onChange={(v) => update("phone", v)} />
          <Sel label="Project type" value={form.project_type} onChange={(v) => update("project_type", v)}
            options={["Shower enclosure", "Mirror", "Glass railing", "Custom glass", "Repair / replacement", "Other"]} />
        </div>
        <F label="Approximate dimensions" value={form.dimensions} onChange={(v) => update("dimensions", v)} placeholder="e.g. 60'' wide × 76'' tall" />
        <F label="Project details" value={form.details} onChange={(v) => update("details", v)} textarea />
        <button disabled={submitting} className="bg-foreground text-background px-8 py-3 text-sm tracking-wide hover:opacity-90 disabled:opacity-50">
          {submitting ? "Sending…" : "Send request"}
        </button>
      </form>
    </div>
  );
}

function F({ label, value, onChange, type = "text", required, textarea, placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; textarea?: boolean; placeholder?: string }) {
  return (
    <label className="block">
      <span className="eyebrow block mb-2">{label}{required && " *"}</span>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} required={required} rows={5} placeholder={placeholder}
          className="w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm" />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder}
          className="w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm" />
      )}
    </label>
  );
}

function Sel({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block">
      <span className="eyebrow block mb-2">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm">
        <option value="">Select…</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
