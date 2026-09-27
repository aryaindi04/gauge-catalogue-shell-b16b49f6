import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/page-header";
import { useSiteSettings, useWhatsappUrl } from "@/lib/site-settings-context";
import { Reveal } from "@/components/ui/reveal";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Velora Hospitality — Phone, WhatsApp & Email" },
      {
        name: "description",
        content:
          "Get in touch with Velora Hospitality by phone, WhatsApp or email for hotelware enquiries and quotations.",
      },
      { property: "og:title", content: "Contact Velora Hospitality" },
      {
        property: "og:description",
        content: "Phone, WhatsApp, email and business hours for hotelware enquiries.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const siteSettings = useSiteSettings();
  const whatsappUrl = useWhatsappUrl();

  const details = [
    {
      icon: Phone,
      label: "Phone",
      value: siteSettings.phone,
      href: `tel:${siteSettings.phone.replace(/\s/g, "")}`,
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: "Message us",
      href: whatsappUrl("Hello Velora, I have an enquiry."),
      external: true,
    },
    { icon: Mail, label: "Email", value: siteSettings.email, href: `mailto:${siteSettings.email}` },
    { icon: MapPin, label: "Address", value: siteSettings.address },
    { icon: Clock, label: "Business hours", value: siteSettings.businessHours },
    ...(siteSettings.instagram
      ? [
          {
            icon: Instagram,
            label: "Instagram",
            value: "Follow us",
            href: siteSettings.instagram,
            external: true,
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        description="Reach us for product enquiries, availability and quotations. We respond during business hours."
      />

      <div className="container-page py-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {details.map(({ icon: Icon, label, value, href, external }, index) => {
            const isAddress = label === "Address";

            if (isAddress) {
              return (
                <Reveal key={label} direction="up" delay={0.1 + index * 0.1} className="h-full">
                  <a
                    href="/notice"
                    target="_self"
                    rel="noreferrer noopener"
                    className="block rounded-lg border border-border bg-card p-6 shadow-card h-full flex flex-col group transition-colors hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                    <h2 className="mt-4 text-sm font-semibold text-muted-foreground">{label}</h2>
                    <p className="mt-1 break-words text-base font-bold whitespace-pre-wrap group-hover:underline">
                      {value}
                    </p>
                  </a>
                </Reveal>
              );
            }

            return (
              <Reveal key={label} direction="up" delay={0.1 + index * 0.1} className="h-full">
                <div className="rounded-lg border border-border bg-card p-6 shadow-card h-full flex flex-col">
                  <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                  <h2 className="mt-4 text-sm font-semibold text-muted-foreground">{label}</h2>
                  {href ? (
                    <a
                      href={href}
                      {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                      className="mt-1 block break-words text-base font-bold hover:underline focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="mt-1 break-words text-base font-bold whitespace-pre-wrap">
                      {value}
                    </p>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-10 rounded-lg border border-border bg-surface p-8 text-center">
          <Reveal direction="up">
            <h2 className="text-xl font-extrabold">Have a specific requirement?</h2>
          </Reveal>
          <Reveal direction="up" delay={0.1}>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Use the quote form to send product details and quantities so we can respond with
              accurate options.
            </p>
          </Reveal>
          <Reveal direction="up" delay={0.2}>
            <Button
              asChild
              size="lg"
              className="mt-6 bg-[#FFC300] text-[#000814] border border-[#000814] hover:bg-[#000814] hover:text-[#FFFFFF] transition-colors duration-200 ease-out"
            >
              <Link to="/request-a-quote">Request a quote</Link>
            </Button>
          </Reveal>
        </div>

        <p className="mt-8 text-xs text-muted-foreground">
          Contact details shown are placeholders for the prototype and will be replaced with
          verified Velora information.
        </p>
      </div>
    </>
  );
}
