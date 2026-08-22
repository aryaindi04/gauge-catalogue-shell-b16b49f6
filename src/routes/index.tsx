import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-hotelware.jpg";
import { ProductCard } from "@/components/site/product-card";
import { ReelCard } from "@/components/site/reel-card";
import { Button } from "@/components/ui/button";
import { fetchActiveCategories, fetchFeaturedProducts } from "@/data/catalogue-db";
import { activeReels, siteSettings, testimonials } from "@/data/catalogue";
import type { Category, Product } from "@/lib/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gauge16 Hotelwares — Hotel & Restaurant Supplies (B2B)" },
      {
        name: "description",
        content:
          "Browse hotelware for hotels, resorts, restaurants and caterers: tableware, buffet equipment, linen and guest amenities. Request a quote for your requirement.",
      },
      { property: "og:title", content: "Gauge16 Hotelwares — Hotel & Restaurant Supplies" },
      {
        property: "og:description",
        content:
          "B2B hospitality supplies: tableware, buffet equipment, linen and guest amenities. Request a quote.",
      },
    ],
  }),
  component: HomePage,
});


function HomePage() {
  const { homepage, sections } = siteSettings;
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const activeTestimonials = testimonials.filter((t) => t.active);
  const reels = activeReels();

  // Build a category-name lookup for ProductCard
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchActiveCategories(), fetchFeaturedProducts()]).then(
      ([cats, feats]) => {
        if (mounted) {
          setCategories(cats);
          setFeatured(feats);
        }
      },
    );
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <section className="border-b border-border bg-surface">
        <div className="container-page grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <div className="min-w-0">
            <p className="eyebrow">{homepage.heroEyebrow}</p>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              {homepage.heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
              {homepage.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/products">
                  Browse products
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/request-a-quote">Request a quote</Link>
              </Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-lg border border-border shadow-card">
            <img
              src={heroImage}
              alt="Hotel banquet table set with porcelain plates, cutlery and glassware"
              width={1600}
              height={1008}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {sections.showTestimonials && activeTestimonials.length > 0 ? (
        <section className="border-b border-border py-14">
          <div className="container-page">
            <p className="eyebrow">Testimonials — placeholder content</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">What clients say</h2>
            <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
              The quotes below are prototype placeholders used to preview this section. They are not
              verified client testimonials and will be replaced with approved Gauge16 feedback.
            </p>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {activeTestimonials.slice(0, 3).map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-lg border border-border bg-card p-6 text-sm leading-relaxed shadow-card"
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Placeholder
                  </p>
                  <p className="mt-3">{t.testimonial}</p>
                  <footer className="mt-4 text-sm font-semibold">
                    {t.customerName}
                    {t.businessName ? (
                      <span className="block font-normal text-muted-foreground">
                        {t.businessName}
                      </span>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-b border-border bg-surface py-14">
        <div className="container-page max-w-3xl">
          <p className="eyebrow">About Gauge16</p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            A supply partner for hospitality operations
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {homepage.aboutSummary}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            We supply tableware and crockery, buffet and service equipment, linen and towels, and
            guest amenities to hotels, resorts, restaurants, banquet venues and catering businesses.
          </p>
          <Button asChild variant="outline" className="mt-7">
            <Link to="/about">Learn More About Gauge16</Link>
          </Button>
        </div>
      </section>

      {sections.showCategories ? (
        <section className="border-b border-border py-14">
          <div className="container-page">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
              <div className="min-w-0">
                <p className="eyebrow">Categories</p>
                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Browse by category</h2>
              </div>
              <Link
                to="/products"
                className="shrink-0 text-sm font-semibold hover:underline"
              >
                All products
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to="/products"
                  search={{ category: category.slug }}
                  className="group overflow-hidden rounded-lg border border-border bg-card shadow-card transition-colors hover:border-accent"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                      width={1024}
                      height={768}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-bold">{category.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {sections.showFeaturedProducts ? (
        <section className="container-page py-14">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
            <div className="min-w-0">
              <p className="eyebrow">Selected products</p>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Featured hotelware</h2>
            </div>
            <Link to="/products" className="shrink-0 text-sm font-semibold hover:underline">
              View catalogue
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} categoryName={categoryMap.get(product.categoryId)} />
            ))}
          </div>
        </section>
      ) : null}

      {reels.length > 0 ? (
        <section className="border-y border-border bg-surface py-14">
          <div className="container-page">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
              <div className="min-w-0">
                <p className="eyebrow">Instagram</p>
                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Latest Reels</h2>
              </div>
              {siteSettings.instagram ? (
                <a
                  href={siteSettings.instagram}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="shrink-0 text-sm font-semibold hover:underline"
                >
                  Follow us
                </a>
              ) : null}
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {reels.map((reel) => (
                <ReelCard key={reel.id} reel={reel} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="container-page py-16">
        <div className="rounded-lg border border-border bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Tell us what your property needs</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed opacity-90">
            Send your requirement with quantities and we'll come back with available options and a
            quotation.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link to="/request-a-quote">Request a quote</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-primary-foreground/50 bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary"
            >
              <Link to="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
