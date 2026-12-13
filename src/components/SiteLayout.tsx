import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { site } from "@/content/site";
import { Caustics } from "@/components/Caustics";
import { Logo } from "@/components/Logo";

const NAV = [
  { to: "/gallery", label: "Our work" },
  { to: "/products", label: "Glass" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteLayout() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isAdmin = pathname.startsWith("/admin");

  return (
    <div className="flex min-h-screen flex-col">
      {!isAdmin && <Caustics />}
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 px-2 pt-2 sm:px-3">
        <div
          className={`container-page flex h-16 items-center justify-between rounded-2xl transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
            scrolled || open
              ? "bg-white/75 shadow-[0_10px_30px_-18px_rgb(14_42_44/0.35),inset_0_0_0_1px_rgb(14_42_44/0.06)] backdrop-blur-xl"
              : ""
          }`}
        >
          <Link to="/" aria-label={`${site.name} home`} className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-lg px-3 py-2 text-[0.95rem] text-ink/70 transition-colors hover:bg-mist/60 hover:text-ink"
                activeProps={{ className: "!text-ink font-medium" }}
              >
                {n.label}
              </Link>
            ))}
            <Link to="/quote" className="btn btn-primary ml-3 min-h-10 px-4 text-[0.95rem]">
              Get a quote
            </Link>
          </nav>

          <button
            className="-mr-2 rounded-lg p-2 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <nav
            id="mobile-menu"
            aria-label="Main"
            className="animate-fade-in container-page mt-2 rounded-2xl bg-white/90 py-4 shadow-[0_20px_40px_-20px_rgb(14_42_44/0.35)] backdrop-blur-xl md:hidden"
          >
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="display block py-3 text-3xl"
                activeProps={{ className: "text-edge" }}
              >
                {n.label}
              </Link>
            ))}
            <Link to="/quote" className="btn btn-primary mt-4 w-full">
              Get a quote
            </Link>
          </nav>
        )}
      </header>

      <main id="main" key={pathname} className="animate-fade-in flex-1">
        <Outlet />
      </main>

      {!isAdmin && <Footer />}
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-28 bg-ink text-white md:mt-36">
      <div className="container-page grid gap-14 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <p className="display display-md">
            Have a measurement?
            <br />
            Send it over.
          </p>
          <p className="mt-4 max-w-md text-white/70">
            We reply within one business day with questions, a price, or a time to come and measure.
          </p>
          <Link to="/quote" className="btn btn-primary mt-8">
            Get a quote
          </Link>
        </div>

        <div className="flex flex-wrap gap-x-14 gap-y-10 md:col-span-7 md:justify-end">
          <div className="max-w-[15rem]">
            <h2 className="text-sm font-medium text-white/60">Visit</h2>
            <address className="mt-3 not-italic leading-relaxed">
              {site.address.street}
              <br />
              {site.address.city}
            </address>
            <p className="mt-2 text-white/70">{site.hours}</p>
            <a
              href={site.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block text-edge-light underline decoration-edge-light/40 underline-offset-4 hover:decoration-edge-light"
            >
              Open in Maps
            </a>
          </div>
          <div>
            <h2 className="text-sm font-medium text-white/60">Talk to us</h2>
            <ul className="mt-3 space-y-1.5">
              <li>
                <a href={site.phoneHref} className="hover:text-edge-light">
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="break-words hover:text-edge-light">
                  {site.email}
                </a>
              </li>
            </ul>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-sm font-medium text-white/60">Explore</h2>
            <ul className="mt-3 space-y-1.5">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="hover:text-edge-light">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col justify-between gap-2 py-6 text-sm text-white/50 sm:flex-row">
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <Link to="/auth" className="hover:text-white">
            Staff sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
