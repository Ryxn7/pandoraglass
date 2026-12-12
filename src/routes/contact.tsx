import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Turnstile, type TurnstileHandle } from "@/components/Turnstile";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Pandora Glass Inc." },
      { name: "description", content: "Get in touch with Pandora Glass Inc. for custom glass, mirrors, hardware and installation." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const update = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const [token, setToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) { toast.error("Please complete the verification first."); return; }
    setSubmitting(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("submit-contact", {
        body: { ...form, phone: form.phone || null, turnstile_token: token },
      });
      if (error || !res?.ok) { toast.error("Could not send. Try again."); return; }
      toast.success("Message sent. Check your email for confirmation.");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch {
      toast.error("Could not send. Check your inputs and try again.");
    } finally {
      setSubmitting(false);
      turnstile.current?.reset(); // tokens are single-use
    }
  }

  return (
    <div className="container-page py-16 md:py-24 max-w-5xl grid md:grid-cols-12 gap-12">
      <div className="md:col-span-5">
        <div className="eyebrow mb-4">Contact</div>
        <h1 className="display text-4xl md:text-5xl leading-[1.05]">Let's talk.</h1>
        <div className="hairline my-8" />
        <dl className="space-y-5 text-sm">
          <div>
            <dt className="eyebrow mb-1">Email</dt>
            <dd>​pandoraglassinc@gmail.com</dd>
          </div>
          <div>
            <dt className="eyebrow mb-1">Phone</dt>
            <dd>(416) 804-7306</dd>
          </div>
          <div>
            <dt className="eyebrow mb-1">Showroom</dt>
            <dd>42 Lepage Court<br />North York, ON</dd>
          </div>
          <div>
            <dt className="eyebrow mb-1">Hours</dt>
            <dd>Mon – Fri · 9am – 5pm</dd>
          </div>
        </dl>
      </div>

      <form onSubmit={submit} className="md:col-span-7 space-y-6">
        <F label="Full name" value={form.name} onChange={(v) => update("name", v)} required />
        <div className="grid sm:grid-cols-2 gap-6">
          <F label="Email" type="email" value={form.email} onChange={(v) => update("email", v)} required />
          <F label="Phone" value={form.phone} onChange={(v) => update("phone", v)} />
        </div>
        <F label="Message" value={form.message} onChange={(v) => update("message", v)} required textarea />
        <Turnstile ref={turnstile} action="contact" onToken={setToken} />
        <button disabled={submitting || !token} className="bg-foreground text-background px-8 py-3 text-sm tracking-wide hover:opacity-90 disabled:opacity-50">
          {submitting ? "Sending…" : "Send message"}
        </button>
      </form>
    </div>
  );
}

function F({ label, value, onChange, type = "text", required, textarea, placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; textarea?: boolean; placeholder?: string }) {
  return (
    <label className="block">
      <span className="eyebrow block mb-2">{label}{required && " *"}</span>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} required={required} rows={5}
          className="w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm" />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required}
          className="w-full bg-transparent border-b border-hairline focus:border-foreground outline-none py-2 text-sm" />
      )}
    </label>
  );
}
