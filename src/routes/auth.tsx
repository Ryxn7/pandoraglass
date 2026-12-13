import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { TextField } from "@/components/FormField";
import { pageTitle } from "@/content/site";

// Admin sign-in only: public sign-ups are disabled in Supabase.
export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: pageTitle("Sign in") }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    navigate({ to: "/admin" });
  }

  return (
    <div className="container-page py-24 max-w-md">
      <div className="eyebrow mb-4">Admin</div>
      <h1 className="display text-3xl">Sign in</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Sign in to manage the gallery and read quote requests and messages.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          required
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          required
        />
        <button
          disabled={loading}
          className="bg-foreground text-background w-full py-3 text-sm tracking-wide hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Please wait…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
