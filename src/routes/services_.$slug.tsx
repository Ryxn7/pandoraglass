import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { NotFoundPage } from "@/components/NotFoundPage";
import { ServiceGroupDrawing } from "@/components/ServiceGroupDrawing";
import { pageTitle } from "@/content/site";
import { groupOf, serviceBySlug } from "@/content/services";

export const Route = createFileRoute("/services_/$slug")({
  loader: ({ params }) => {
    const service = serviceBySlug(params.slug);
    if (!service) throw notFound();
    return { service };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: pageTitle("Service not found") }, { name: "robots", content: "noindex" }],
      };
    }
    const { service } = loaderData;
    const title = pageTitle(service.name);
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
    <NotFoundPage title="Service not found" backTo="/services" backLabel="See all services" />
  ),
});

/** "CNC Drilling" -> "CNC drilling": lower-case for mid-sentence use, keeping acronyms. */
const inSentence = (name: string) =>
  name
    .split(" ")
    .map((w) => (/^[A-Z]{2,}\b/.test(w) ? w : w.toLowerCase()))
    .join(" ");

function ServicePage() {
  const { service } = Route.useLoaderData();
  const group = groupOf(service.slug);
  const related = (group?.slugs ?? [])
    .filter((s) => s !== service.slug)
    .map((s) => serviceBySlug(s)!);

  return (
    <div className="container-page pt-10 md:pt-14">
      <Link
        to="/services"
        className="inline-flex items-center gap-2 text-steel transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" /> All services
      </Link>

      <header className="mt-6 grid gap-8 md:grid-cols-12 md:gap-14">
        <div className="md:col-span-7">
          <h1 className="display display-lg">{service.name}</h1>
          <p className="lede mt-4">{service.tagline}</p>
          <p className="mt-6 max-w-2xl leading-relaxed">{service.description}</p>
        </div>
        {group && (
          <div className="md:col-span-5">
            <div className="pane p-6">
              <ServiceGroupDrawing id={group.id} className="h-24 w-32" />
              <p className="mt-4 text-sm text-steel">Part of</p>
              <p className="display text-2xl">{group.title}</p>
            </div>
          </div>
        )}
      </header>

      <section aria-labelledby="how-title" className="mt-16 md:mt-24">
        <h2 id="how-title" className="display display-md">
          How it works
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
          {service.process.map((p, i) => (
            <li key={p.step} className="pane relative p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-edge text-sm font-semibold text-white tabular-nums">
                {i + 1}
              </span>
              <h3 className="display mt-5 text-2xl">{p.step}</h3>
              <p className="mt-2 text-steel">{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="can-title"
        className="mt-16 grid gap-8 md:mt-24 md:grid-cols-12 md:gap-14"
      >
        <div className="md:col-span-5">
          <h2 id="can-title" className="display display-md">
            What we can do
          </h2>
        </div>
        <ul className="space-y-3 md:col-span-7">
          {service.capabilities.map((c) => (
            <li key={c} className="flex gap-3 leading-relaxed">
              <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-edge" />
              {c}
            </li>
          ))}
        </ul>
      </section>

      <div className="pane mt-16 flex flex-col items-start gap-6 px-6 py-10 md:mt-24 md:flex-row md:items-center md:justify-between md:px-12">
        <div>
          <p className="display text-[1.75rem] md:text-3xl">Need {inSentence(service.name)}?</p>
          <p className="mt-2 text-steel">
            Send the size, thickness and quantity, or attach your drawings in a follow-up email.
          </p>
        </div>
        <Link to="/quote" search={{ type: "Custom glass" }} className="btn btn-primary">
          Get a quote
        </Link>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-16 md:mt-24">
          <h2 id="related-title" className="display display-md">
            Also in {group?.title.toLowerCase()}
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s) => (
              <li key={s.slug}>
                <Link
                  to="/services/$slug"
                  params={{ slug: s.slug }}
                  className="group block h-full rounded-2xl border border-line bg-white p-5 transition-colors hover:border-edge"
                >
                  <span className="display block text-xl group-hover:text-edge">{s.name}</span>
                  <span className="mt-1 block text-steel">{s.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
