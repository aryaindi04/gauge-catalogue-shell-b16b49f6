import { Link } from "@tanstack/react-router";
import { getCategoryById } from "@/data/catalogue";
import { useResolvedImageUrls } from "@/lib/product-images";
import type { Product } from "@/lib/types";

export function ProductCard({
  product,
  categoryName,
  fallbackImage,
}: {
  product: Product;
  categoryName?: string | undefined;
  fallbackImage?: string | undefined;
}) {
  const staticCategory = getCategoryById(product.categoryId);
  const displayCategory = categoryName ?? staticCategory?.name;
  const primary = product.images[0];
  const resolved = useResolvedImageUrls(primary ? [primary] : []);
  const image = resolved[0] || fallbackImage;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-card transition-colors hover:border-accent">
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="block aspect-[4/3] overflow-hidden bg-muted"
      >
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            width={1024}
            height={768}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-muted-foreground">
            Product image coming soon
          </div>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        {displayCategory ? <p className="eyebrow">{displayCategory}</p> : null}
        <h3 className="mt-2 text-base font-bold leading-snug">
          <Link to="/products/$slug" params={{ slug: product.slug }} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {product.shortDescription}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-sm font-semibold">
          <Link to="/products/$slug" params={{ slug: product.slug }} className="text-foreground hover:underline">
            View details
          </Link>
          <Link
            to="/request-a-quote"
            search={{ product: product.slug }}
            className="text-muted-foreground hover:text-foreground"
          >
            Request quote
          </Link>
        </div>
      </div>
    </article>
  );
}
