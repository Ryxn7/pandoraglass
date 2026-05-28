import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useCart, formatPrice } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { sendOrderConfirmation, sendOrderNotification } from "@/lib/email.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Pandora Glass Inc." }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, subtotalCents, clear } = useCart();
  const navigate = useNavigate();
  const sendConfirm = useServerFn(sendOrderConfirmation);
  const sendNotify = useServerFn(sendOrderNotification);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customer_name: "", customer_email: "", customer_phone: "",
    fulfillment: "pickup" as "pickup" | "ship",
    shipping_address: "", notes: "",
  });

  const update = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    const orderItems = items.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price_cents: i.price_cents }));
    const { data: inserted, error } = await supabase.from("orders").insert({
      customer_name: form.customer_name,
      customer_email: form.customer_email,
      customer_phone: form.customer_phone || null,
      fulfillment: form.fulfillment,
      shipping_address: form.fulfillment === "ship" ? form.shipping_address : null,
      items: orderItems,
      subtotal_cents: subtotalCents,
      total_cents: subtotalCents,
      notes: form.notes || null,
      status: "pending",
    }).select("id").single();
    setSubmitting(false);
    if (error || !inserted) {
      toast.error("Could not submit order. Please try again.");
      return;
    }
    const emailPayload = {
      order_id: inserted.id,
      customer_name: form.customer_name,
      customer_email: form.customer_email,
      customer_phone: form.customer_phone || null,
      fulfillment: form.fulfillment,
      shipping_address: form.fulfillment === "ship" ? form.shipping_address : null,
      notes: form.notes || null,
      items: orderItems,
      subtotal_cents: subtotalCents,
    };
    Promise.allSettled([
      sendConfirm({ data: emailPayload }),
      sendNotify({ data: emailPayload }),
    ]).then((results) => results.forEach((r) => r.status === "rejected" && console.error("order email failed", r.reason)));
    clear();
    const sid = inserted.id.replace(/-/g, "").slice(0, 8).toUpperCase();
    toast.success(`Order #${sid} received. Check your email for confirmation.`);
    navigate({ to: "/" });
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Link to="/shop" className="inline-block mt-6 border-b border-foreground pb-0.5 text-sm">Browse hardware</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-16 md:py-24 max-w-5xl">
      <div className="eyebrow mb-4">Checkout</div>
      <h1 className="display text-4xl md:text-5xl">Place your order</h1>
      <p className="mt-4 text-sm text-muted-foreground max-w-xl">
        Submit your order and we'll confirm availability and total (with shipping or pickup details) by email.
        Online card payment is being set up — for now we'll invoice you to confirm.
      </p>

      <form onSubmit={submit} className="mt-10 grid md:grid-cols-12 gap-10">
        <div className="md:col-span-7 space-y-6">
          <Field label="Full name" value={form.customer_name} onChange={(v) => update("customer_name", v)} required />
          <div className="grid sm:grid-cols-2 gap-6">
            <Field label="Email" type="email" value={form.customer_email} onChange={(v) => update("customer_email", v)} required />
            <Field label="Phone" value={form.customer_phone} onChange={(v) => update("customer_phone", v)} />
          </div>

          <div>
            <label className="eyebrow block mb-3">Fulfillment</label>
            <div className="grid grid-cols-2 gap-3">
              {(["pickup", "ship"] as const).map((opt) => (
                <button type="button" key={opt}
                  onClick={() => update("fulfillment", opt)}
                  className={`border px-4 py-3 text-sm text-left transition ${form.fulfillment === opt ? "border-foreground bg-foreground text-background" : "border-hairline hover:border-foreground"}`}>
                  <div className="font-medium capitalize">{opt === "ship" ? "Ship to me" : "Local pickup"}</div>
                  <div className="text-xs opacity-80 mt-0.5">{opt === "ship" ? "Standard shipping" : "Pickup at our shop"}</div>
                </button>
              ))}
            </div>
          </div>

          {form.fulfillment === "ship" && (
            <Field label="Shipping address" value={form.shipping_address} onChange={(v) => update("shipping_address", v)} required textarea />
          )}
          <Field label="Notes (optional)" value={form.notes} onChange={(v) => update("notes", v)} textarea />
        </div>

        <aside className="md:col-span-5 border border-hairline p-6 h-fit">
          <h2 className="text-sm font-medium tracking-wide">Order summary</h2>
          <div className="hairline my-4" />
          <ul className="space-y-3">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between text-sm">
                <span className="text-foreground/80">{i.name} <span className="text-muted-foreground">× {i.qty}</span></span>
                <span>{formatPrice(i.price_cents * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="hairline my-4" />
          <div className="flex justify-between text-sm font-medium">
            <span>Total</span>
            <span>{formatPrice(subtotalCents)}</span>
          </div>
          <button disabled={submitting} className="mt-6 w-full bg-foreground text-background py-3 text-sm tracking-wide hover:opacity-90 disabled:opacity-50">
            {submitting ? "Submitting…" : "Submit order"}
          </button>
        </aside>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required, textarea }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; textarea?: boolean;
}) {
  return (
    <label className="block">
      <span className="eyebrow block mb-2">{label}{required && " *"}</span>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} required={required} rows={3}
          className="w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm" />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required}
          className="w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm" />
      )}
    </label>
  );
}
