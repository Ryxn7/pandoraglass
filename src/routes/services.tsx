import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/content/site";
import { services } from "@/content/services";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: pageTitle("Glass Services") },
      {
        name: "description",
        content:
          "The glass fabrication services we provide — cutting, polishing, tempering, laminating, bending, UV bonding and more.",
      },
      { property: "og:title", content: pageTitle("Glass Services") },
      {
        property: "og:description",
        content: "The full range of glass fabrication and finishing services we offer in-house.",
      },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <div className="container-page py-20 md:py-28">
      <div className="eyebrow mb-4">Services</div>
      <h1 className="display text-4xl md:text-6xl max-w-3xl leading-[1.05]">
        In-house fabrication, from raw sheet to finished panel.
      </h1>
      <p className="mt-6 text-muted-foreground max-w-2xl">
        We handle cutting, edging, tempering, laminating and specialty processes under one roof.
        Select a service to see how the process works and what we can produce.
      </p>

      <div className="hairline mt-14" />

      <div className="divide-y divide-hairline">
        {services.map((s, i) => (
          <Link
            key={s.slug}
            to="/services/$slug"
            params={{ slug: s.slug }}
            className="group py-10 grid md:grid-cols-12 gap-6 items-start hover:bg-muted/30 transition-colors -mx-4 px-4"
          >
            <div className="md:col-span-2 text-xs text-muted-foreground font-mono">
              {String(i + 1).padStart(2, "0")}
            </div>
            <h2 className="md:col-span-4 display text-2xl group-hover:underline">{s.name}</h2>
            <p className="md:col-span-5 text-muted-foreground leading-relaxed">{s.tagline}</p>
            <span className="md:col-span-1 text-xs text-muted-foreground group-hover:text-foreground transition-colors md:text-right">
              →
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-16 flex flex-wrap gap-6">
        <Link to="/quote" className="bg-foreground text-background px-6 py-3 text-sm">
          Request a quote
        </Link>
        <Link to="/products" className="text-sm border-b border-foreground pb-0.5 hover:opacity-70">
          Browse products
        </Link>
      </div>
    </div>
  );
}
