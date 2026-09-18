import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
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
import { createEnquiry, fetchActiveProducts } from "@/data/catalogue-db";
import { useSiteSettings, useWhatsappUrl } from "@/lib/site-settings-context";
import { useResolvedImageUrls } from "@/lib/product-images";
import type { Product } from "@/lib/types";
import { Reveal } from "@/components/ui/reveal";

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

/** Sidebar product image that resolves signed URLs from storage paths. */
function SelectedProductImage({ product }: { product: Product }) {
  const primary = product.images[0];
  const resolved = useResolvedImageUrls(primary ? [primary] : []);
  const imageSrc = resolved[0];

  if (!imageSrc) return null;

  return (
    <div className="mt-3 overflow-hidden rounded-md border border-border">
      <img
        src={imageSrc}
        alt={product.name}
        loading="lazy"
        width={1024}
        height={768}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

function QuotePage() {
  const siteSettings = useSiteSettings();
  const whatsappUrl = useWhatsappUrl();
  const { product: productSlug } = Route.useSearch();
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | undefined>(undefined);

  const [productValue, setProductValue] = useState(productSlug ?? "general");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  /** Valid Indian mobile: exactly 10 digits, starting with 6, 7, 8, or 9. */
  function validatePhone(value: string): string | null {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 0) return null; // empty handled by `required`
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.";
    }
    return null;
  }

  /** B2B email: standard format with a domain label and a TLD (≥2 chars). */
  function validateEmail(value: string): string | null {
    if (value.length === 0) return null; // empty handled by `required`
    // Require: local@domain.tld  — TLD must be at least 2 characters
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRe.test(value)) {
      return "Enter a valid email address (e.g. you@yourcompany.com).";
    }
    return null;
  }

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

  function handleProductChange(value: string) {
    setProductValue(value);
    if (value === "general") {
      setSelected(undefined);
    } else {
      const found = products.find((p) => p.slug === value);
      setSelected(found ?? undefined);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const get = (key: string) => String(values.get(key) ?? "").trim();

    const customerName = get("customerName");
    const phone = get("phone");
    const email = get("email");

    if (!customerName || !phone || !email) {
      setErrorMessage("Please fill in your name, phone and email before submitting.");
      return;
    }

    const pErr = validatePhone(phone);
    const eErr = validateEmail(email);
    setPhoneError(pErr);
    setEmailError(eErr);
    if (pErr || eErr) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await createEnquiry({
        customerName,
        businessName: get("businessName"),
        phone,
        email,
        ...(productValue !== "general" ? { productSlug: productValue } : {}),
        quantity: get("quantity"),
        requirement: get("message"),
      });
      // The admin notification email is now sent by the database automatically
      // on insert, independently of this response.

      form.reset();
      setProductValue("general");
      setSelected(undefined);
      setSubmitted(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? `We couldn't submit your enquiry: ${error.message}. Please try again or reach us by phone or WhatsApp.`
          : "We couldn't submit your enquiry. Please try again or reach us by phone or WhatsApp.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappMessage = selected
    ? `Hello Gauge16, I'd like a quote for ${selected.name}.`
    : "Hello Gauge16, I'd like a quote.";

  return (
    <>
      <PageHeader
        eyebrow="Enquiry"
        title="Request a quote"
        description="Share your requirement and we'll respond with product options, availability and pricing. Fields marked with * are required."
      />

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {/* ── Form or Success state ── */}
        {submitted ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center justify-center rounded-lg border border-border bg-card p-10 text-center shadow-card sm:p-14"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-foreground/[0.06]">
              <CheckCircle2
                className="h-9 w-9 text-foreground"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </span>
            <h2 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Thank you</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Your enquiry has been submitted successfully. We'll review your requirement and get
              back to you during business hours.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{siteSettings.businessHours}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button variant="outline" onClick={() => setSubmitted(false)}>
                Submit another enquiry
              </Button>
              <Button asChild>
                <Link to="/products">Browse catalogue</Link>
              </Button>
            </div>
          </div>
        ) : (
          <Reveal direction="up">
            <form
              className="rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
              onSubmit={handleSubmit}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Reveal direction="up" delay={0.1} className="grid gap-2">
                  <Label htmlFor="customerName">Your name *</Label>
                  <Input id="customerName" name="customerName" autoComplete="name" required />
                </Reveal>
                <Reveal direction="up" delay={0.15} className="grid gap-2">
                  <Label htmlFor="businessName">Business / property name</Label>
                  <Input id="businessName" name="businessName" autoComplete="organization" />
                </Reveal>
                <Reveal direction="up" delay={0.2} className="grid gap-2">
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    aria-describedby={phoneError ? "phone-error" : undefined}
                    aria-invalid={phoneError ? true : undefined}
                    onChange={(e) => {
                      if (phoneError) setPhoneError(validatePhone(e.target.value.trim()));
                    }}
                    onBlur={(e) => setPhoneError(validatePhone(e.target.value.trim()))}
                  />
                  {phoneError && (
                    <p id="phone-error" role="alert" className="text-xs text-destructive">
                      {phoneError}
                    </p>
                  )}
                </Reveal>
                <Reveal direction="up" delay={0.25} className="grid gap-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    aria-describedby={emailError ? "email-error" : undefined}
                    aria-invalid={emailError ? true : undefined}
                    onChange={(e) => {
                      if (emailError) setEmailError(validateEmail(e.target.value.trim()));
                    }}
                    onBlur={(e) => setEmailError(validateEmail(e.target.value.trim()))}
                  />
                  {emailError && (
                    <p id="email-error" role="alert" className="text-xs text-destructive">
                      {emailError}
                    </p>
                  )}
                </Reveal>
                <Reveal direction="up" delay={0.3} className="grid gap-2">
                  <Label htmlFor="product">Product</Label>
                  <Select value={productValue} onValueChange={handleProductChange} name="product">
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
                </Reveal>
                <Reveal direction="up" delay={0.35} className="grid gap-2">
                  <Label htmlFor="quantity">Approximate quantity</Label>
                  <Input id="quantity" name="quantity" placeholder="e.g. 200 pieces" />
                </Reveal>
                <Reveal direction="up" delay={0.4} className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="message">Requirement / message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    rows={5}
                    placeholder="Sizes, finishes, timelines or any other details"
                  />
                </Reveal>
              </div>

              <Reveal direction="up" delay={0.45}>
                <Button
                  type="submit"
                  size="lg"
                  className="mt-7 w-full sm:w-auto bg-[#FFC300] text-[#000814] border border-[#000814] hover:bg-[#000814] hover:text-[#FFFFFF] transition-colors duration-200 ease-out"
                  disabled={submitting}
                >
                  {submitting ? "Submitting." : "Submit enquiry"}
                </Button>
              </Reveal>
              <Reveal direction="up" delay={0.5}>
                {errorMessage ? (
                  <p role="alert" aria-live="assertive" className="mt-3 text-sm text-destructive">
                    {errorMessage}
                  </p>
                ) : (
                  <p className="mt-3 text-xs text-muted-foreground">
                    We respond during business hours. You can also reach us by phone or WhatsApp.
                  </p>
                )}
              </Reveal>
            </form>
          </Reveal>
        )}

        {/* ── Sidebar ── */}
        {/*
          On mobile/tablet the aside is a flex column.
          "Prefer to talk?" is DOM-first (preserves desktop block order).
          "Enquiring About" is DOM-second but uses order-first to float
          above "Prefer to talk?" on mobile/tablet. On lg+ the aside
          switches to block, which ignores flex order entirely, so
          DOM order takes effect and "Prefer to talk?" appears first.
        */}
        <aside className="flex flex-col gap-6 lg:block lg:space-y-6">
          {/* "Prefer to talk?" card — DOM-first = desktop first */}
          <Reveal direction="up" delay={0.2}>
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
                  <a href={whatsappUrl(whatsappMessage)} target="_blank" rel="noreferrer noopener">
                    <MessageCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                    WhatsApp
                  </a>
                </Button>
              </div>
            </div>
          </Reveal>

          {/* "Enquiring About" card — DOM-second, order-first on mobile/tablet */}
          {selected ? (
            <Reveal direction="up" delay={0.1} className="order-first lg:order-none">
              <div className="rounded-lg border border-border bg-card p-6 shadow-card">
                <p className="eyebrow">Enquiring about</p>
                <SelectedProductImage product={selected} />
                <h2 className="mt-4 text-sm font-bold">{selected.name}</h2>
                <Link
                  to="/products/$slug"
                  params={{ slug: selected.slug }}
                  className="mt-2 inline-block text-sm font-semibold hover:underline"
                >
                  View product
                </Link>
              </div>
            </Reveal>
          ) : null}
        </aside>
      </div>
    </>
  );
}
