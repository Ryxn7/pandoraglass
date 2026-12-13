import { createFileRoute } from "@tanstack/react-router";
import { pageTitle } from "@/content/site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: pageTitle("About") },
      {
        name: "description",
        content:
          "Custom glass fabricators serving homeowners, designers and contractors. Frameless showers, railings, mirrors and architectural glass — built to spec.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="container-page py-20 md:py-28 max-w-4xl">
      <div className="eyebrow mb-4">About</div>
      <h1 className="display text-4xl md:text-6xl leading-[1.05]">
        Custom glass, made to your exact specs.
      </h1>
      <p className="mt-6 text-lg md:text-xl text-foreground/80 max-w-2xl leading-relaxed">
        We don't sell off-the-shelf panels. Every piece we cut, temper and install is measured,
        fabricated and finished for one specific project — yours.
      </p>

      <div className="hairline mt-14" />
      <div className="grid md:grid-cols-12 gap-10 mt-14 text-base leading-relaxed">
        <div className="md:col-span-4 eyebrow">Custom-first</div>
        <div className="md:col-span-8 space-y-5 text-foreground/90">
          <p>
            <span className="font-medium text-foreground">Custom glass is what we do.</span>{" "}
            Frameless showers shaped to a tiled niche. Railing panels notched around posts. Mirrors
            cut to a tricky alcove. Storefronts engineered to a designer's drawings. If it's made of
            glass and it has to fit something, we build it from scratch.
          </p>
          <p>
            We're a glass and mirror fabricator serving homeowners, designers and contractors. From
            a single bevelled mirror to multi-floor railing systems, every job is templated on site,
            fabricated in our shop and installed with care.
          </p>
          <p>
            Our shop runs tempering, laminating, CNC cutting, edging and bending in-house — so we
            control the schedule end-to-end and stand behind every panel we produce.
          </p>
          <p>Straight talk, accurate quotes, timelines we can keep.</p>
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
