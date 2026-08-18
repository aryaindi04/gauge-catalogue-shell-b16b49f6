import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Star } from "lucide-react";
import heroImage from "@/assets/hero-hotelware.jpg";
import { ProductCard } from "@/components/site/product-card";
import { ReelCard } from "@/components/site/reel-card";
import { Button } from "@/components/ui/button";
import {
  activeCategories,
  activeReels,
  featuredProducts,
  siteSettings,
  testimonials,
} from "@/data/catalogue";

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

const valueProps = [
  {
    icon: PackageCheck,
    title: "Built for commercial use",
    body: "Products selected for daily service in hotels, banquet halls and restaurant kitchens.",
  },
  {
    icon: Ruler,
    title: "Specification on request",
    body: "Share sizes, finishes and volumes; we respond with options that match your standard.",
  },
  {
    icon: Truck,
    title: "Quote-based supply",
    body: "Pricing reflects your quantity and delivery requirement rather than fixed retail rates.",
  },
];

function HomePage() {
  const { homepage, sections } = siteSettings;
  const categories = activeCategories();
  const featured = featuredProducts();
  const activeTestimonials = testimonials.filter((t) => t.active);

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

      <section className="container-page py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {valueProps.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-lg border border-border bg-card p-6 shadow-card">
              <Icon className="h-6 w-6 text-accent" aria-hidden="true" />
              <h2 className="mt-4 text-base font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {sections.showCategories && categories.length > 0 ? (
        <section className="border-y border-border bg-surface py-14">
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

      {sections.showFeaturedProducts && featured.length > 0 ? (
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
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {sections.showTestimonials && activeTestimonials.length > 0 ? (
        <section className="border-y border-border bg-surface py-14">
          <div className="container-page">
            <p className="eyebrow">Testimonials</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">What clients say</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {activeTestimonials.slice(0, 3).map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-lg border border-border bg-card p-6 text-sm leading-relaxed shadow-card"
                >
                  <p>{t.testimonial}</p>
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
            <Button asChild size="lg" variant="outline">
              <Link to="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
