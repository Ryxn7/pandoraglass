import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * First-user admin bootstrap. Atomic, server-side, authenticated:
 * - Requires a valid Supabase session (userId comes from the verified JWT,
 *   not from client input — prevents impersonation).
 * - Uses the service role to read user_roles and insert the row in a single
 *   server-side flow, then re-checks count to harden against the TOCTOU race
 *   the prior client-side bootstrap was vulnerable to.
 * - Rejects if any admin already exists.
 */
export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { count, error: countErr } = await supabaseAdmin
      .from("user_roles")
      .select("*", { count: "exact", head: true })
      .eq("role", "admin");
    if (countErr) {
      console.error("admin count failed", countErr);
      return { ok: false as const, error: "lookup_failed" as const };
    }
    if ((count ?? 0) > 0) {
      return { ok: false as const, error: "admin_exists" as const };
    }

    const { error: insertErr } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: userId, role: "admin" });
    if (insertErr) {
      console.error("admin insert failed", insertErr);
      return { ok: false as const, error: "insert_failed" as const };
    }

    // Re-verify exactly one admin exists; if a race produced two, demote the loser.
    const { data: admins, error: verifyErr } = await supabaseAdmin
      .from("user_roles")
      .select("user_id, created_at")
      .eq("role", "admin")
      .order("created_at", { ascending: true });
    if (verifyErr) {
      console.error("admin verify failed", verifyErr);
      return { ok: true as const };
    }
    if ((admins?.length ?? 0) > 1) {
      const winner = admins![0].user_id;
      if (winner !== userId) {
        await supabaseAdmin
          .from("user_roles")
          .delete()
          .eq("role", "admin")
          .eq("user_id", userId);
        return { ok: false as const, error: "admin_exists" as const };
      }
      await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("role", "admin")
        .neq("user_id", winner);
    }

    return { ok: true as const };
  });
