import { createRouter, useRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

function DefaultErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-24">
      <div className="max-w-md text-center">
        <div className="eyebrow">Error</div>
        <h1 className="display text-4xl mt-3">Something went wrong</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          An unexpected error occurred. Please try again.
        </p>
        {import.meta.env.DEV && error.message && (
          <pre className="mt-4 max-h-40 overflow-auto bg-muted p-3 text-left font-mono text-xs text-destructive">
            {error.message}
          </pre>
        )}
        <div className="mt-6 flex items-center justify-center gap-6 text-sm">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="bg-foreground text-background px-5 py-2.5 hover:opacity-90"
          >
            Try again
          </button>
          <a href="/" className="border-b border-foreground pb-0.5 hover:opacity-70">
            Go home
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
