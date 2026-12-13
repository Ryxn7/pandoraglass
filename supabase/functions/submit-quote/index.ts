import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { z } from "https://esm.sh/zod@3.23.8";
import { corsHeaders } from "../_shared/cors.ts";
import { verifyTurnstile } from "../_shared/turnstile.ts";
import {
  confirmationEmail,
  detailsTable,
  notificationEmail,
  notifyAddress,
  resendSend,
} from "../_shared/email.ts";

const QuoteSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional().nullable(),
  project_type: z.string().trim().max(200).optional().nullable(),
  dimensions: z.string().trim().max(500).optional().nullable(),
  details: z.string().trim().max(5000).optional().nullable(),
  turnstile_token: z.string().max(2048),
});

Deno.serve(async (req) => {
  const cors = corsHeaders(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST")
    return new Response("Method not allowed", { status: 405, headers: cors });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...cors, "Content-Type": "application/json" },
    });

  let parsed;
  try {
    parsed = QuoteSchema.parse(await req.json());
  } catch {
    return json({ ok: false, error: "invalid_input" }, 400);
  }

  if (!(await verifyTurnstile(parsed.turnstile_token, "quote", req))) {
    return json({ ok: false, error: "captcha_failed" }, 403);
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

  const table = detailsTable([
    ["Name", parsed.name],
    ["Email", parsed.email],
    ["Phone", parsed.phone],
    ["Project type", parsed.project_type],
    ["Dimensions", parsed.dimensions],
    ["Details", parsed.details],
  ]);

  const notifyTo = notifyAddress();
  await Promise.allSettled([
    notifyTo
      ? resendSend({
          to: [notifyTo],
          reply_to: parsed.email,
          subject: `New quote request from ${parsed.name}`,
          html: notificationEmail("New quote request", table),
        })
      : Promise.resolve(console.error("NOTIFY_EMAIL is not configured")),
    resendSend({
      to: [parsed.email],
      subject: "We received your quote request",
      html: confirmationEmail(
        parsed.name,
        "We received your quote request",
        "thanks for reaching out. We'll review the details below and get back to you within one business day.",
        table,
      ),
    }),
  ]);

  return json({ ok: true });
});
