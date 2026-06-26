const ALLOWED_ORIGINS = [
  "https://pandoraglass.ca",
  "https://www.pandoraglass.ca",
  "http://localhost:8080",
  "http://localhost:5173",
];

export function corsHeaders(origin: string | null): Record<string, string> {
  const allow =
    origin && (ALLOWED_ORIGINS.includes(origin) || origin.endsWith(".lovable.app") || origin.endsWith(".lovableproject.com"))
      ? origin
      : "https://pandoraglass.ca";
  return {
    "Access-Control-Allow-Origin": allow,
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Max-Age": "86400",
  };
}

export function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function shortId(uuid: string) {
  return uuid.replace(/-/g, "").slice(0, 8).toUpperCase();
}

export function fmt(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export async function resendSend(payload: {
  to: string[];
  subject: string;
  html: string;
  reply_to?: string;
}) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const FROM = "Pandora Glass <noreply@pandoraglass.ca>";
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

export const INTERNAL_NOTIFY_TO = "pandoraglassinc@gmail.com";
