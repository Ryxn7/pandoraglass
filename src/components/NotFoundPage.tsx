import { Link, type LinkProps } from "@tanstack/react-router";

/** Shared "not found" screen for the site and for unknown glass/service/collection slugs. */
export function NotFoundPage({
  title = "Page not found",
  message = "The link may be old, or the page has moved.",
  backTo = "/",
  backLabel = "Go to the home page",
}: {
  title?: string;
  message?: string;
  backTo?: LinkProps["to"];
  backLabel?: string;
}) {
  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-24">
      <div className="pane max-w-lg px-8 py-12 text-center md:px-12">
        <h1 className="display display-md">{title}</h1>
        <p className="mt-3 text-steel">{message}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to={backTo} className="btn btn-primary">
            {backLabel}
          </Link>
          <Link to="/contact" className="btn btn-secondary">
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
