import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/site/page-header";
import { createEnquiry } from "@/data/catalogue-db";
import { activeProducts, getProductBySlug, siteSettings, whatsappUrl } from "@/data/catalogue";

type QuoteSearch = { product?: string | undefined };

export const Route = createFileRoute("/request-a-quote")({
  validateSearch: (search: Record<string, unknown>): QuoteSearch => ({
    product: typeof search["product"] === "string" ? (search["product"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Request a Quote — Gauge16 Hotelwares" },
      {
        name: "description",
        content:
          "Send your hotelware requirement — product, quantity and delivery details — and receive a quotation from Gauge16 Hotelwares.",
      },
      { property: "og:title", content: "Request a Quote — Gauge16 Hotelwares" },
      {
        property: "og:description",
        content: "Share your requirement and quantities to receive a B2B quotation.",
      },
    ],
  }),
  component: QuotePage,
});

function QuotePage() {
  const { product: productSlug } = Route.useSearch();
  const selected = productSlug ? getProductBySlug(productSlug) : undefined;
  const products = activeProducts();

  return (
    <>
      <PageHeader
        eyebrow="Enquiry"
        title="Request a quote"
        description="Share your requirement and we'll respond with product options, availability and pricing. Fields marked with * are required."
      />

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <form
          className="rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="customerName">Your name *</Label>
              <Input id="customerName" name="customerName" autoComplete="name" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="businessName">Business / property name</Label>
              <Input id="businessName" name="businessName" autoComplete="organization" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input id="phone" name="phone" type="tel" autoComplete="tel" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product">Product</Label>
              <Select defaultValue={selected?.slug ?? "general"}>
                <SelectTrigger id="product">
                  <SelectValue placeholder="Select a product" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General enquiry</SelectItem>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.slug}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="quantity">Approximate quantity</Label>
              <Input id="quantity" name="quantity" placeholder="e.g. 200 pieces" />
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="message">Requirement / message</Label>
              <Textarea
                id="message"
                name="message"
                rows={5}
                placeholder="Sizes, finishes, timelines or any other details"
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="mt-7 w-full sm:w-auto">
            Submit enquiry
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">
            Form submission is not connected yet — this is the layout for the enquiry step. In the
            meantime, reach us by phone or WhatsApp.
          </p>
        </form>

        <aside className="space-y-6">
          <div className="rounded-lg border border-border bg-surface p-6">
            <h2 className="text-base font-bold">Prefer to talk?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              For urgent requirements, call or message us directly.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Button asChild variant="outline">
                <a href={`tel:${siteSettings.phone.replace(/\s/g, "")}`}>
                  <Phone className="mr-2 h-4 w-4" aria-hidden="true" />
                  {siteSettings.phone}
                </a>
              </Button>
              <Button asChild variant="outline">
                <a
                  href={whatsappUrl(
                    selected
                      ? `Hello Gauge16, I'd like a quote for ${selected.name}.`
                      : "Hello Gauge16, I'd like a quote.",
                  )}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <MessageCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
              </Button>
            </div>
          </div>

          {selected ? (
            <div className="rounded-lg border border-border bg-card p-6 shadow-card">
              <p className="eyebrow">Enquiring about</p>
              <div className="mt-3 overflow-hidden rounded-md border border-border">
                <img
                  src={selected.images[0]}
                  alt={selected.name}
                  loading="lazy"
                  width={1024}
                  height={768}
                  className="h-full w-full object-cover"
                />
              </div>
              <h2 className="mt-4 text-sm font-bold">{selected.name}</h2>
              <Link
                to="/products/$slug"
                params={{ slug: selected.slug }}
                className="mt-2 inline-block text-sm font-semibold hover:underline"
              >
                View product
              </Link>
            </div>
          ) : null}
        </aside>
      </div>
    </>
  );
}
