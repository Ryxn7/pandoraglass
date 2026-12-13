import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";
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
      { title: `${site.name} — Custom Glass & Mirror Fabrication` },
      { name: "description", content: description },
      { property: "og:site_name", content: site.name },
      { property: "og:title", content: site.name },
      { property: "og:description", content: site.tagline },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Inter:wght@300;400;500;600&display=swap",
      },
      // Gallery photos are served from Supabase Storage; connect early.
      { rel: "preconnect", href: import.meta.env.VITE_SUPABASE_URL },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: () => (
    <NotFoundPage message="The page you're looking for doesn't exist or has been moved." />
  ),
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
              "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
            description: "group-[.toast]:text-muted-foreground",
          },
        }}
      />
    </>
  );
}
