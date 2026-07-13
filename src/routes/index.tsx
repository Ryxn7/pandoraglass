import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import heroImg from "@/assets/hero-shower.jpg";
import railingImg from "@/assets/gallery-railing.jpg";
import mirrorImg from "@/assets/gallery-mirror.jpg";
import storefrontImg from "@/assets/gallery-storefront.jpg";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Reveal } from "@/components/Reveal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pandora Glass Inc. — Custom Glass & Mirror Fabrication" },
      { name: "description", content: "Custom glass and mirror fabrication for shower enclosures, railings, storefronts and architectural projects. Built sharp. Built to last." },
    ],
  }),
  component: Index,
});

function Index() {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const [parallax, setParallax] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        // translate the hero image at ~30% scroll speed
        setParallax(Math.min(y * 0.3, 240));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* CINEMATIC HERO */}
      <section
        ref={heroRef}
        className="relative w-full overflow-hidden bg-black"
        style={{ height: "min(92vh, 980px)" }}
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{ transform: `translate3d(0, ${parallax}px, 0)` }}
        >
          <img
            src={heroImg}
            alt="Frameless glass shower enclosure with chrome hardware"
            className="w-full h-[115%] object-cover animate-ken-burns"
          />
          {/* gradient overlay for legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent" />
        </div>

        <div className="relative h-full container-page flex flex-col justify-end pb-16 md:pb-24">
          <Reveal className="max-w-3xl text-white">
            <div className="eyebrow mb-6 text-white/70">Est. — Custom Glass &amp; Hardware</div>
            <h1 className="display text-5xl md:text-7xl lg:text-8xl leading-[0.95] text-white">
              Where precision meets professional excellence.
            </h1>
            <p className="mt-6 text-base md:text-lg text-white/80 max-w-xl">
              Custom shower enclosures, mirrors, railings and architectural glass —
              cut, edged, tempered and installed by our in-house team.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                to="/quote"
                className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 text-sm tracking-wide hover:bg-white/90 transition"
              >
                Request a quote <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/products" className="text-sm text-white border-b border-white/80 pb-0.5 hover:opacity-80">
                Explore products
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 animate-bob hidden md:block">
          <ChevronDown className="h-6 w-6" />
        </div>
      </section>

      {/* CAPABILITIES */}
      <section className="container-page py-24 md:py-32">
        <div className="grid md:grid-cols-12 gap-10">
          <Reveal className="md:col-span-4">
            <div className="eyebrow mb-4">What we do</div>
            <h2 className="display text-3xl md:text-4xl leading-tight">
              From a single mirror to a full architectural glass package.
            </h2>
          </Reveal>
          <div className="md:col-span-8 grid sm:grid-cols-2 gap-x-10 gap-y-8">
            {[
              ["Custom Glass", "Tempered, laminated, low-iron and patterned glass cut to specification."],
              ["Mirrors", "Wall mirrors, vanity mirrors, gym mirrors and custom shapes with polished edges."],
              ["Shower Enclosures", "Frameless and semi-frameless enclosures fabricated and installed in-house."],
              ["Glass Railings", "Interior and exterior railings, from spigot-mount to standoff systems."],
              ["Storefronts", "Commercial storefronts and architectural glass packages."],
              ["Repairs & Replacements", "Same-week service for broken panels and worn-out hardware."],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={i * 70}>
                <h3 className="text-base font-medium">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="hairline" />

      {/* GALLERY STRIP — links into collections */}
      <section className="container-page py-24 md:py-32">
        <div className="flex items-end justify-between mb-12">
          <Reveal>
            <div className="eyebrow mb-3">Selected work</div>
            <h2 className="display text-3xl md:text-5xl">Recent projects</h2>
            <p className="mt-4 text-sm text-muted-foreground max-w-md">
              Click any collection to see the full set of project photos.
            </p>
          </Reveal>
          <Link to="/gallery" className="text-sm border-b border-foreground pb-0.5 hover:opacity-70">
            View all
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { src: heroImg, label: "Frameless Showers", slug: "frameless-showers" },
            { src: railingImg, label: "Glass Railings", slug: "glass-railings" },
            { src: mirrorImg, label: "Custom Mirrors", slug: "mirrors" },
          ].map((g, i) => (
            <Reveal key={g.slug} as="figure" delay={i * 100}>
              <Link to="/gallery/$slug" params={{ slug: g.slug }} className="group block">
                <div className="overflow-hidden bg-muted">
                  <img
                    src={g.src}
                    alt={g.label}
                    width={1280}
                    height={1280}
                    loading="lazy"
                    className="w-full aspect-square object-cover group-hover:scale-[1.04] transition-transform duration-[900ms]"
                  />
                </div>
                <figcaption className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{g.label}</span>
                  <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                    View collection →
                  </span>
                </figcaption>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 text-center">
          <Link
            to="/gallery/$slug"
            params={{ slug: "storefronts" }}
            className="text-sm text-muted-foreground hover:text-foreground border-b border-hairline hover:border-foreground pb-0.5 transition-colors"
          >
            Also see: Storefronts &amp; Architectural →
          </Link>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="border-t border-hairline">
        <div className="container-page py-24 md:py-28 grid md:grid-cols-2 gap-10 items-center">
          <Reveal>
            <h2 className="display text-3xl md:text-5xl leading-[1.05] max-w-xl">
              Tell us about your project.
            </h2>
          </Reveal>
          <Reveal delay={120}>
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
          </Reveal>
        </div>
      </section>
    </>
  );
}
