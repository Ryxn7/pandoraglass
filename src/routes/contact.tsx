import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Turnstile } from "@/components/Turnstile";
import { TextAreaField, TextField } from "@/components/FormField";
import { useProtectedSubmit } from "@/hooks/useProtectedSubmit";
import { pageTitle, site } from "@/content/site";

const EMPTY = { name: "", email: "", phone: "", message: "" };

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: pageTitle("Contact") },
      {
        name: "description",
        content: `Get in touch with ${site.name} for custom glass, mirrors, hardware and installation.`,
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const set = (k: keyof typeof EMPTY) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const { submit, submitting, canSubmit, turnstile } = useProtectedSubmit("submit-contact", {
    success: "Message sent. Check your email for confirmation.",
    failure: "Could not send. Check your inputs and try again.",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (await submit(form)) setForm(EMPTY);
  }

  return (
    <div className="container-page py-16 md:py-24 max-w-5xl grid md:grid-cols-12 gap-12">
      <div className="md:col-span-5">
        <div className="eyebrow mb-4">Contact</div>
        <h1 className="display text-4xl md:text-5xl leading-[1.05]">Let's talk.</h1>
        <div className="hairline my-8" />
        <dl className="space-y-5 text-sm">
          <div>
            <dt className="eyebrow mb-1">Email</dt>
            <dd>
              <a href={`mailto:${site.email}`} className="hover:underline">
                {site.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="eyebrow mb-1">Phone</dt>
            <dd>
              <a href={site.phoneHref} className="hover:underline">
                {site.phone}
              </a>
            </dd>
          </div>
          <div>
            <dt className="eyebrow mb-1">Showroom</dt>
            <dd>
              {site.address.street}
              <br />
              {site.address.city}
            </dd>
          </div>
          <div>
            <dt className="eyebrow mb-1">Hours</dt>
            <dd>{site.hours}</dd>
          </div>
        </dl>
      </div>

      <form onSubmit={onSubmit} className="md:col-span-7 space-y-6">
        <TextField
          label="Full name"
          autoComplete="name"
          value={form.name}
          onChange={set("name")}
          required
        />
        <div className="grid sm:grid-cols-2 gap-6">
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={set("email")}
            required
          />
          <TextField
            label="Phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={set("phone")}
          />
        </div>
        <TextAreaField label="Message" value={form.message} onChange={set("message")} required />
        <Turnstile action="contact" {...turnstile} />
        <button
          disabled={!canSubmit}
          className="bg-foreground text-background px-8 py-3 text-sm tracking-wide hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Sending…" : "Send message"}
        </button>
      </form>
    </div>
  );
}
