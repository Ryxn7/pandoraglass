import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — Pandora Glass Inc." }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    if (mode === "sign-up") {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: window.location.origin + "/admin" },
      });
      setLoading(false);
      if (error) return toast.error(error.message);
      toast.success("Account created. Check your inbox to confirm.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) return toast.error(error.message);
      navigate({ to: "/admin" });
    }
  }

  return (
    <div className="container-page py-24 max-w-md">
      <div className="eyebrow mb-4">Admin</div>
      <h1 className="display text-3xl">{mode === "sign-in" ? "Sign in" : "Create account"}</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Admin access is required to manage products, gallery and orders.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <label className="block">
          <span className="eyebrow block mb-2">Email *</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm" />
        </label>
        <label className="block">
          <span className="eyebrow block mb-2">Password *</span>
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm" />
        </label>
        <button disabled={loading} className="bg-foreground text-background w-full py-3 text-sm tracking-wide hover:opacity-90 disabled:opacity-50">
          {loading ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Sign up"}
        </button>
      </form>
      <button onClick={() => setMode((m) => m === "sign-in" ? "sign-up" : "sign-in")}
        className="mt-6 text-xs text-muted-foreground hover:text-foreground">
        {mode === "sign-in" ? "Don't have an account? Create one" : "Already have an account? Sign in"}
      </button>
    </div>
  );
}
