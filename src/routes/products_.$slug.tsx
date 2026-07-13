import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { productBySlug, products } from "@/content/products";

export const Route = createFileRoute("/products_/$slug")({
  loader: ({ params }) => {
    const product = productBySlug(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Product not found — Pandora Glass Inc." }, { name: "robots", content: "noindex" }] };
    }
    const { product } = loaderData;
    const title = `${product.name} — Pandora Glass Inc.`;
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
    <div className="container-page py-32 text-center">
      <div className="eyebrow mb-3">404</div>
      <h1 className="display text-4xl">Product not found</h1>
      <Link to="/products" className="inline-block mt-6 text-sm border-b border-foreground pb-0.5">
        Back to products
      </Link>
    </div>
  ),
  errorComponent: () => (
    <div className="container-page py-32 text-center">
      <h1 className="display text-3xl">Something went wrong</h1>
      <Link to="/products" className="inline-block mt-6 text-sm border-b border-foreground pb-0.5">
        Back to products
      </Link>
    </div>
  ),
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const idx = products.findIndex((p) => p.slug === product.slug);
  const next = products[(idx + 1) % products.length];

  return (
    <div className="container-page py-16 md:py-24 max-w-5xl">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="h-4 w-4" /> All products
      </Link>

      <div className="mt-8 grid md:grid-cols-12 gap-10">
        <div className="md:col-span-7">
          <div className="eyebrow mb-4">{product.category}</div>
          <h1 className="display text-4xl md:text-6xl leading-[1.05]">{product.name}</h1>
          <p className="mt-6 text-lg text-muted-foreground">{product.tagline}</p>
          <p className="mt-6 leading-relaxed text-foreground/85">{product.description}</p>
        </div>
        <div className="md:col-span-5">
          <div className="aspect-square bg-muted flex items-center justify-center relative">
            <div className="absolute inset-0 bg-gradient-to-br from-foreground/[0.04] to-foreground/[0.15]" />
            <span className="relative text-xs tracking-widest uppercase text-foreground/50">{product.category}</span>
          </div>
        </div>
      </div>

      <div className="hairline my-16" />

      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <div className="eyebrow mb-4">Details</div>
          <ul className="space-y-3">
            {product.details.map((d: string) => (
              <li key={d} className="text-sm text-foreground/85 leading-relaxed pl-4 relative">
                <span className="absolute left-0 top-2 w-1.5 h-px bg-foreground/60" />
                {d}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="eyebrow mb-4">Typical uses</div>
          <ul className="space-y-3">
            {product.uses.map((u: string) => (
              <li key={u} className="text-sm text-foreground/85 leading-relaxed pl-4 relative">
                <span className="absolute left-0 top-2 w-1.5 h-px bg-foreground/60" />
                {u}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-20 border-t border-hairline pt-12 flex flex-wrap gap-6 items-center justify-between">
        <div>
          <div className="eyebrow mb-2">Next product</div>
          <Link to="/products/$slug" params={{ slug: next.slug }} className="display text-2xl hover:underline">
            {next.name} →
          </Link>
        </div>
        <Link to="/quote" className="bg-foreground text-background px-6 py-3 text-sm tracking-wide hover:opacity-90 transition">
          Request a quote
        </Link>
      </div>
    </div>
  );
}
