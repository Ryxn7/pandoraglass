import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";
import interLatin from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import cormorantLatin from "@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2?url";
import { SiteLayout } from "@/components/SiteLayout";
import { NotFoundPage } from "@/components/NotFoundPage";
import { site } from "@/content/site";

const description =
  "Custom glass and mirror fabrication for shower enclosures, railings, storefronts and architectural projects. Request a quote online.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: `${site.name} | Custom glass and mirrors in Toronto` },
      { name: "description", content: description },
      { property: "og:site_name", content: site.name },
      { property: "og:title", content: site.name },
      { property: "og:description", content: site.tagline },
      { property: "og:type", content: "website" },
      { name: "theme-color", content: "#eaf0ef" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      ...[interLatin, cormorantLatin].map((href) => ({
        rel: "preload",
        href,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous" as const,
      })),
      // Gallery photos are served from Supabase Storage; connect early.
      { rel: "preconnect", href: import.meta.env.VITE_SUPABASE_URL },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: () => <NotFoundPage />,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <>
      <SiteLayout />
      <Toaster
        className="toaster group"
        toastOptions={{
          classNames: {
            toast:
              "group toast group-[.toaster]:bg-white group-[.toaster]:text-ink group-[.toaster]:border-line group-[.toaster]:rounded-xl group-[.toaster]:shadow-lg group-[.toaster]:font-sans",
            description: "group-[.toast]:text-muted-foreground",
          },
        }}
      />
    </>
  );
}
