import { useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { TurnstileHandle } from "@/components/Turnstile";

type Messages = { success: string; failure: string };

/**
 * Sends a public form to one of the Supabase edge functions, gated by Turnstile.
 * Spread `turnstile` onto <Turnstile>; `submit` resolves true when the message was accepted.
 */
export function useProtectedSubmit(fn: "submit-quote" | "submit-contact", messages: Messages) {
  const [submitting, setSubmitting] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const widget = useRef<TurnstileHandle>(null);

  async function submit(fields: Record<string, string>): Promise<boolean> {
    if (!token) {
      toast.error("Please complete the verification first.");
      return false;
    }
    setSubmitting(true);
    try {
      // Optional fields left blank are stored as NULL rather than "".
      const body = Object.fromEntries(
        Object.entries(fields).map(([k, v]) => [k, v.trim() || null]),
      );
      const { data, error } = await supabase.functions.invoke(fn, {
        body: { ...body, turnstile_token: token },
      });
      if (error || !data?.ok) throw error ?? new Error("rejected");
      toast.success(messages.success);
      return true;
    } catch {
      toast.error(messages.failure);
      return false;
    } finally {
      setSubmitting(false);
      widget.current?.reset(); // tokens are single-use
    }
  }

  return {
    submit,
    submitting,
    canSubmit: token !== null && !submitting,
    turnstile: { ref: widget, onToken: setToken },
  };
}
