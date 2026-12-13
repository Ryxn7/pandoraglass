// Server-side Cloudflare Turnstile verification. Fails closed on any error.
import { isAllowedSiteHost } from "./cors.ts";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstile(
  token: unknown,
  expectedAction: string,
  req: Request,
): Promise<boolean> {
  const secret = Deno.env.get("TURNSTILE_SECRET");
  if (!secret) {
    console.error("TURNSTILE_SECRET is not configured");
    return false;
  }
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) return false;

  const body = new URLSearchParams({ secret, response: token });
  const ip =
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (ip) body.set("remoteip", ip);

  try {
    const res = await fetch(SITEVERIFY, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`siteverify ${res.status}`);
    const result = await res.json();
    const ok =
      result.success === true &&
      result.action === expectedAction &&
      isAllowedSiteHost(result.hostname);
    if (!ok) {
      console.warn("turnstile rejected", {
        success: result.success,
        action: result.action,
        hostname: result.hostname,
        errors: result["error-codes"],
      });
    }
    return ok;
  } catch (err) {
    console.error("turnstile siteverify failed", err);
    return false;
  }
}
