import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { GlassSwatch } from "@/components/GlassSwatch";
import { NotFoundPage } from "@/components/NotFoundPage";
import { pageTitle } from "@/content/site";
import { NEEDS, productBySlug, products } from "@/content/products";

export const Route = createFileRoute("/products_/$slug")({
  loader: ({ params }) => {
    const product = productBySlug(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: pageTitle("Glass not found") }, { name: "robots", content: "noindex" }],
      };
    }
    const { product } = loaderData;
    const title = pageTitle(product.name);
    return {
      meta: [
        { title },
        { name: "description", content: product.tagline },
        { property: "og:title", content: title },
        { property: "og:description", content: product.tagline },
      ],
    };
  },
  component: ProductPage,
  notFoundComponent: () => (
    <NotFoundPage title="Glass not found" backTo="/products" backLabel="See all glass" />
  ),
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const others = products.filter((p) => p.slug !== product.slug);
  const needs = NEEDS.filter((n) => product.goodFor.includes(n.id));

  return (
    <div className="container-page pt-10 md:pt-14">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-steel transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" /> All glass
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-12 md:gap-14">
        <div className="md:col-span-6">
          <div className="md:sticky md:top-28">
            <GlassSwatch slug={product.slug} className="aspect-square" />
            <p className="mt-3 hidden text-sm text-steel md:block">
              Move your cursor over the sample to tilt it.
            </p>
          </div>
        </div>

        <div className="md:col-span-6 md:pt-4">
          <h1 className="display display-lg">{product.name}</h1>
          <p className="lede mt-4">{product.tagline}</p>

          {needs.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-steel">Good for</span>
              {needs.map((n) => (
                <Link
                  key={n.id}
                  to="/products"
                  search={{ need: n.id }}
                  className="rounded-full bg-mist px-3 py-1 text-[0.95rem] font-medium transition-colors hover:bg-edge hover:text-white"
                >
                  {n.label}
                </Link>
              ))}
            </div>
          )}

          <p className="mt-8 leading-relaxed">{product.description}</p>

          <h2 className="display mt-12 text-[1.75rem]">What to know</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {product.details.map((d) => (
              <li key={d} className="py-3.5 leading-relaxed">
                {d}
              </li>
            ))}
          </ul>

          <h2 className="display mt-12 text-[1.75rem]">Where it's used</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {product.uses.map((u) => (
              <li key={u} className="rounded-xl border border-line bg-white px-4 py-2.5">
                {u}
              </li>
            ))}
          </ul>

          <div className="pane mt-12 p-6 md:p-8">
            <p className="display text-2xl md:text-2xl">
              Want {product.name.replace("™", "")} for your project?
            </p>
            <p className="mt-2 text-steel">
              Send the size and where it's going. We'll confirm thickness and finish with the quote.
            </p>
            <Link to="/quote" search={{ type: "Custom glass" }} className="btn btn-primary mt-6">
              Get a quote
            </Link>
          </div>
        </div>
      </div>

      <section aria-labelledby="other-title" className="mt-24 md:mt-32">
        <h2 id="other-title" className="display display-md">
          Other glass
        </h2>
        <ul className="-mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
          {others.map((p) => (
            <li key={p.slug} className="w-[44vw] shrink-0 snap-start sm:w-56 md:w-auto">
              <Link to="/products/$slug" params={{ slug: p.slug }} className="group block">
                <GlassSwatch slug={p.slug} className="aspect-square" />
                <span className="mt-3 block font-medium group-hover:text-edge">{p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
