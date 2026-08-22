import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";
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
import { createEnquiry, fetchActiveProducts, fetchProductBySlug } from "@/data/catalogue-db";
import { siteSettings, whatsappUrl } from "@/data/catalogue";
import type { Product } from "@/lib/types";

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
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | undefined>(undefined);

  const [productValue, setProductValue] = useState(productSlug ?? "general");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchActiveProducts().then((all) => {
      if (!mounted) return;
      setProducts(all);
      if (productSlug) {
        const found = all.find((p) => p.slug === productSlug);
        if (found) {
          setSelected(found);
          setProductValue(found.slug);
        }
      }
    });
    return () => {
      mounted = false;
    };
  }, [productSlug]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const get = (key: string) => String(values.get(key) ?? "").trim();

    setSubmitting(true);
    setStatus(null);

    try {
      await createEnquiry({
        customerName: get("customerName"),
        businessName: get("businessName"),
        phone: get("phone"),
        email: get("email"),
        ...(productValue !== "general" ? { productSlug: productValue } : {}),
        quantity: get("quantity"),
        requirement: get("message"),
      });
      form.reset();
      setProductValue("general");
      setStatus({
        kind: "success",
        message: "Thank you — your enquiry has been received. We'll get back to you shortly.",
      });
    } catch (error) {
      setStatus({
        kind: "error",
        message:
          error instanceof Error
            ? `We couldn't submit your enquiry: ${error.message}. Please try again or reach us by phone or WhatsApp.`
            : "We couldn't submit your enquiry. Please try again or reach us by phone or WhatsApp.",
      });
    } finally {
      setSubmitting(false);
    }
  }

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
          onSubmit={handleSubmit}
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
              <Label htmlFor="email">Email *</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product">Product</Label>
              <Select value={productValue} onValueChange={setProductValue} name="product">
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

          <Button type="submit" size="lg" className="mt-7 w-full sm:w-auto" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit enquiry"}
          </Button>
          {status ? (
            <p
              role="status"
              aria-live="polite"
              className={`mt-3 text-sm ${status.kind === "success" ? "text-foreground" : "text-destructive"}`}
            >
              {status.message}
            </p>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">
              We respond during business hours. You can also reach us by phone or WhatsApp.
            </p>
          )}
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
