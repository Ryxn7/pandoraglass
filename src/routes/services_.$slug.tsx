import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { serviceBySlug, services } from "@/content/services";

export const Route = createFileRoute("/services_/$slug")({
  loader: ({ params }) => {
    const service = serviceBySlug(params.slug);
    if (!service) throw notFound();
    return { service };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Service not found — Pandora Glass Inc." }, { name: "robots", content: "noindex" }] };
    }
    const { service } = loaderData;
    const title = `${service.name} — Pandora Glass Inc.`;
    return {
      meta: [
        { title },
        { name: "description", content: service.tagline },
        { property: "og:title", content: title },
        { property: "og:description", content: service.tagline },
      ],
    };
  },
  component: ServicePage,
  notFoundComponent: () => (
    <div className="container-page py-32 text-center">
      <div className="eyebrow mb-3">404</div>
      <h1 className="display text-4xl">Service not found</h1>
      <Link to="/services" className="inline-block mt-6 text-sm border-b border-foreground pb-0.5">
        Back to services
      </Link>
    </div>
  ),
  errorComponent: () => (
    <div className="container-page py-32 text-center">
      <h1 className="display text-3xl">Something went wrong</h1>
      <Link to="/services" className="inline-block mt-6 text-sm border-b border-foreground pb-0.5">
        Back to services
      </Link>
    </div>
  ),
});

function ServicePage() {
  const { service } = Route.useLoaderData();
  const idx = services.findIndex((s) => s.slug === service.slug);
  const next = services[(idx + 1) % services.length];

  return (
    <div className="container-page py-16 md:py-24 max-w-5xl">
      <Link to="/services" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="h-4 w-4" /> All services
      </Link>

      <div className="mt-8 max-w-3xl">
        <div className="eyebrow mb-4">Service</div>
        <h1 className="display text-4xl md:text-6xl leading-[1.05]">{service.name}</h1>
        <p className="mt-6 text-lg text-muted-foreground">{service.tagline}</p>
        <p className="mt-6 leading-relaxed text-foreground/85">{service.description}</p>
      </div>

      <div className="hairline my-16" />

      <div className="grid md:grid-cols-12 gap-12">
        <div className="md:col-span-7">
          <div className="eyebrow mb-6">How it works</div>
          <ol className="space-y-8">
            {service.process.map((p: { step: string; body: string }, i: number) => (
              <li key={p.step} className="grid grid-cols-12 gap-4">
                <div className="col-span-2 text-xs text-muted-foreground font-mono">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="col-span-10">
                  <div className="text-base font-medium">{p.step}</div>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="md:col-span-5">
          <div className="eyebrow mb-6">Capabilities</div>
          <ul className="space-y-3">
            {service.capabilities.map((c: string) => (
              <li key={c} className="text-sm text-foreground/85 leading-relaxed pl-4 relative">
                <span className="absolute left-0 top-2 w-1.5 h-px bg-foreground/60" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-20 border-t border-hairline pt-12 flex flex-wrap gap-6 items-center justify-between">
        <div>
          <div className="eyebrow mb-2">Next service</div>
          <Link to="/services/$slug" params={{ slug: next.slug }} className="display text-2xl hover:underline">
            {next.name} →
          </Link>
        </div>
        <Link to="/quote" className="bg-foreground text-background px-6 py-3 text-sm tracking-wide hover:opacity-90 transition">
          Request a quote
        </Link>
      </div>
    </div>
  );
}
