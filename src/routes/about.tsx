import { createFileRoute, Link } from "@tanstack/react-router";
import { GALLERY_STALE_TIME, getCollections } from "@/lib/gallery";
import { pageTitle, site } from "@/content/site";

const description =
  "Custom glass fabricators in North York serving homeowners, designers and contractors: frameless showers, railings, mirrors and storefront glass, built to measure.";

export const Route = createFileRoute("/about")({
  loader: () => getCollections(),
  staleTime: GALLERY_STALE_TIME,
  head: () => ({
    meta: [
      { title: pageTitle("About") },
      { name: "description", content: description },
      { property: "og:title", content: pageTitle("About") },
      { property: "og:description", content: description },
    ],
  }),
  component: AboutPage,
});

const PRINCIPLES = [
  ["Straight talk", "We tell you plainly what will work for your space and what won't."],
  [
    "Accurate quotes",
    "Prices are based on your measurements, and we confirm them on site before anything is cut.",
  ],
  [
    "Timelines we keep",
    "Cutting, tempering and finishing happen in our own shop, so we set the schedule, not a supplier.",
  ],
] as const;

function AboutPage() {
  const collections = Route.useLoaderData();
  // one photo from each collection that has some, for a strip of recent jobs
  const photos = collections
    .filter((c) => c.photoCount > 0 && c.cover)
    .map((c) => ({ src: c.cover!, title: c.title }))
    .slice(0, 3);

  return (
    <div className="container-page pt-14 md:pt-20">
      <header className="grid gap-6 md:grid-cols-12">
        <h1 className="display display-xl md:col-span-8">Every piece made for one place</h1>
        <p className="lede md:col-span-4 md:self-end">
          We don't sell off-the-shelf panels. Each piece we cut, temper and install is measured and
          made for one project: yours.
        </p>
      </header>

      {photos.length > 0 && (
        <div className="mt-14 grid grid-cols-3 items-end gap-3 md:mt-20 md:gap-6">
          {photos.map((p, i) => (
            <figure
              key={p.src}
              className={`overflow-hidden rounded-2xl bg-mist md:rounded-[1.75rem] ${
                ["aspect-[3/4]", "aspect-[3/5]", "aspect-[3/4] md:aspect-[4/5]"][i]
              }`}
            >
              <img
                src={p.src}
                alt={p.title}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover"
              />
            </figure>
          ))}
        </div>
      )}

      <section className="mt-20 grid gap-8 md:mt-28 md:grid-cols-12 md:gap-14">
        <h2 className="display display-md md:col-span-5">A glass shop, not a catalogue</h2>
        <div className="space-y-5 text-lg leading-relaxed md:col-span-7">
          <p>
            Frameless showers shaped to a tiled niche. Railing panels notched around posts. Mirrors
            cut to a tricky alcove. Storefronts built to a designer's drawings. If it's made of
            glass and it has to fit something, we build it from scratch.
          </p>
          <p>
            We work with homeowners, designers and contractors, from a single bevelled mirror to
            railings across several floors. Every job is templated on site, made in our shop and
            installed by our own crew.
          </p>
          <p className="text-steel">
            Our shop runs tempering, laminating, CNC cutting, edging and bending in-house, so we
            control the schedule from start to finish and stand behind every panel.
          </p>
        </div>
      </section>

      <p className="display display-md mt-20 max-w-5xl md:mt-28">
        In glass for over 20 years, with more than 1,000 projects delivered and a typical lead time
        of about a week.
      </p>

      <section aria-labelledby="how-title" className="mt-20 md:mt-28">
        <h2 id="how-title" className="display display-md">
          How we work
        </h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
          {PRINCIPLES.map(([title, body]) => (
            <li key={title} className="pane p-6 md:p-8">
              <h3 className="display text-2xl">{title}</h3>
              <p className="mt-2 text-steel">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="pane mt-20 grid gap-8 px-6 py-10 md:mt-28 md:grid-cols-12 md:px-12 md:py-12">
        <div className="md:col-span-7">
          <h2 className="display display-md">Come see the shop</h2>
          <p className="mt-3 text-steel">
            Bring your measurements or photos of the space and we'll go through the options with
            you.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/quote" className="btn btn-primary">
              Get a quote
            </Link>
            <a href={site.mapUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
              Open in Maps
            </a>
          </div>
        </div>
        <div className="md:col-span-5 md:self-center">
          <address className="text-lg not-italic">
            {site.address.street}
            <br />
            {site.address.city}
          </address>
          <p className="mt-2 text-steel">{site.hours}</p>
          <a href={site.phoneHref} className="link mt-2 inline-block">
            {site.phone}
          </a>
        </div>
      </section>
    </div>
  );
}
