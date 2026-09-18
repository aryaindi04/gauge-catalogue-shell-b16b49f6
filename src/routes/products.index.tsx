import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/site/page-header";
import { ProductCard } from "@/components/site/product-card";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { Category, Product } from "@/lib/types";
import { calculateRelevanceScore, SEARCH_THRESHOLD } from "@/lib/search";
import { Reveal } from "@/components/ui/reveal";

type ProductSearch = { q?: string | undefined; category?: string | undefined };
type DbProduct = Tables<"products">;
type DbCategory = Tables<"categories">;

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

function mapCategory(category: DbCategory): Category {
  return {
    id: category.id,
    slug: category.slug,
    name: category.name,
    image: category.image_url ?? "",
    active: category.active,
  };
}

function mapProduct(product: DbProduct): Product {
  return {
    id: product.id,
    slug: product.slug ?? product.id,
    name: product.name,
    categoryId: product.category_id ?? "",
    shortDescription: product.short_description,
    ...(product.detailed_description ? { detailedDescription: product.detailed_description } : {}),
    images: product.images || [],
    ...(product.specifications ? { specifications: product.specifications } : {}),
    featured: product.featured,
    active: product.active,
  };
}

function ProductsPage() {
  const { q, category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [dbProducts, setDbProducts] = useState<DbProduct[]>([]);
  const [dbCategories, setDbCategories] = useState<DbCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadCatalogue() {
      setLoading(true);
      setLoadError(null);

      const [
        { data: productData, error: productError },
        { data: categoryData, error: categoryError },
      ] = await Promise.all([
        supabase
          .from("products")
          .select("*")
          .eq("active", true)
          .order("created_at", { ascending: false }),
        supabase.from("categories").select("*").eq("active", true).order("name"),
      ]);

      if (!mounted) return;

      if (productError || categoryError) {
        setLoadError("We couldn't load the catalogue right now. Please try again.");
        setDbProducts([]);
        setDbCategories([]);
      } else {
        const order = ["hotelware", "dinnerware", "serveware", "kitchenware"];
        const sortedCats = (categoryData ?? []).sort((a, b) => {
          const ai = order.indexOf(a.slug);
          const bi = order.indexOf(b.slug);
          return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
        });
        setDbProducts(productData ?? []);
        setDbCategories(sortedCats);
      }

      setLoading(false);
    }

    loadCatalogue();
    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(() => dbCategories.map(mapCategory), [dbCategories]);

  const results = useMemo(() => {
    const selectedCategory = categories.find((item) => item.slug === category);
    const query = (q ?? "").trim();

    const pool = dbProducts.map(mapProduct).filter((product) => {
      const matchesCategory = !selectedCategory || product.categoryId === selectedCategory.id;
      return matchesCategory;
    });

    // No search query — return everything matching the category
    if (!query) return pool;

    // Score and rank by relevance
    const scored = pool
      .map((product) => {
        const productCategory = dbCategories.find((item) => item.id === product.categoryId);
        const score = calculateRelevanceScore(query, [
          { value: product.name, weight: 1.5 },
          { value: productCategory?.name ?? "", weight: 1.2 },
          { value: product.shortDescription, weight: 1.0 },
          { value: product.detailedDescription ?? "", weight: 0.7 },
        ]);
        return { product, score };
      })
      .filter((entry) => entry.score >= SEARCH_THRESHOLD)
      .sort((a, b) => b.score - a.score);

    return scored.map((entry) => entry.product);
  }, [category, q, dbCategories, dbProducts, categories]);

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Browse our hospitality range by category or search for a specific item. Every product is supplied on a quotation basis."
      />

      <div className="container-page py-10">
        <Reveal direction="up">
          <div className="grid gap-4 lg:grid-cols-[1fr_2fr] lg:items-start">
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
        </Reveal>

        <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
          {loading
            ? "Loading products…"
            : `${results.length} ${results.length === 1 ? "product" : "products"}`}
        </p>

        {loadError ? (
          <div className="mt-6 rounded-lg border border-dashed border-border p-10 text-center">
            <h2 className="text-base font-bold">Catalogue unavailable</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{loadError}</p>
          </div>
        ) : loading ? (
          <div className="mt-6 rounded-lg border border-dashed border-border p-10 text-center">
            <p className="text-sm text-muted-foreground">Loading the latest catalogue…</p>
          </div>
        ) : results.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((product, index) => {
              const productCategory = dbCategories.find((item) => item.id === product.categoryId);
              return (
                <Reveal key={product.id} direction="up" delay={0.1 + (index % 6) * 0.1}>
                  <ProductCard
                    product={product}
                    categoryName={productCategory?.name}
                    fallbackImage={productCategory?.image_url ?? undefined}
                  />
                </Reveal>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed border-border p-10 text-center">
            <h2 className="text-base font-bold">
              {dbProducts.length === 0 ? "No products yet" : "No products matched your search"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {dbProducts.length === 0
                ? "Our catalogue is being updated. Please check back soon or send us your requirement."
                : "Try a different keyword or category. If you need something not listed here, send us your requirement and we'll check availability."}
            </p>
            <Link
              to="/request-a-quote"
              className="mt-6 inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold bg-[#FFC300] text-[#000814] border border-[#000814] hover:bg-[#000814] hover:text-[#FFFFFF] transition-colors duration-200 ease-out"
            >
              Request a quote
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
