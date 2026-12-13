import { createFileRoute, Link } from "@tanstack/react-router";
import { GlassSwatch } from "@/components/GlassSwatch";
import { pageTitle } from "@/content/site";
import { isNeed, NEEDS, products, type Need } from "@/content/products";

const description =
  "Clear, low-iron, tinted, patterned, laminated and tempered glass, cut and finished in our North York shop.";

export const Route = createFileRoute("/products")({
  validateSearch: (search: Record<string, unknown>): { need?: Need } =>
    isNeed(search.need) ? { need: search.need } : {},
  head: () => ({
    meta: [
      { title: pageTitle("Glass") },
      { name: "description", content: description },
      { property: "og:title", content: pageTitle("Glass") },
      { property: "og:description", content: description },
    ],
  }),
  component: ProductsIndex,
});

function ProductsIndex() {
  const { need } = Route.useSearch();
  const matches = (goodFor: readonly Need[]) => !need || goodFor.includes(need);
  const count = products.filter((p) => matches(p.goodFor)).length;
  // good fits first, so they aren't below the fold on a phone
  const ordered = [...products].sort(
    (a, b) => Number(matches(b.goodFor)) - Number(matches(a.goodFor)),
  );
  const needLabel = NEEDS.find((n) => n.id === need)?.label.toLowerCase();

  return (
    <div className="container-page pt-14 md:pt-20">
      <header className="grid gap-6 md:grid-cols-12">
        <h1 className="display display-xl md:col-span-7">The glass we work with</h1>
        <p className="lede md:col-span-5 md:self-end">
          Six types, all cut, finished and tempered in our shop. Choose what you need it to do and
          we'll show you which fit.
        </p>
      </header>

      <div className="mt-12 md:mt-16">
        <p id="need-label" className="font-medium">
          What do you need it to do?
        </p>
        <div
          role="group"
          aria-labelledby="need-label"
          className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0"
        >
          <NeedChip active={!need} search={{}}>
            Show all
          </NeedChip>
          {NEEDS.map((n) => (
            <NeedChip key={n.id} active={need === n.id} search={{ need: n.id }}>
              {n.label}
            </NeedChip>
          ))}
        </div>
        <p className="mt-4 text-steel" aria-live="polite">
          {need
            ? `${count} of ${products.length} types are a good fit for ${needLabel}.`
            : "Hover a sample to see how it catches the light."}
        </p>
      </div>

      <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {ordered.map((p) => {
          const fit = matches(p.goodFor);
          return (
            <li
              key={p.slug}
              className={`transition-[opacity,filter] duration-500 ease-[var(--ease-glass)] ${
                fit ? "" : "opacity-35 grayscale"
              }`}
            >
              <Link to="/products/$slug" params={{ slug: p.slug }} className="group block">
                <GlassSwatch slug={p.slug} className="aspect-[4/3]" />
                <h2 className="display mt-5 text-[1.75rem] group-hover:text-edge">{p.name}</h2>
                <p className="mt-2 text-steel">{p.tagline}</p>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="pane mt-20 flex flex-col items-start gap-6 px-6 py-10 md:mt-28 md:flex-row md:items-center md:justify-between md:px-12">
        <div>
          <p className="display text-[1.75rem] md:text-3xl">Not sure which one?</p>
          <p className="mt-2 text-steel">
            Tell us about the job and we'll recommend the glass and thickness.
          </p>
        </div>
        <Link to="/quote" search={{ type: "Custom glass" }} className="btn btn-primary">
          Ask for a recommendation
        </Link>
      </div>
    </div>
  );
}

function NeedChip({
  active,
  search,
  children,
}: {
  active: boolean;
  search: { need?: Need };
  children: React.ReactNode;
}) {
  return (
    <Link
      to="/products"
      search={search}
      replace
      resetScroll={false}
      aria-current={active ? "true" : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 font-medium transition-[background-color,border-color,color] duration-200 ${
        active ? "border-edge bg-edge text-white" : "border-line bg-white hover:border-edge"
      }`}
    >
      {children}
    </Link>
  );
}
