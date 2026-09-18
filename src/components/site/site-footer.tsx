import { Link } from "@tanstack/react-router";
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useSiteSettings, useWhatsappUrl } from "@/lib/site-settings-context";
import { Reveal } from "@/components/ui/reveal";

export function SiteFooter() {
  const siteSettings = useSiteSettings();
  const whatsappUrl = useWhatsappUrl();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-border bg-surface text-surface-foreground">
      <div className="container-page grid gap-x-8 gap-y-10 sm:gap-10 py-14 grid-cols-2 md:grid-cols-4">
        <Reveal direction="up">
          <div className="col-span-2 md:col-span-2 lg:col-span-1">
            <p className="font-display text-lg font-extrabold">{siteSettings.companyName}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {siteSettings.homepage.aboutSummary}
            </p>
          </div>
        </Reveal>

        <Reveal direction="up" delay={0.1}>
          <nav aria-label="Footer navigation">
            <h2 className="text-sm font-semibold">Explore</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {[
                { to: "/products", label: "Products" },
                { to: "/request-a-quote", label: "Request a Quote" },
                { to: "/about", label: "About us" },
                { to: "/contact", label: "Contact" },
                { to: "/privacy-policy", label: "Privacy Policy" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Reveal>

        <Reveal direction="up" delay={0.2}>
          <div>
            <h2 className="text-sm font-semibold">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${siteSettings.phone.replace(/\s/g, "")}`}
                  className="hover:text-foreground"
                >
                  {siteSettings.phone}
                </a>
              </li>
              <li className="flex gap-2">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <a
                  href={whatsappUrl("Hello Gauge16, I would like a quote.")}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-foreground"
                >
                  WhatsApp
                </a>
              </li>
              <li className="flex gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <a href={`mailto:${siteSettings.email}`} className="hover:text-foreground">
                  {siteSettings.email}
                </a>
              </li>
              {siteSettings.instagram ? (
                <li className="flex gap-2">
                  <Instagram className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <a
                    href={siteSettings.instagram}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="hover:text-foreground"
                  >
                    Instagram
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </Reveal>

        <Reveal direction="up" delay={0.3}>
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <h2 className="text-sm font-semibold">Visit</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <a
                  href="https://maps.app.goo.gl/4bR4LJzRwDZaavXVA?g_st=aw"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:underline"
                >
                  {siteSettings.address}
                </a>
              </li>
              <li className="flex gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{siteSettings.businessHours}</span>
              </li>
            </ul>
          </div>
        </Reveal>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteSettings.legalName}. All rights reserved.
          </p>
          <p>Prototype content — details pending verification.</p>
        </div>
      </div>
    </footer>
  );
}
