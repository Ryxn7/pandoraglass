import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Turnstile, type TurnstileHandle } from "@/components/Turnstile";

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
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", project_type: "", dimensions: "", details: "",
  });
  const update = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const [token, setToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) { toast.error("Please complete the verification first."); return; }
    setSubmitting(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("submit-quote", {
        body: { ...form, turnstile_token: token },
      });
      if (error || !res?.ok) {
        toast.error("Could not submit. Try again.");
        return;
      }
      toast.success("Quote request sent. Check your email for confirmation.");
      setForm({ name: "", email: "", phone: "", project_type: "", dimensions: "", details: "" });
    } catch (err) {
      console.error(err);
      toast.error("Could not submit. Try again.");
    } finally {
      setSubmitting(false);
      turnstile.current?.reset(); // tokens are single-use
    }
  }

  return (
    <div className="container-page py-16 md:py-24 max-w-3xl">
      <div className="eyebrow mb-4">Quote</div>
      <h1 className="display text-4xl md:text-6xl leading-[1.05]">Request a quote.</h1>
      <p className="mt-6 text-muted-foreground">
        Custom glass and mirrors are quoted individually. Share your dimensions and details below.
      </p>

      <form onSubmit={onSubmit} className="mt-12 space-y-6">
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
        <Turnstile ref={turnstile} action="quote" onToken={setToken} />
        <button disabled={submitting || !token} className="bg-foreground text-background px-8 py-3 text-sm tracking-wide hover:opacity-90 disabled:opacity-50">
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
