import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Star } from "lucide-react";
import heroImage from "@/assets/hero-hotelware.jpg";
import { ProductCard } from "@/components/site/product-card";
import { ReelCard } from "@/components/site/reel-card";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from "@/components/ui/carousel";
import { fetchActiveCategories, fetchActiveProducts, fetchAllTestimonials } from "@/data/catalogue-db";
import { activeReels } from "@/data/catalogue";
import { useSiteSettings } from "@/lib/site-settings-context";
import type { Category, Product, Testimonial } from "@/lib/types";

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


function StarRating({ rating }: { rating?: number }) {
  const stars = Math.max(0, Math.min(5, Math.round(rating ?? 0)));
  return (
    <div className="flex gap-0.5" aria-label={`${stars} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < stars ? "fill-accent text-accent" : "fill-none text-border"}`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}


function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideCount, setSlideCount] = useState(0);

  const count = testimonials.length;

  let containerClass = "w-full";
  let itemClass = "basis-full sm:basis-1/2 lg:basis-1/3";

  if (count === 1) {
    containerClass = "max-w-md mx-auto";
    itemClass = "basis-full";
  } else if (count === 2) {
    containerClass = "max-w-3xl mx-auto";
    itemClass = "basis-full sm:basis-1/2";
  }

  const onSelect = useCallback(() => {
    if (!api) return;
    setCurrentIndex(api.selectedScrollSnap());
    setSlideCount(api.scrollSnapList().length);
  }, [api]);

  useEffect(() => {
    if (!api) return;
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api, onSelect]);

  return (
    <div className={`relative ${containerClass} sm:px-14`}>
      <Carousel
        setApi={setApi}
        opts={{ align: "start", loop: false }}
        className="w-full"
      >
        <CarouselContent className="-ml-4 md:-ml-6">
          {testimonials.map((t) => (
            <CarouselItem
              key={t.id}
              className={`pl-4 md:pl-6 ${itemClass}`}
            >
              <blockquote className="flex h-full flex-col rounded-lg border border-border bg-card p-6 shadow-card transition-shadow hover:shadow-lg">
                {t.rating != null && (
                  <div className="mb-4">
                    <StarRating rating={t.rating} />
                  </div>
                )}
                <p className="flex-1 text-sm leading-relaxed text-foreground">
                  &ldquo;{t.testimonial}&rdquo;
                </p>
                <footer className="mt-5 border-t border-border pt-4">
                  <p className="text-sm font-semibold">{t.customerName}</p>
                  {t.businessName && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t.businessName}
                    </p>
                  )}
                </footer>
              </blockquote>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2 sm:-left-10 lg:-left-12 inline-flex" />
        <CarouselNext className="right-2 sm:-right-10 lg:-right-12 inline-flex" />
      </Carousel>

      {/* Pagination dots */}
      {slideCount > 1 && (
        <div className="mt-6 flex justify-center gap-2" aria-label="Carousel pagination">
          {Array.from({ length: slideCount }, (_, i) => (
            <button
              key={i}
              type="button"
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentIndex
                  ? "w-6 bg-primary"
                  : "w-2 bg-border hover:bg-muted-foreground/40"
              }`}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => api?.scrollTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}


function HomePage() {
  const siteSettings = useSiteSettings();
  const { homepage, sections } = siteSettings;
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [featuredTestimonials, setFeaturedTestimonials] = useState<Testimonial[]>([]);
  const reels = activeReels();

  // Build a category-name lookup for ProductCard
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchActiveCategories(), fetchActiveProducts(), fetchAllTestimonials()]).then(
      ([cats, prods, tests]) => {
        if (mounted) {
          setCategories(cats);
          setRecentProducts(prods.slice(0, 4));
          setFeaturedTestimonials(tests);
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

      {sections.showTestimonials && featuredTestimonials.length > 0 ? (
        <section className="border-b border-border py-14">
          <div className="container-page">
            <p className="eyebrow">Testimonials</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">What clients say</h2>
            <div className="mt-8">
              <TestimonialCarousel testimonials={featuredTestimonials} />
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

      {sections.showFeaturedProducts && recentProducts.length > 0 ? (
        <section className="container-page py-14">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
            <div className="min-w-0">
              <p className="eyebrow">Our collection</p>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Explore our products</h2>
            </div>
            <Link to="/products" className="shrink-0 text-sm font-semibold hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentProducts.map((product) => (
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
