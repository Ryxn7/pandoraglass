import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCart, formatPrice } from "@/lib/cart";
import { toast } from "sonner";

type Category = { id: string; slug: string; name: string; description: string | null };
type Product = {
  id: string; slug: string; name: string; description: string | null;
  price_cents: number; image_url: string | null; in_stock: boolean;
  category_id: string | null;
};

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop Hardware — Pandora Glass Inc." },
      { name: "description", content: "Order glass hardware online: hinges, handles, clamps, U-channels, support bars, spigots, standoffs and more." },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { add } = useCart();

  useEffect(() => {
    (async () => {
      const [{ data: cats }, { data: prods }] = await Promise.all([
        supabase.from("categories").select("*").order("sort_order"),
        supabase.from("products").select("*").order("sort_order"),
      ]);
      setCategories((cats as Category[]) ?? []);
      setProducts((prods as Product[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = activeCat ? products.filter((p) => p.category_id === activeCat) : products;

  return (
    <div className="container-page py-16 md:py-24">
      <div className="eyebrow mb-4">Shop</div>
      <h1 className="display text-4xl md:text-6xl max-w-3xl leading-[1.05]">Hardware, coming soon...</h1>
      <p className="mt-6 text-muted-foreground max-w-2xl">
        Hinges, handles, clamps, U-channels, support bars, spigots, standoffs and more.
        For custom glass and mirror jobs, <Link to="/quote" className="underline">request a quote</Link>.
      </p>

      <div className="hairline mt-12" />

      {/* Filters */}
      <div className="flex flex-wrap gap-2 my-8">
        <button
          onClick={() => setActiveCat(null)}
          className={`text-xs tracking-wide px-3 py-1.5 border ${activeCat === null ? "bg-foreground text-background border-foreground" : "border-hairline hover:border-foreground"}`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCat(c.id)}
            className={`text-xs tracking-wide px-3 py-1.5 border ${activeCat === c.id ? "bg-foreground text-background border-foreground" : "border-hairline hover:border-foreground"}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-muted-foreground">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="py-24 md:py-32 text-center border border-hairline bg-muted/30">
          <div className="eyebrow mb-4">Coming soon</div>
          <h2 className="display text-3xl md:text-5xl max-w-2xl mx-auto leading-[1.1]">
            Our hardware catalog is on its way.
          </h2>
          <p className="mt-5 text-muted-foreground max-w-md mx-auto text-sm">
            We're finalizing inventory and online ordering. In the meantime, reach out
            and we'll source exactly what your project needs.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/quote" className="bg-foreground text-background px-6 py-3 text-xs tracking-wide hover:opacity-90 transition">
              Request a quote
            </Link>
            <Link to="/contact" className="border border-foreground px-6 py-3 text-xs tracking-wide hover:bg-foreground hover:text-background transition">
              Contact us
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
          {filtered.map((p) => (
            <article key={p.id} className="group">
              <div className="aspect-square bg-muted overflow-hidden">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No image</div>
                )}
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium">{p.name}</h3>
                  {p.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.description}</p>}
                </div>
                <div className="text-sm font-medium whitespace-nowrap">{formatPrice(p.price_cents)}</div>
              </div>
              <button
                disabled={!p.in_stock}
                onClick={() => {
                  add({ id: p.id, name: p.name, price_cents: p.price_cents, image_url: p.image_url });
                  toast.success(`${p.name} added to cart`);
                }}
                className="mt-4 w-full text-xs tracking-wide border border-foreground py-2.5 hover:bg-foreground hover:text-background transition disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-foreground"
              >
                {p.in_stock ? "Add to cart" : "Out of stock"}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
