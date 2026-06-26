import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { z } from "https://esm.sh/zod@3.23.8";
import { corsHeaders, escapeHtml, resendSend, INTERNAL_NOTIFY_TO } from "../_shared/cors.ts";

const QuoteSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional().nullable(),
  project_type: z.string().trim().max(200).optional().nullable(),
  dimensions: z.string().trim().max(500).optional().nullable(),
  details: z.string().trim().max(5000).optional().nullable(),
});

Deno.serve(async (req) => {
  const cors = corsHeaders(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

  let parsed;
  try {
    parsed = QuoteSchema.parse(await req.json());
  } catch (e) {
    return json({ ok: false, error: "invalid_input" }, 400);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { error } = await supabase.from("quote_requests").insert({
    name: parsed.name,
    email: parsed.email,
    phone: parsed.phone || null,
    project_type: parsed.project_type || null,
    dimensions: parsed.dimensions || null,
    details: parsed.details || null,
  });
  if (error) {
    console.error("quote insert failed", error);
    return json({ ok: false, error: "db_insert" }, 500);
  }

  const row = (label: string, value?: string | null) =>
    value
      ? `<tr><td style="padding:6px 12px 6px 0;color:#666;font-size:13px;vertical-align:top;">${label}</td><td style="padding:6px 0;font-size:14px;color:#111;">${escapeHtml(value)}</td></tr>`
      : "";

  const detailsTable = `
    <table style="width:100%;border-collapse:collapse;">
      ${row("Name", parsed.name)}
      ${row("Email", parsed.email)}
      ${row("Phone", parsed.phone)}
      ${row("Project type", parsed.project_type)}
      ${row("Dimensions", parsed.dimensions)}
      ${row("Details", parsed.details)}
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
      Hi ${escapeHtml(parsed.name)}, thanks for reaching out. We'll review the details below and get back to you within one business day.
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
      reply_to: parsed.email,
      subject: `New quote request from ${parsed.name}`,
      html: notifyHtml,
    }),
    resendSend({
      to: [parsed.email],
      subject: "We received your quote request",
      html: confirmHtml,
    }),
  ]);

  return json({ ok: true });
});
