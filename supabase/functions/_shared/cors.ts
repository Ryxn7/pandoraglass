// Which sites may call these functions, and which page hostnames Turnstile may vouch for.

// Production hostnames, plus the new Cloudflare Worker on workers.dev. Extra ones
// can be added without a code change via the EXTRA_ALLOWED_HOSTS secret
// (comma-separated).
const PROD_HOSTS = [
  "pandoraglass.ca",
  "www.pandoraglass.ca",
  "pandoraglass-v2.ryan406.workers.dev",
];

// Local dev servers: allowed for CORS only, never accepted as a Turnstile hostname.
const LOCAL_ORIGINS = ["http://localhost:8080", "http://localhost:5173", "http://localhost:3000"];

function extraHosts(): string[] {
  return (Deno.env.get("EXTRA_ALLOWED_HOSTS") ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

/** Hostnames a real visitor's page can be served from (used for Turnstile's hostname check). */
export function isAllowedSiteHost(hostname: string | undefined | null): boolean {
  if (!hostname) return false;
  const h = hostname.toLowerCase();
  return PROD_HOSTS.includes(h) || extraHosts().includes(h);
}

function isAllowedOrigin(origin: string): boolean {
  if (LOCAL_ORIGINS.includes(origin)) return true;
  try {
    const u = new URL(origin);
    return u.protocol === "https:" && isAllowedSiteHost(u.hostname);
  } catch {
    return false;
  }
}

export function corsHeaders(origin: string | null): Record<string, string> {
  const allow = origin && isAllowedOrigin(origin) ? origin : "https://pandoraglass.ca";
  return {
    "Access-Control-Allow-Origin": allow,
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Max-Age": "86400",
  };
}
