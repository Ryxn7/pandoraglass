import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const QuoteSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(320),
  phone: z.string().max(50).optional().nullable(),
  project_type: z.string().max(200).optional().nullable(),
  dimensions: z.string().max(500).optional().nullable(),
  details: z.string().max(5000).optional().nullable(),
});

const INTERNAL_NOTIFY_TO = "pandoraglassinc@gmail.com";

export const sendQuoteNotification = createServerFn({ method: "POST" })
  .inputValidator((input) => QuoteSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return { ok: false, error: "missing_api_key" as const };

    const row = (label: string, value?: string | null) =>
      value ? `<tr><td style="padding:6px 12px 6px 0;color:#666;font-size:13px;vertical-align:top;">${label}</td><td style="padding:6px 0;font-size:14px;color:#111;">${escapeHtml(value)}</td></tr>` : "";

    const html = `<!doctype html>
<html><body style="margin:0;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#111;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:12px;">Pandora Glass Inc.</div>
    <h1 style="font-size:22px;font-weight:500;margin:0 0 16px;">New quote request</h1>
    <p style="font-size:14px;line-height:1.6;color:#444;margin:0 0 24px;">A new quote request just came in. Hit reply to respond directly to the customer.</p>
    <table style="width:100%;border-collapse:collapse;">
      ${row("Name", data.name)}
      ${row("Email", data.email)}
      ${row("Phone", data.phone)}
      ${row("Project type", data.project_type)}
      ${row("Dimensions", data.dimensions)}
      ${row("Details", data.details)}
    </table>
  </div>
</body></html>`;

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Pandora Glass <noreply@pandoraglass.ca>",
          to: [INTERNAL_NOTIFY_TO],
          reply_to: data.email,
          subject: `New quote request from ${data.name}`,
          html,
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        console.error("Resend internal notify failed", res.status, body);
        return { ok: false, error: `resend_${res.status}` as const };
      }
      return { ok: true as const };
    } catch (err) {
      console.error("Resend internal notify threw", err);
      return { ok: false, error: "network" as const };
    }
  });

export const sendQuoteConfirmation = createServerFn({ method: "POST" })
  .inputValidator((input) => QuoteSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error("RESEND_API_KEY is not configured");
      return { ok: false, error: "missing_api_key" as const };
    }

    const row = (label: string, value?: string | null) =>
      value ? `<tr><td style="padding:6px 12px 6px 0;color:#666;font-size:13px;vertical-align:top;">${label}</td><td style="padding:6px 0;font-size:14px;color:#111;">${escapeHtml(value)}</td></tr>` : "";

    const html = `<!doctype html>
<html><body style="margin:0;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#111;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:12px;">Pandora Glass Inc.</div>
    <h1 style="font-size:24px;font-weight:500;margin:0 0 16px;">We received your quote request</h1>
    <p style="font-size:14px;line-height:1.6;color:#444;margin:0 0 24px;">
      Hi ${escapeHtml(data.name)}, thanks for reaching out. We'll review the details below and get back to you within one business day.
    </p>
    <div style="border-top:1px solid #e5e5e5;padding-top:16px;margin-top:16px;">
      <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:8px;">Your submission</div>
      <table style="width:100%;border-collapse:collapse;">
        ${row("Name", data.name)}
        ${row("Email", data.email)}
        ${row("Phone", data.phone)}
        ${row("Project type", data.project_type)}
        ${row("Dimensions", data.dimensions)}
        ${row("Details", data.details)}
      </table>
    </div>
    <p style="font-size:13px;line-height:1.6;color:#666;margin-top:32px;">
      If anything is missing or wrong, just reply to this email.<br/>
      — Pandora Glass Inc.
    </p>
  </div>
</body></html>`;

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Pandora Glass <noreply@pandoraglass.ca>",
          to: [data.email],
          subject: "We received your quote request",
          html,
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        console.error("Resend send failed", res.status, body);
        return { ok: false, error: `resend_${res.status}` as const };
      }
      return { ok: true as const };
    } catch (err) {
      console.error("Resend send threw", err);
      return { ok: false, error: "network" as const };
    }
  });

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
