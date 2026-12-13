import { createRouter, useRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

function DefaultErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-24">
      <div className="pane max-w-lg px-8 py-12 text-center md:px-12">
        <h1 className="display display-md">This page didn't load</h1>
        <p className="mt-3 text-steel">
          Something went wrong on our side. Try again, or call us if it keeps happening.
        </p>
        {import.meta.env.DEV && error.message && (
          <pre className="mt-4 max-h-40 overflow-auto rounded-lg bg-mist p-3 text-left font-mono text-xs text-destructive">
            {error.message}
          </pre>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn btn-primary"
          >
            Try again
          </button>
          <a href="/" className="btn btn-secondary">
            Go to the home page
          </a>
        </div>
      </div>
    </div>
  );
}

export const getRouter = () =>
  createRouter({
    routeTree,
    scrollRestoration: true,
    // Start loading a page's code and data when a link is hovered or focused.
    defaultPreload: "intent",
    defaultErrorComponent: DefaultErrorComponent,
  });
