import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const INTERNAL_NOTIFY_TO = "pandoraglassinc@gmail.com";
const FROM = "Pandora Glass <noreply@pandoraglass.ca>";

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function shortId(uuid: string) {
  return uuid.replace(/-/g, "").slice(0, 8).toUpperCase();
}

function fmt(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

async function resendSend(payload: {
  to: string[];
  subject: string;
  html: string;
  reply_to?: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured");
    return { ok: false as const, error: "missing_api_key" as const };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, ...payload }),
    });
    if (!res.ok) {
      console.error("Resend send failed", res.status, await res.text());
      return { ok: false as const, error: `resend_${res.status}` as const };
    }
    return { ok: true as const };
  } catch (err) {
    console.error("Resend send threw", err);
    return { ok: false as const, error: "network" as const };
  }
}

/* ----------------------------- Quote Requests ----------------------------- */

const QuoteSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional().nullable(),
  project_type: z.string().trim().max(200).optional().nullable(),
  dimensions: z.string().trim().max(500).optional().nullable(),
  details: z.string().trim().max(5000).optional().nullable(),
});

/**
 * Inserts a quote_request row server-side (service role, validated input),
 * then sends both the customer confirmation and the internal notification.
 * Replaces the prior client insert + standalone email functions so external
 * callers cannot spam emails or fake submissions.
 */
export const submitQuoteRequest = createServerFn({ method: "POST" })
  .inputValidator((input) => QuoteSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("quote_requests").insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      project_type: data.project_type || null,
      dimensions: data.dimensions || null,
      details: data.details || null,
    });
    if (error) {
      console.error("quote insert failed", error);
      return { ok: false as const, error: "db_insert" as const };
    }

    const row = (label: string, value?: string | null) =>
      value
        ? `<tr><td style="padding:6px 12px 6px 0;color:#666;font-size:13px;vertical-align:top;">${label}</td><td style="padding:6px 0;font-size:14px;color:#111;">${escapeHtml(value)}</td></tr>`
        : "";

    const detailsTable = `
      <table style="width:100%;border-collapse:collapse;">
        ${row("Name", data.name)}
        ${row("Email", data.email)}
        ${row("Phone", data.phone)}
        ${row("Project type", data.project_type)}
        ${row("Dimensions", data.dimensions)}
        ${row("Details", data.details)}
      </table>`;

    const notifyHtml = `<!doctype html>
<html><body style="margin:0;background:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#111;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:12px;">Pandora Glass Inc.</div>
    <h1 style="font-size:22px;font-weight:500;margin:0 0 16px;">New quote request</h1>
    <p style="font-size:14px;line-height:1.6;color:#444;margin:0 0 24px;">Reply to respond directly to the customer.</p>
    ${detailsTable}
  </div>
</body></html>`;

    const confirmHtml = `<!doctype html>
<html><body style="margin:0;background:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#111;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:12px;">Pandora Glass Inc.</div>
    <h1 style="font-size:24px;font-weight:500;margin:0 0 16px;">We received your quote request</h1>
    <p style="font-size:14px;line-height:1.6;color:#444;margin:0 0 24px;">
      Hi ${escapeHtml(data.name)}, thanks for reaching out. We'll review the details below and get back to you within one business day.
    </p>
    <div style="border-top:1px solid #e5e5e5;padding-top:16px;margin-top:16px;">
      <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:8px;">Your submission</div>
      ${detailsTable}
    </div>
    <p style="font-size:13px;line-height:1.6;color:#666;margin-top:32px;">
      If anything is missing or wrong, just reply to this email.<br/>— Pandora Glass Inc.
    </p>
  </div>
</body></html>`;

    await Promise.allSettled([
      resendSend({
        to: [INTERNAL_NOTIFY_TO],
        reply_to: data.email,
        subject: `New quote request from ${data.name}`,
        html: notifyHtml,
      }),
      resendSend({
        to: [data.email],
        subject: "We received your quote request",
        html: confirmHtml,
      }),
    ]);

    return { ok: true as const };
  });

/* --------------------------------- Orders -------------------------------- */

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

/**
 * Server-side order creation. Prices are NEVER trusted from the client —
 * they are looked up from the products table by id, totals are recomputed,
 * the row is inserted with the service role, and confirmation + internal
 * notification emails are sent with the verified totals.
 */
export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator((input) => OrderInputSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.fulfillment === "ship" && !data.shipping_address) {
      return { ok: false as const, error: "missing_shipping_address" as const };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const ids = Array.from(new Set(data.items.map((i) => i.id)));
    const { data: products, error: prodErr } = await supabaseAdmin
      .from("products")
      .select("id, name, price_cents, in_stock")
      .in("id", ids);
    if (prodErr) {
      console.error("product lookup failed", prodErr);
      return { ok: false as const, error: "product_lookup" as const };
    }
    const byId = new Map((products || []).map((p) => [p.id, p]));
    if (byId.size !== ids.length) {
      return { ok: false as const, error: "unknown_product" as const };
    }

    const verifiedItems = data.items.map((i) => {
      const p = byId.get(i.id)!;
      return {
        id: p.id,
        name: p.name,
        qty: i.qty,
        price_cents: p.price_cents,
      };
    });
    const subtotal_cents = verifiedItems.reduce(
      (sum, i) => sum + i.price_cents * i.qty,
      0,
    );

    const { data: inserted, error } = await supabaseAdmin
      .from("orders")
      .insert({
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone || null,
        fulfillment: data.fulfillment,
        shipping_address:
          data.fulfillment === "ship" ? data.shipping_address : null,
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
      return { ok: false as const, error: "db_insert" as const };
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

    return { ok: true as const, order_id: inserted.id, short_id: sid, total_cents: subtotal_cents };
  });

/* ----------------------------- Contact Messages ----------------------------- */

const ContactSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional().nullable(),
  message: z.string().trim().min(1).max(5000),
});

/**
 * Server-side contact form submission with validated input and service-role insert.
 * Mirrors submitQuoteRequest — prevents oversized payloads and invalid emails.
 */
export const submitContactMessage = createServerFn({ method: "POST" })
  .inputValidator((input) => ContactSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      message: data.message,
    });
    if (error) {
      console.error("contact insert failed", error);
      return { ok: false as const, error: "db_insert" as const };
    }
    return { ok: true as const };
  });

