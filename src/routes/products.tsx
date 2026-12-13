import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/content/site";
import { products } from "@/content/products";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: pageTitle("Glass & Mirror Products") },
      {
        name: "description",
        content:
          "The glass and mirror products we supply — clear, low-iron, tinted, patterned, laminated and tempered glass.",
      },
      { property: "og:title", content: pageTitle("Glass & Mirror Products") },
      {
        property: "og:description",
        content:
          "Explore the glass and mirror products we supply for residential and commercial projects.",
      },
    ],
  }),
  component: ProductsIndex,
});

function ProductsIndex() {
  return (
    <div className="container-page py-16 md:py-24">
      <div className="eyebrow mb-4">Products</div>
      <h1 className="display text-4xl md:text-6xl max-w-3xl leading-[1.05]">
        Glass and mirror, from stock float to specialty finishes.
      </h1>
      <p className="mt-6 text-muted-foreground max-w-2xl">
        We supply and fabricate a full range of architectural glass and mirror products. Select a
        product below to learn how it's made, how it performs and where it's typically used.
      </p>

      <div className="hairline mt-14" />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 mt-10">
        {products.map((p, i) => (
          <Link key={p.slug} to="/products/$slug" params={{ slug: p.slug }} className="group block">
            <div className="aspect-[4/3] bg-muted overflow-hidden flex items-center justify-center relative">
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/[0.04] to-foreground/[0.12] group-hover:from-foreground/[0.08] group-hover:to-foreground/[0.18] transition-colors" />
              <span className="relative text-xs tracking-widest uppercase text-foreground/60">
                {p.category}
              </span>
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-muted-foreground font-mono mb-1">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h2 className="text-base font-medium group-hover:underline">{p.name}</h2>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{p.tagline}</p>
              </div>
              <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors whitespace-nowrap mt-1">
                Learn more →
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-20 border-t border-hairline pt-12 flex flex-wrap gap-6 items-center">
        <p className="text-sm text-muted-foreground max-w-md">
          Not sure which product fits your project? Send us the details and we'll recommend the
          right build.
        </p>
        <Link
          to="/quote"
          className="bg-foreground text-background px-6 py-3 text-sm tracking-wide hover:opacity-90 transition"
        >
          Request a quote
        </Link>
      </div>
    </div>
  );
}
