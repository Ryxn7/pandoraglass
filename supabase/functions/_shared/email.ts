// Email sending via Resend, plus the shared HTML layout for form emails.
//
// Secrets: RESEND_API_KEY (required), NOTIFY_EMAIL (where new submissions go),
// FROM_EMAIL (e.g. "Pandora Glass <noreply@pandoraglass.ca>", must be a verified
// Resend domain).

export function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function notifyAddress(): string | null {
  return Deno.env.get("NOTIFY_EMAIL")?.trim() || null;
}

export async function resendSend(payload: {
  to: string[];
  subject: string;
  html: string;
  reply_to?: string;
}) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("FROM_EMAIL")?.trim();
  if (!apiKey || !from) {
    console.error("RESEND_API_KEY or FROM_EMAIL is not configured");
    return { ok: false as const, error: "missing_config" as const };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, ...payload }),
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

/** Label/value table; empty values are skipped. Values are escaped. */
export function detailsTable(rows: [string, string | null | undefined][]) {
  const tr = rows
    .filter(([, v]) => v)
    .map(
      ([label, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#666;font-size:13px;vertical-align:top;">${label}</td><td style="padding:6px 0;font-size:14px;color:#111;white-space:pre-wrap;">${escapeHtml(v!)}</td></tr>`,
    )
    .join("");
  return `<table style="width:100%;border-collapse:collapse;">${tr}</table>`;
}

/** Page shell. `title` and `bodyHtml` must already be safe HTML. */
export function emailLayout(title: string, bodyHtml: string) {
  return `<!doctype html>
<html><body style="margin:0;background:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#111;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:12px;">Pandora Glass Inc.</div>
    <h1 style="font-size:22px;font-weight:500;margin:0 0 16px;">${title}</h1>
    ${bodyHtml}
  </div>
</body></html>`;
}

/** Confirmation sent to the customer, echoing their submission. */
export function confirmationEmail(name: string, heading: string, intro: string, table: string) {
  return emailLayout(
    heading,
    `<p style="font-size:14px;line-height:1.6;color:#444;margin:0 0 24px;">
      Hi ${escapeHtml(name)}, ${intro}
    </p>
    <div style="border-top:1px solid #e5e5e5;padding-top:16px;margin-top:16px;">
      <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#666;margin-bottom:8px;">Your submission</div>
      ${table}
    </div>
    <p style="font-size:13px;line-height:1.6;color:#666;margin-top:32px;">
      If anything is missing or wrong, just reply to this email.<br/>— Pandora Glass Inc.
    </p>`,
  );
}

/** Internal notification; reply-to is set to the customer by the caller. */
export function notificationEmail(heading: string, table: string) {
  return emailLayout(
    heading,
    `<p style="font-size:14px;line-height:1.6;color:#444;margin:0 0 24px;">Reply to respond directly to the customer.</p>
    ${table}`,
  );
}
