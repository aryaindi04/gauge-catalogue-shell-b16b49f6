import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/site/page-header";
import { ProductCard } from "@/components/site/product-card";
import { activeCategories, searchProducts } from "@/data/catalogue";

type ProductSearch = { q?: string | undefined; category?: string | undefined };

export const Route = createFileRoute("/products/")({
  validateSearch: (search: Record<string, unknown>): ProductSearch => ({
    q: typeof search["q"] === "string" && search["q"] ? (search["q"] as string) : undefined,
    category:
      typeof search["category"] === "string" && search["category"]
        ? (search["category"] as string)
        : undefined,
  }),

  head: () => ({
    meta: [
      { title: "Products — Gauge16 Hotelwares Catalogue" },
      {
        name: "description",
        content:
          "Search the Gauge16 hotelware catalogue: tableware and crockery, buffet and service equipment, linen and towels, and guest amenities.",
      },
      { property: "og:title", content: "Products — Gauge16 Hotelwares Catalogue" },
      {
        property: "og:description",
        content: "Search hotelware by category and request a quote for your requirement.",
      },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const { q, category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const categories = activeCategories();
  const results = searchProducts(q ?? "", category);

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Browse our hospitality range by category or search for a specific item. Every product is supplied on a quotation basis."
      />

      <div className="container-page py-10">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <label className="relative block min-w-0">
            <span className="sr-only">Search products</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={q ?? ""}
              placeholder="Search products, e.g. plates, chafing dish, towels"
              className="pl-9"
              onChange={(e) =>
                navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, q: e.target.value || undefined }),
                  replace: true,
                })
              }
            />
          </label>

          <nav aria-label="Categories" className="flex flex-wrap gap-2">
            <Link
              to="/products"
              search={(prev) => ({ ...prev, category: undefined })}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                category
                  ? "border-border text-muted-foreground hover:text-foreground"
                  : "border-primary bg-primary text-primary-foreground"
              }`}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                to="/products"
                search={(prev) => ({ ...prev, category: c.slug })}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  category === c.slug
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </nav>
        </div>

        <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
          {results.length} {results.length === 1 ? "product" : "products"}
        </p>

        {results.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed border-border p-10 text-center">
            <h2 className="text-base font-bold">No products matched your search</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Try a different keyword or category. If you need something not listed here, send us
              your requirement and we'll check availability.
            </p>
            <Link
              to="/request-a-quote"
              className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Request a quote
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
