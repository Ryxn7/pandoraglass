import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Turnstile } from "@/components/Turnstile";
import { ChoiceField, TextAreaField, TextField } from "@/components/FormField";
import { useProtectedSubmit } from "@/hooks/useProtectedSubmit";
import { PROJECT_TYPES, pageTitle, site, type ProjectType } from "@/content/site";

type Search = { type?: ProjectType };

export const Route = createFileRoute("/quote")({
  validateSearch: (search: Record<string, unknown>): Search =>
    PROJECT_TYPES.includes(search.type as ProjectType) ? { type: search.type as ProjectType } : {},
  head: () => ({
    meta: [
      { title: pageTitle("Get a quote") },
      {
        name: "description",
        content:
          "Tell us about your custom glass, mirror, railing or shower project. We reply within one business day.",
      },
    ],
  }),
  component: QuotePage,
});

const NEXT = [
  ["We reply", "Within one business day, with questions or a price range."],
  ["We measure", "If it's a go, we come and template the space properly."],
  ["We make and install", "Most jobs are ready in about a week from measuring."],
] as const;

function QuotePage() {
  const { type } = Route.useSearch();
  const empty = {
    name: "",
    email: "",
    phone: "",
    project_type: type ?? "",
    dimensions: "",
    details: "",
  };
  const [form, setForm] = useState(empty);
  const set = (k: keyof typeof empty) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const { submit, submitting, canSubmit, turnstile } = useProtectedSubmit("submit-quote", {
    success: "Quote request sent. Check your email for a copy.",
    failure: "Your request didn't go through. Check the form and try again, or call us.",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (await submit(form)) setForm({ ...empty, project_type: "" });
  }

  return (
    <div className="container-page pt-12 md:pt-20">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <h1 className="display display-lg">Get a quote</h1>
          <p className="lede mt-5">
            Every piece is made to measure, so tell us roughly what you have in mind. Rough sizes
            are fine; we'll confirm them on site.
          </p>

          <form onSubmit={onSubmit} className="pane mt-10 space-y-7 p-6 md:p-10">
            <ChoiceField
              name="project_type"
              label="What's the project?"
              value={form.project_type}
              onChange={set("project_type")}
              options={PROJECT_TYPES}
            />
            <div className="grid gap-6 sm:grid-cols-2">
              <TextField
                label="Your name"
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
            <div className="grid gap-6 sm:grid-cols-2">
              <TextField
                label="Phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={set("phone")}
              />
              <TextField
                label="Approximate size"
                value={form.dimensions}
                onChange={set("dimensions")}
                placeholder={'e.g. 60" wide by 76" tall'}
              />
            </div>
            <TextAreaField
              label="Details"
              value={form.details}
              onChange={set("details")}
              placeholder="Glass type, hardware finish, timing, anything we should know."
            />
            <div className="flex flex-col gap-5 border-t border-line pt-7 sm:flex-row sm:items-center sm:justify-between">
              <Turnstile action="quote" {...turnstile} />
              <button disabled={!canSubmit} className="btn btn-primary">
                {submitting ? "Sending…" : "Send request"}
              </button>
            </div>
          </form>
        </div>

        <aside className="lg:col-span-4 lg:col-start-9 lg:pt-28">
          <h2 className="display text-[1.75rem]">What happens next</h2>
          <ol className="mt-6 space-y-6">
            {NEXT.map(([title, body], i) => (
              <li key={title} className="grid grid-cols-[2.25rem_1fr] gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mist font-medium text-edge tabular-nums">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="text-steel">{body}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-10 border-t border-line pt-6 text-steel">
            Rather talk it through? Call{" "}
            <a href={site.phoneHref} className="link whitespace-nowrap">
              {site.phone}
            </a>
            , {site.hours}.
          </div>
        </aside>
      </div>
    </div>
  );
}
