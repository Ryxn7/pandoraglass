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

const ContactSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional().nullable(),
  message: z.string().trim().min(1).max(5000),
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

  let data;
  try {
    data = ContactSchema.parse(await req.json());
  } catch {
    return json({ ok: false, error: "invalid_input" }, 400);
  }

  if (!(await verifyTurnstile(data.turnstile_token, "contact", req))) {
    return json({ ok: false, error: "captcha_failed" }, 403);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { error } = await supabase.from("contact_messages").insert({
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    message: data.message,
  });
  if (error) {
    console.error("contact insert failed", error);
    return json({ ok: false, error: "db_insert" }, 500);
  }

  const table = detailsTable([
    ["Name", data.name],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Message", data.message],
  ]);

  const notifyTo = notifyAddress();
  await Promise.allSettled([
    notifyTo
      ? resendSend({
          to: [notifyTo],
          reply_to: data.email,
          subject: `New message from ${data.name}`,
          html: notificationEmail("New contact message", table),
        })
      : Promise.resolve(console.error("NOTIFY_EMAIL is not configured")),
    resendSend({
      to: [data.email],
      subject: "We received your message",
      html: confirmationEmail(
        data.name,
        "We received your message",
        "thanks for getting in touch. We'll reply within one business day.",
        table,
      ),
    }),
  ]);

  return json({ ok: true });
});
