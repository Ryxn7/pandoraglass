import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const nav = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/services", label: "Services" },
  { to: "/gallery", label: "Gallery" },
  { to: "/quote", label: "Quote" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteLayout() {
  const [open, setOpen] = useState(false);
  const { location } = useRouterState();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 bg-background/85 backdrop-blur border-b border-hairline">
        <div className="container-page flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="display text-xl tracking-tight">Pandora Glass Inc.</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="text-sm tracking-wide text-foreground/70 hover:text-foreground transition-colors"
                activeProps={{ className: "text-foreground font-medium" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="md:hidden border-t border-hairline">
            <nav className="container-page py-4 flex flex-col gap-3">
              {nav.map((n) => (
                <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="text-sm py-1">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main key={location.pathname} className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-hairline mt-24">
        <div className="container-page py-12 grid md:grid-cols-3 gap-10">
          <div>
            <div className="display text-xl">Pandora Glass Inc.</div>
            <p className="text-sm text-muted-foreground mt-2 max-w-xs">
              Custom glass and mirrors for showers, railings and architectural projects.
            </p>
          </div>
          <div>
            <div className="eyebrow mb-3">Explore</div>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products" className="hover:underline">Products</Link></li>
              <li><Link to="/services" className="hover:underline">Services</Link></li>
              <li><Link to="/gallery" className="hover:underline">Gallery</Link></li>
              <li><Link to="/quote" className="hover:underline">Request a Quote</Link></li>
            </ul>
          </div>
          <div>
            <div className="eyebrow mb-3">CONTACT</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="whitespace-pre-line">​pandoraglassinc@gmail.com</li>
              <li>(416) 804-7306</li>
              <li>Mon – Fri · 9am – 5pm</li>
              <li>42 Lepage Court, North York, ON</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-hairline">
          <div className="container-page py-5 flex flex-col md:flex-row gap-2 items-center justify-between text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} Pandora Glass Inc. All rights reserved.</span>
            <Link to="/auth" className="hover:underline">Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
