// Which sites may call these functions, and which page hostnames Turnstile may vouch for.

// Production hostnames. Extra ones (e.g. the Vercel production URL) can be added
// without a code change via the EXTRA_ALLOWED_HOSTS secret (comma-separated).
const PROD_HOSTS = ["pandoraglass.ca", "www.pandoraglass.ca"];

// Vercel deployments of this project in the ryxn7s-projects team:
// pandoraglass-<hash>-ryxn7s-projects.vercel.app and
// pandoraglass-git-<branch>-ryxn7s-projects.vercel.app
const VERCEL_PREVIEW = /^pandoraglass-[a-z0-9-]+-ryxn7s-projects\.vercel\.app$/;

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
  return PROD_HOSTS.includes(h) || extraHosts().includes(h) || VERCEL_PREVIEW.test(h);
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
