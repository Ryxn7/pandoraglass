import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Turnstile } from "@/components/Turnstile";
import { SelectField, TextAreaField, TextField } from "@/components/FormField";
import { useProtectedSubmit } from "@/hooks/useProtectedSubmit";
import { pageTitle } from "@/content/site";

const PROJECT_TYPES = [
  "Shower enclosure",
  "Mirror",
  "Glass railing",
  "Custom glass",
  "Repair / replacement",
  "Other",
] as const;

const EMPTY = { name: "", email: "", phone: "", project_type: "", dimensions: "", details: "" };

export const Route = createFileRoute("/quote")({
  head: () => ({
    meta: [
      { title: pageTitle("Request a Quote") },
      {
        name: "description",
        content:
          "Tell us about your custom glass, mirror or shower project. We respond within one business day.",
      },
    ],
  }),
  component: QuotePage,
});

function QuotePage() {
  const [form, setForm] = useState(EMPTY);
  const set = (k: keyof typeof EMPTY) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const { submit, submitting, canSubmit, turnstile } = useProtectedSubmit("submit-quote", {
    success: "Quote request sent. Check your email for confirmation.",
    failure: "Could not submit. Try again.",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (await submit(form)) setForm(EMPTY);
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
          <TextField
            label="Full name"
            autoComplete="name"
            value={form.name}
            onChange={set("name")}
            required
          />
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={set("email")}
            required
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          <TextField
            label="Phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={set("phone")}
          />
          <SelectField
            label="Project type"
            value={form.project_type}
            onChange={set("project_type")}
            options={PROJECT_TYPES}
          />
        </div>
        <TextField
          label="Approximate dimensions"
          value={form.dimensions}
          onChange={set("dimensions")}
          placeholder="e.g. 60'' wide × 76'' tall"
        />
        <TextAreaField label="Project details" value={form.details} onChange={set("details")} />
        <Turnstile action="quote" {...turnstile} />
        <button
          disabled={!canSubmit}
          className="bg-foreground text-background px-8 py-3 text-sm tracking-wide hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Sending…" : "Send request"}
        </button>
      </form>
    </div>
  );
}
