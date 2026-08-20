import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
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
import { activeProducts, getProductBySlug, siteSettings, whatsappUrl } from "@/data/catalogue";
import { submitEnquiry } from "@/data/enquiries-db";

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
  const [selectedProductSlug, setSelectedProductSlug] = useState(productSlug ?? "general");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedForEnquiry = selectedProductSlug !== "general"
    ? getProductBySlug(selectedProductSlug)
    : undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitted(false);
    setSubmitError(null);

    const form = new FormData(event.currentTarget);

    try {
      await submitEnquiry({
        customerName: String(form.get("customerName") ?? ""),
        businessName: String(form.get("businessName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        email: String(form.get("email") ?? ""),
        productId: selectedForEnquiry?.id,
        quantity: String(form.get("quantity") ?? ""),
        requirement: String(form.get("message") ?? ""),
      });
      setSubmitted(true);
      event.currentTarget.reset();
      setSelectedProductSlug("general");
    } catch (error) {
      console.error("[Enquiry] Failed to submit enquiry", error);
      setSubmitError("We couldn't submit your enquiry. Please try again or contact us directly.");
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
              <Select value={selectedProductSlug} onValueChange={setSelectedProductSlug}>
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

          {submitted ? (
            <p className="mt-3 text-sm font-medium" role="status">
              Thank you. Your enquiry has been submitted successfully.
            </p>
          ) : null}
          {submitError ? (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {submitError}
            </p>
          ) : null}
          {!submitted && !submitError ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Your enquiry will be recorded securely and reviewed by the Gauge16 team.
            </p>
          ) : null}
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
                    selectedForEnquiry
                      ? `Hello Gauge16, I'd like a quote for ${selectedForEnquiry.name}.`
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

          {selectedForEnquiry ? (
            <div className="rounded-lg border border-border bg-card p-6 shadow-card">
              <p className="eyebrow">Enquiring about</p>
              <div className="mt-3 overflow-hidden rounded-md border border-border">
                <img
                  src={selectedForEnquiry.images[0]}
                  alt={selectedForEnquiry.name}
                  loading="lazy"
                  width={1024}
                  height={768}
                  className="h-full w-full object-cover"
                />
              </div>
              <h2 className="mt-4 text-sm font-bold">{selectedForEnquiry.name}</h2>
              <Link
                to="/products/$slug"
                params={{ slug: selectedForEnquiry.slug }}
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
