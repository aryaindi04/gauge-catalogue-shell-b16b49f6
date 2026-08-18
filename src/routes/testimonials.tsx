import { createFileRoute, Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { testimonials } from "@/data/catalogue";

export const Route = createFileRoute("/testimonials")({
  head: () => ({
    meta: [
      { title: "Client Testimonials — Gauge16 Hotelwares" },
      {
        name: "description",
        content:
          "Feedback from hospitality clients supplied by Gauge16 Hotelwares. Testimonials are published once verified.",
      },
      { property: "og:title", content: "Client Testimonials — Gauge16 Hotelwares" },
      {
        property: "og:description",
        content: "Verified feedback from hotels, restaurants and caterers we supply.",
      },
    ],
  }),
  component: TestimonialsPage,
});

function TestimonialsPage() {
  const items = testimonials.filter((t) => t.active);

  return (
    <>
      <PageHeader
        eyebrow="Testimonials"
        title="What our clients say"
        description="This page lists verified feedback from properties and businesses we supply."
      />

      <div className="container-page py-12">
        {items.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((t) => (
              <blockquote
                key={t.id}
                className="flex h-full flex-col rounded-lg border border-border bg-card p-6 shadow-card"
              >
                {typeof t.rating === "number" ? (
                  <div className="flex gap-0.5" aria-label={`${t.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < t.rating! ? "fill-accent text-accent" : "text-border"}`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                ) : null}
                <p className="mt-4 flex-1 text-sm leading-relaxed">{t.testimonial}</p>
                <footer className="mt-5 text-sm font-semibold">
                  {t.customerName}
                  {t.businessName ? (
                    <span className="block font-normal text-muted-foreground">{t.businessName}</span>
                  ) : null}
                </footer>
              </blockquote>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-10 text-center">
            <h2 className="text-base font-bold">No testimonials published yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              We only publish feedback we have permission to share. Verified client testimonials will
              appear here.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Browse products
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
