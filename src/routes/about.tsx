import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Pandora Glass Inc." },
      { name: "description", content: "A glass shop built around precision, durability and clean architectural detail." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="container-page py-20 md:py-28 max-w-4xl">
      <div className="eyebrow mb-4">About</div>
      <h1 className="display text-4xl md:text-6xl leading-[1.05]">
        Glass is precise. Our work should be too.
      </h1>
      <div className="hairline mt-14" />
      <div className="grid md:grid-cols-12 gap-10 mt-14 text-base leading-relaxed">
        <div className="md:col-span-4 eyebrow">Our story</div>
        <div className="md:col-span-8 space-y-5 text-foreground/90">
          <p>
            We're a glass manufacturer and hardware supplier serving homeowners, designers and
            contractors. From a single replacement mirror to multi-floor railing systems, every
            job is fabricated to spec and installed with care.
          </p>
          <p>
            Our shop combines tempered and laminated glass production with a curated catalog of
            architectural hardware — hinges, handles, clamps, posts, standoffs and the small
            parts that make a project feel finished.
          </p>
          <p>
            We believe in straight talk, accurate quotes and timelines we can keep.
          </p>
        </div>
      </div>

      <div className="hairline mt-16" />
      <div className="grid sm:grid-cols-3 gap-10 mt-12">
        {[
          ["20+", "years in glass"],
          ["1000+", "projects delivered"],
          ["1 wk", "typical lead time"],
        ].map(([n, l]) => (
          <div key={l}>
            <div className="display text-5xl">{n}</div>
            <div className="eyebrow mt-2">{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
