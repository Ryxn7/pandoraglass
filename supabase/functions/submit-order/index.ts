import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { z } from "https://esm.sh/zod@3.23.8";
import { corsHeaders, escapeHtml, fmt, shortId, resendSend, INTERNAL_NOTIFY_TO } from "../_shared/cors.ts";

const OrderItemInputSchema = z.object({
  id: z.string().uuid(),
  qty: z.number().int().positive().max(999),
});

const OrderInputSchema = z.object({
  customer_name: z.string().trim().min(1).max(200),
  customer_email: z.string().trim().email().max(320),
  customer_phone: z.string().trim().max(50).optional().nullable(),
  fulfillment: z.enum(["pickup", "ship"]),
  shipping_address: z.string().trim().max(1000).optional().nullable(),
  notes: z.string().trim().max(5000).optional().nullable(),
  items: z.array(OrderItemInputSchema).min(1).max(50),
});

Deno.serve(async (req) => {
  const cors = corsHeaders(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

  let data;
  try {
    data = OrderInputSchema.parse(await req.json());
  } catch {
    return json({ ok: false, error: "invalid_input" }, 400);
  }

  if (data.fulfillment === "ship" && !data.shipping_address) {
    return json({ ok: false, error: "missing_shipping_address" }, 400);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const ids = Array.from(new Set(data.items.map((i) => i.id)));
  const { data: products, error: prodErr } = await supabase
    .from("products")
    .select("id, name, price_cents, in_stock")
    .in("id", ids);
  if (prodErr) {
    console.error("product lookup failed", prodErr);
    return json({ ok: false, error: "product_lookup" }, 500);
  }
  const byId = new Map((products || []).map((p: any) => [p.id, p]));
  if (byId.size !== ids.length) {
    return json({ ok: false, error: "unknown_product" }, 400);
  }

  const verifiedItems = data.items.map((i) => {
    const p: any = byId.get(i.id)!;
    return { id: p.id, name: p.name, qty: i.qty, price_cents: p.price_cents };
  });
  const subtotal_cents = verifiedItems.reduce((sum, i) => sum + i.price_cents * i.qty, 0);

  const { data: inserted, error } = await supabase
    .from("orders")
    .insert({
      customer_name: data.customer_name,
      customer_email: data.customer_email,
      customer_phone: data.customer_phone || null,
      fulfillment: data.fulfillment,
      shipping_address: data.fulfillment === "ship" ? data.shipping_address : null,
      items: verifiedItems,
      subtotal_cents,
      total_cents: subtotal_cents,
      notes: data.notes || null,
      status: "pending",
    })
    .select("id")
    .single();
  if (error || !inserted) {
    console.error("order insert failed", error);
    return json({ ok: false, error: "db_insert" }, 500);
  }

  const sid = shortId(inserted.id);
  const itemsRows = verifiedItems
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;font-size:14px;color:#111;border-bottom:1px solid #eee;">${escapeHtml(i.name)} <span style="color:#666;">× ${i.qty}</span></td>
          <td style="padding:8px 0;font-size:14px;color:#111;border-bottom:1px solid #eee;text-align:right;">${fmt(i.price_cents * i.qty)}</td>
        </tr>`,
    )
    .join("");
  const itemsTable = `<table style="width:100%;border-collapse:collapse;margin-top:8px;">${itemsRows}</table>`;

  const fulfillmentLine =
    data.fulfillment === "ship"
      ? `Ship to:<br/>${escapeHtml(data.shipping_address || "")}`
      : "Local pickup at our shop";

  const confirmHtml = `<!doctype html>
<html><body style="margin:0;background:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#111;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:12px;">Pandora Glass Inc.</div>
    <h1 style="font-size:24px;font-weight:500;margin:0 0 8px;">Order #${sid} received</h1>
    <p style="font-size:14px;line-height:1.6;color:#444;margin:0 0 24px;">
      Hi ${escapeHtml(data.customer_name)}, thanks for your order. We'll confirm availability and send an invoice shortly.
    </p>
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin:24px 0 4px;">Items</div>
    ${itemsTable}
    <div style="margin-top:12px;font-size:14px;font-weight:500;text-align:right;">Total ${fmt(subtotal_cents)}</div>
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin:28px 0 6px;">Fulfillment</div>
    <p style="font-size:14px;color:#111;margin:0 0 16px;">${fulfillmentLine}</p>
    ${data.notes ? `<div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin:20px 0 6px;">Notes</div><p style="font-size:14px;color:#111;margin:0;">${escapeHtml(data.notes)}</p>` : ""}
    <p style="font-size:13px;line-height:1.6;color:#666;margin-top:32px;">
      Online card payment is being set up — for now we'll invoice you to confirm.<br/>
      Reply to this email if anything needs to change.<br/>— Pandora Glass Inc.
    </p>
  </div>
</body></html>`;

  const row = (label: string, value?: string | null) =>
    value
      ? `<tr><td style="padding:6px 12px 6px 0;color:#666;font-size:13px;vertical-align:top;">${label}</td><td style="padding:6px 0;font-size:14px;color:#111;">${escapeHtml(value)}</td></tr>`
      : "";

  const notifyHtml = `<!doctype html>
<html><body style="margin:0;background:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#111;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:12px;">Pandora Glass Inc.</div>
    <h1 style="font-size:22px;font-weight:500;margin:0 0 16px;">New order #${sid}</h1>
    <p style="font-size:14px;line-height:1.6;color:#444;margin:0 0 24px;">Total ${fmt(subtotal_cents)} · Reply to contact the customer directly.</p>
    <table style="width:100%;border-collapse:collapse;">
      ${row("Name", data.customer_name)}
      ${row("Email", data.customer_email)}
      ${row("Phone", data.customer_phone)}
      ${row("Fulfillment", data.fulfillment === "ship" ? "Ship to customer" : "Local pickup")}
      ${row("Shipping address", data.fulfillment === "ship" ? data.shipping_address : null)}
      ${row("Notes", data.notes)}
    </table>
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin:24px 0 4px;">Items</div>
    ${itemsTable}
    <div style="margin-top:12px;font-size:14px;font-weight:500;text-align:right;">Total ${fmt(subtotal_cents)}</div>
  </div>
</body></html>`;

  await Promise.allSettled([
    resendSend({
      to: [data.customer_email],
      subject: `Order #${sid} received — Pandora Glass Inc.`,
      html: confirmHtml,
    }),
    resendSend({
      to: [INTERNAL_NOTIFY_TO],
      reply_to: data.customer_email,
      subject: `New order #${sid} — ${fmt(subtotal_cents)} — ${data.customer_name}`,
      html: notifyHtml,
    }),
  ]);

  return json({ ok: true, order_id: inserted.id, short_id: sid, total_cents: subtotal_cents });
});
