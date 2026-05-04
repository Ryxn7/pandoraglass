import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCart, formatPrice } from "@/lib/cart";
import { Minus, Plus, X } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — Pandora Glass Inc." }] }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, subtotalCents } = useCart();
  const navigate = useNavigate();

  return (
    <div className="container-page py-16 md:py-24 max-w-5xl">
      <div className="eyebrow mb-4">Cart</div>
      <h1 className="display text-4xl md:text-5xl">Your cart</h1>

      <div className="hairline mt-10" />

      {items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Link to="/shop" className="inline-block mt-6 border-b border-foreground pb-0.5 text-sm">
            Browse hardware
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-12 gap-10 mt-10">
          <ul className="md:col-span-8 divide-y divide-hairline">
            {items.map((it) => (
              <li key={it.id} className="py-6 flex gap-4">
                <div className="w-24 h-24 bg-muted flex-shrink-0">
                  {it.image_url && <img src={it.image_url} alt={it.name} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium">{it.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">{formatPrice(it.price_cents)} each</div>
                    </div>
                    <button onClick={() => remove(it.id)} aria-label="Remove" className="p-1 hover:opacity-60">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="inline-flex items-center border border-hairline">
                      <button className="p-2 hover:bg-muted" onClick={() => setQty(it.id, it.qty - 1)} aria-label="Decrease"><Minus className="h-3 w-3" /></button>
                      <span className="px-3 text-sm w-8 text-center">{it.qty}</span>
                      <button className="p-2 hover:bg-muted" onClick={() => setQty(it.id, it.qty + 1)} aria-label="Increase"><Plus className="h-3 w-3" /></button>
                    </div>
                    <div className="text-sm font-medium">{formatPrice(it.price_cents * it.qty)}</div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="md:col-span-4 border border-hairline p-6 h-fit">
            <h2 className="text-sm font-medium tracking-wide">Order summary</h2>
            <div className="hairline my-4" />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotalCents)}</span>
            </div>
            <div className="flex justify-between text-sm mt-2">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-muted-foreground">Calculated at checkout</span>
            </div>
            <button
              onClick={() => navigate({ to: "/checkout" })}
              className="mt-6 w-full bg-foreground text-background py-3 text-sm tracking-wide hover:opacity-90"
            >
              Proceed to checkout
            </button>
            <Link to="/shop" className="block text-center text-xs mt-4 text-muted-foreground hover:underline">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
