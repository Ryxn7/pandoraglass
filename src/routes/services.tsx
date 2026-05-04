import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — Pandora Glass Inc." },
      { name: "description", content: "Custom glass fabrication, mirrors, shower enclosures, glass railings and architectural hardware installation." },
    ],
  }),
  component: ServicesPage,
});

const services = [
  { title: "Custom Glass", body: "Tempered, laminated, low-iron, frosted and patterned glass cut to spec. Polished edges, custom holes and notches." },
  { title: "Mirrors", body: "Wall, vanity, gym and custom-shaped mirrors. Beveled and polished edges. Safety-backed options." },
  { title: "Shower Enclosures", body: "Frameless and semi-frameless enclosures including hinges, handles, clamps, U-channels, support bars and sliding door hardware." },
  { title: "Glass Railings", body: "Interior and exterior glass railings with spigots, standoffs, posts, clamps and continuous handrails." },
  { title: "Hardware Supply", body: "Curated catalog of architectural hardware available to purchase online, ready to ship or pick up." },
  { title: "Repairs & Service", body: "Replacement glass, hardware tightening and re-sealing. Most repairs scheduled within the week." },
];

function ServicesPage() {
  return (
    <div className="container-page py-20 md:py-28">
      <div className="eyebrow mb-4">Services</div>
      <h1 className="display text-4xl md:text-6xl max-w-3xl leading-[1.05]">
        Considered craftsmanship, from measurement to install.
      </h1>
      <p className="mt-6 text-muted-foreground max-w-2xl">
        We fabricate, supply and install glass for residential and commercial projects.
        Browse our service categories below — or skip ahead to request a quote.
      </p>

      <div className="hairline mt-14" />

      <div className="divide-y divide-hairline">
        {services.map((s, i) => (
          <article key={s.title} className="py-10 grid md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-2 text-xs text-muted-foreground font-mono">
              {String(i + 1).padStart(2, "0")}
            </div>
            <h2 className="md:col-span-4 display text-2xl">{s.title}</h2>
            <p className="md:col-span-6 text-muted-foreground leading-relaxed">{s.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-16 flex flex-wrap gap-6">
        <Link to="/quote" className="bg-foreground text-background px-6 py-3 text-sm">Request a quote</Link>
        <Link to="/shop" className="text-sm border-b border-foreground pb-0.5 hover:opacity-70">Browse hardware</Link>
      </div>
    </div>
  );
}
