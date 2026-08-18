import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/product-card";
import {
  activeProducts,
  getCategoryById,
  getProductBySlug,
  whatsappUrl,
} from "@/data/catalogue";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product = getProductBySlug(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Product not found — Gauge16 Hotelwares" }, { name: "robots", content: "noindex" }],
      };
    }
    const { product } = loaderData;
    return {
      meta: [
        { title: `${product.name} — Gauge16 Hotelwares` },
        { name: "description", content: product.shortDescription },
        { property: "og:title", content: `${product.name} — Gauge16 Hotelwares` },
        { property: "og:description", content: product.shortDescription },
      ],
    };
  },
  component: ProductDetailPage,
  errorComponent: ProductDetailError,
  notFoundComponent: ProductNotFound,
});

function ProductDetailPage() {
  const { product } = Route.useLoaderData();
  const category = getCategoryById(product.categoryId);
  const related = activeProducts()
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 3);

  return (
    <>
      <div className="border-b border-border bg-surface">
        <div className="container-page py-4 text-sm text-muted-foreground">
          <Link to="/products" className="inline-flex items-center gap-1.5 hover:text-foreground">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to products
          </Link>
        </div>
      </div>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-border bg-muted shadow-card">
            <img
              src={product.images[0]}
              alt={product.name}
              width={1024}
              height={768}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images.length > 1 ? (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(1).map((src, i) => (
                <div key={src + i} className="overflow-hidden rounded-md border border-border">
                  <img
                    src={src}
                    alt={`${product.name} view ${i + 2}`}
                    loading="lazy"
                    width={1024}
                    height={768}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          {category ? (
            <Link
              to="/products"
              search={{ category: category.slug }}
              className="eyebrow hover:underline"
            >
              {category.name}
            </Link>
          ) : null}
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{product.name}</h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {product.shortDescription}
          </p>

          {product.detailedDescription ? (
            <div className="mt-8">
              <h2 className="text-base font-bold">Description</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {product.detailedDescription}
              </p>
            </div>
          ) : null}

          {product.specifications ? (
            <div className="mt-8">
              <h2 className="text-base font-bold">Details &amp; specifications</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                {product.specifications
                  .split("\n")
                  .filter(Boolean)
                  .map((line) => (
                    <li key={line} className="border-b border-border pb-1.5">
                      {line}
                    </li>
                  ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/request-a-quote" search={{ product: product.slug }}>
                Request a quote
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a
                href={whatsappUrl(`Hello Gauge16, I'd like details on ${product.name}.`)}
                target="_blank"
                rel="noreferrer noopener"
              >
                <MessageCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                WhatsApp enquiry
              </a>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Pricing is shared by quotation based on quantity and specification.
          </p>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="border-t border-border bg-surface py-14">
          <div className="container-page">
            <h2 className="text-2xl font-extrabold">Related products</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

function ProductNotFound() {
  const { slug } = Route.useParams();
  return (
    <div className="container-page py-20 text-center">
      <p className="eyebrow">Not found</p>
      <h1 className="mt-3 text-3xl font-extrabold">We couldn't find "{slug}"</h1>
      <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">
        This product may no longer be listed. Browse the full catalogue or send us your requirement.
      </p>
      <Link
        to="/products"
        className="mt-8 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        Browse products
      </Link>
    </div>
  );
}

function ProductDetailError() {
  return (
    <div className="container-page py-20 text-center">
      <h1 className="text-2xl font-bold">This product didn't load</h1>
      <p className="mt-3 text-sm text-muted-foreground">Please try again in a moment.</p>
      <Link
        to="/products"
        className="mt-8 inline-flex items-center justify-center rounded-md border border-input px-4 py-2 text-sm font-semibold hover:bg-secondary"
      >
        Back to products
      </Link>
    </div>
  );
}
