import { createFileRoute, Link } from "@tanstack/react-router";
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
    success: "Message sent. Check your email for a copy.",
    failure: "Your message didn't go through. Check the form and try again, or call us.",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (await submit(form)) setForm(EMPTY);
  }

  return (
    <div className="container-page pt-12 md:pt-20">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <h1 className="display display-lg">Talk to us</h1>
          <p className="lede mt-5">
            Questions about glass, hardware, timing or an existing job. We answer within one
            business day. For a price, the{" "}
            <Link to="/quote" className="link">
              quote form
            </Link>{" "}
            is quicker.
          </p>

          <form onSubmit={onSubmit} className="pane mt-10 space-y-7 p-6 md:p-10">
            <TextField
              label="Your name"
              autoComplete="name"
              value={form.name}
              onChange={set("name")}
              required
            />
            <div className="grid gap-6 sm:grid-cols-2">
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
            <TextAreaField
              label="Message"
              value={form.message}
              onChange={set("message")}
              required
            />
            <div className="flex flex-col gap-5 border-t border-line pt-7 sm:flex-row sm:items-center sm:justify-between">
              <Turnstile action="contact" {...turnstile} />
              <button disabled={!canSubmit} className="btn btn-primary">
                {submitting ? "Sending…" : "Send message"}
              </button>
            </div>
          </form>
        </div>

        <aside className="space-y-8 lg:col-span-4 lg:col-start-9 lg:pt-28">
          <div>
            <h2 className="text-steel">Call</h2>
            <a href={site.phoneHref} className="display mt-1 block text-[1.75rem] hover:text-edge">
              {site.phone}
            </a>
          </div>
          <div>
            <h2 className="text-steel">Email</h2>
            <a
              href={`mailto:${site.email}`}
              className="mt-1 block text-lg font-medium break-words hover:text-edge"
            >
              {site.email}
            </a>
          </div>
          <div>
            <h2 className="text-steel">Visit the shop</h2>
            <address className="mt-1 text-lg not-italic">
              {site.address.street}
              <br />
              {site.address.city}
            </address>
            <p className="mt-1 text-steel">{site.hours}</p>
            <a
              href={site.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="link mt-3 inline-block"
            >
              Open in Maps
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
