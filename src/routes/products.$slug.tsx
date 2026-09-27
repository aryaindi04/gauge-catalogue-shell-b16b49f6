import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/product-card";
import {
  fetchActiveCategories,
  fetchActiveProducts,
  fetchProductBySlug,
} from "@/data/catalogue-db";
import { useWhatsappUrl } from "@/lib/site-settings-context";
import { useResolvedImageUrls } from "@/lib/product-images";
import type { Category, Product } from "@/lib/types";
import { Reveal } from "@/components/ui/reveal";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params }) => {
    const [product, categories, allProducts] = await Promise.all([
      fetchProductBySlug(params.slug),
      fetchActiveCategories(),
      fetchActiveProducts(),
    ]);
    if (!product) throw notFound();

    const category = categories.find((c) => c.id === product.categoryId);
    const related = allProducts
      .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 3);
    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

    return { product, category, related, categoryMap };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Product not found — Velora Hospitality" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { product } = loaderData;
    return {
      meta: [
        { title: `${product.name} — Velora Hospitality` },
        { name: "description", content: product.shortDescription },
        { property: "og:title", content: `${product.name} — Velora Hospitality` },
        { property: "og:description", content: product.shortDescription },
      ],
    };
  },
  component: ProductDetailPage,
  errorComponent: ProductDetailError,
  notFoundComponent: ProductNotFound,
});

function ProductImageGallery({ images, productName }: { images: string[]; productName: string }) {
  const resolved = useResolvedImageUrls(images);
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (resolved.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-border bg-muted text-sm text-muted-foreground">
        Product image coming soon
      </div>
    );
  }

  const selectedImage = resolved[selectedIndex] ?? resolved[0];

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border border-border bg-muted shadow-card">
        <img
          src={selectedImage}
          alt={productName}
          width={1024}
          height={768}
          className="h-full w-full object-cover"
        />
      </div>
      {resolved.length > 1 ? (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {resolved.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setSelectedIndex(i)}
              aria-label={`View ${productName} image ${i + 1}`}
              className={`overflow-hidden rounded-md border-2 transition-colors ${
                i === selectedIndex
                  ? "border-primary ring-1 ring-primary/30"
                  : "border-border hover:border-accent"
              }`}
            >
              <img
                src={src}
                alt={`${productName} view ${i + 1}`}
                loading="lazy"
                width={256}
                height={192}
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ProductDetailPage() {
  const { product, category, related, categoryMap } = Route.useLoaderData();
  const whatsappUrl = useWhatsappUrl();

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
        <Reveal direction="up">
          <ProductImageGallery images={product.images} productName={product.name} />
        </Reveal>

        <div className="min-w-0">
          <Reveal direction="up" delay={0.1}>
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
          </Reveal>

          {product.detailedDescription ? (
            <Reveal direction="up" delay={0.2}>
              <div className="mt-8">
                <h2 className="text-base font-bold">Description</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {product.detailedDescription}
                </p>
              </div>
            </Reveal>
          ) : null}

          {product.specifications ? (
            <Reveal direction="up" delay={0.3}>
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
            </Reveal>
          ) : null}

          <Reveal direction="up" delay={0.4}>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="bg-[#FFC300] text-[#000814] border border-[#000814] hover:bg-[#000814] hover:text-[#FFFFFF] transition-colors duration-200 ease-out"
              >
                <Link to="/request-a-quote" search={{ product: product.slug }}>
                  Request a quote
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a
                  href={whatsappUrl(`Hello Velora, I'd like details on ${product.name}.`)}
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
          </Reveal>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="border-t border-border bg-surface py-14">
          <div className="container-page">
            <Reveal direction="up">
              <h2 className="text-2xl font-extrabold">Related products</h2>
            </Reveal>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, index) => (
                <Reveal key={p.id} direction="up" delay={0.1 + index * 0.1}>
                  <ProductCard product={p} categoryName={categoryMap.get(p.categoryId)} />
                </Reveal>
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
        className="mt-8 inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold bg-[#000814] text-white border border-[#000814] hover:bg-[#FFC300] hover:text-[#000814] transition-colors duration-200 ease-out"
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
