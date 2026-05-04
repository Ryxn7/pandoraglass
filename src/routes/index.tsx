import { createFileRoute, Link } from "@tanstack/react-router";
import heroImg from "@/assets/hero-shower.jpg";
import railingImg from "@/assets/gallery-railing.jpg";
import mirrorImg from "@/assets/gallery-mirror.jpg";
import storefrontImg from "@/assets/gallery-storefront.jpg";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pandora Glass Inc. — Custom Glass, Mirrors & Hardware" },
      { name: "description", content: "Custom glass, mirrors, shower enclosures, railings and architectural hardware. Built sharp. Built to last." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      {/* HERO */}
      <section className="relative">
        <div className="container-page pt-20 md:pt-28 pb-16 md:pb-24 grid md:grid-cols-12 gap-10 items-end">
          <div className="md:col-span-6">
            <div className="eyebrow mb-6">Est. — Custom Glass &amp; Hardware</div>
            <h1 className="display text-5xl md:text-7xl leading-[0.95]">
              Glass, refined to the millimeter.
            </h1>
            <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-lg">
              Custom shower enclosures, mirrors, railings and architectural glass — paired with
              a curated catalog of premium hardware you can order online.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                to="/quote"
                className="inline-flex items-center gap-2 bg-foreground text-background px-6 py-3 text-sm tracking-wide hover:opacity-90 transition"
              >
                Request a quote <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/shop" className="text-sm border-b border-foreground pb-0.5 hover:opacity-70">
                Shop hardware
              </Link>
            </div>
          </div>
          <div className="md:col-span-6">
            <img
              src={heroImg}
              alt="Frameless glass shower enclosure with chrome hardware"
              width={1920}
              height={1080}
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
        </div>
        <div className="hairline" />
      </section>

      {/* CAPABILITIES */}
      <section className="container-page py-20 md:py-28">
        <div className="grid md:grid-cols-12 gap-10">
          <div className="md:col-span-4">
            <div className="eyebrow mb-4">What we do</div>
            <h2 className="display text-3xl md:text-4xl leading-tight">
              From a single mirror to a full architectural glass package.
            </h2>
          </div>
          <div className="md:col-span-8 grid sm:grid-cols-2 gap-x-10 gap-y-8">
            {[
              ["Custom Glass", "Tempered, laminated, low-iron and patterned glass cut to specification."],
              ["Mirrors", "Wall mirrors, vanity mirrors, gym mirrors and custom shapes with polished edges."],
              ["Shower Enclosures", "Frameless and semi-frameless enclosures with hinges, U-channels and support bars."],
              ["Glass Railings", "Spigots, standoffs, posts and clamps for interior and exterior railings."],
              ["Hardware", "Premium handles, hinges, sliding hardware and accessories — in stock."],
              ["Repairs &amp; Replacements", "Same-week service for broken panels and worn-out hardware."],
            ].map(([title, body]) => (
              <div key={title}>
                <h3 className="text-base font-medium">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="hairline" />

      {/* GALLERY STRIP */}
      <section className="container-page py-20 md:py-28">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="eyebrow mb-3">Selected work</div>
            <h2 className="display text-3xl md:text-4xl">Recent projects</h2>
          </div>
          <Link to="/gallery" className="text-sm border-b border-foreground pb-0.5 hover:opacity-70">
            View all
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { src: railingImg, label: "Rooftop Glass Railing" },
            { src: mirrorImg, label: "Vanity Mirror" },
            { src: storefrontImg, label: "Glass Storefront" },
          ].map((g) => (
            <figure key={g.label} className="group">
              <div className="overflow-hidden bg-muted">
                <img
                  src={g.src}
                  alt={g.label}
                  width={1280}
                  height={1280}
                  loading="lazy"
                  className="w-full aspect-square object-cover group-hover:scale-[1.02] transition-transform duration-700"
                />
              </div>
              <figcaption className="mt-3 text-sm text-muted-foreground">{g.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-hairline">
        <div className="container-page py-20 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <h2 className="display text-3xl md:text-5xl leading-[1.05] max-w-xl">
            Tell us about your project.
          </h2>
          <div>
            <p className="text-muted-foreground max-w-md">
              Custom glass and mirror jobs are quoted individually. Send your dimensions and a
              short description — we'll respond within one business day.
            </p>
            <Link
              to="/quote"
              className="inline-flex items-center gap-2 mt-6 bg-foreground text-background px-6 py-3 text-sm tracking-wide hover:opacity-90 transition"
            >
              Start a quote <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
