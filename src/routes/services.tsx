import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ServiceGroupDrawing } from "@/components/ServiceGroupDrawing";
import { pageTitle } from "@/content/site";
import { SERVICE_GROUPS, serviceBySlug } from "@/content/services";

const description =
  "Glass fabrication in our North York shop: cutting, CNC and water-jet work, drilling, edging, mitering, sandblasting, tempering, laminating, UV bonding and bending.";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: pageTitle("Services") },
      { name: "description", content: description },
      { property: "og:title", content: pageTitle("Services") },
      { property: "og:description", content: description },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <div className="container-page pt-14 md:pt-20">
      <header className="grid gap-6 md:grid-cols-12">
        <h1 className="display display-xl md:col-span-7">Made in our shop</h1>
        <p className="lede md:col-span-5 md:self-end">
          Every step from raw sheet to finished panel happens under one roof. Contractors and
          designers can also send us drawings for fabrication only.
        </p>
      </header>

      <nav aria-label="Service groups" className="mt-10 flex flex-wrap gap-2">
        {SERVICE_GROUPS.map((g) => (
          <a
            key={g.id}
            href={`#${g.id}`}
            className="rounded-full border border-line bg-white px-4 py-2 font-medium transition-colors hover:border-edge"
          >
            {g.title}
          </a>
        ))}
      </nav>

      <div className="mt-12 space-y-6 md:mt-16">
        {SERVICE_GROUPS.map((g) => (
          <section
            key={g.id}
            id={g.id}
            aria-labelledby={`${g.id}-title`}
            className="pane grid scroll-mt-28 gap-8 p-6 md:grid-cols-12 md:gap-10 md:p-10"
          >
            <div className="md:col-span-4">
              <ServiceGroupDrawing id={g.id} className="h-24 w-32 md:h-28 md:w-36" />
              <h2 id={`${g.id}-title`} className="display display-md mt-5">
                {g.title}
              </h2>
              <p className="mt-3 text-steel">{g.body}</p>
            </div>
            <ul className="divide-y divide-line border-y border-line md:col-span-8 md:self-start">
              {g.slugs.map((slug) => {
                const s = serviceBySlug(slug)!;
                return (
                  <li key={slug}>
                    <Link
                      to="/services/$slug"
                      params={{ slug }}
                      className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-5 md:grid-cols-[minmax(0,15rem)_1fr_auto]"
                    >
                      <span className="display text-2xl transition-colors group-hover:text-edge">
                        {s.name}
                      </span>
                      <span className="col-start-1 text-steel md:col-start-2">{s.tagline}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="col-start-2 row-span-2 row-start-1 h-5 w-5 text-steel transition-[color,translate] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-edge md:col-start-3 md:row-span-1"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-20 flex flex-col items-start gap-6 md:mt-28 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="display display-md">Have drawings?</p>
          <p className="mt-2 max-w-xl text-steel">
            Send them with the quantities and we'll price the fabrication, with or without
            installation.
          </p>
        </div>
        <Link to="/quote" search={{ type: "Custom glass" }} className="btn btn-primary">
          Send your drawings
        </Link>
      </div>
    </div>
  );
}
