import { Link, type LinkProps } from "@tanstack/react-router";

/** Shared "not found" screen for the site and for unknown product/service/collection slugs. */
export function NotFoundPage({
  title = "Page not found",
  message,
  backTo = "/",
  backLabel = "Return home",
}: {
  title?: string;
  message?: string;
  backTo?: LinkProps["to"];
  backLabel?: string;
}) {
  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-24">
      <div className="max-w-md text-center">
        <div className="eyebrow">404</div>
        <h1 className="display text-4xl mt-3">{title}</h1>
        {message && <p className="mt-3 text-sm text-muted-foreground">{message}</p>}
        <Link
          to={backTo}
          className="inline-block mt-6 text-sm border-b border-foreground pb-0.5 hover:opacity-70"
        >
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
