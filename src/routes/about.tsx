import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/page-header";
import { siteSettings } from "@/data/catalogue";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Gauge16 Hotelwares — Hospitality Supply Partner" },
      {
        name: "description",
        content:
          "Gauge16 Hotelwares LLP supplies hotelware to hotels, resorts, restaurants and catering businesses on a quotation basis.",
      },
      { property: "og:title", content: "About Gauge16 Hotelwares" },
      {
        property: "og:description",
        content: "Who we are and how we work with hospitality buyers.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="A supply partner for hospitality operations"
        description={siteSettings.homepage.aboutSummary}
      />

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-extrabold">How we work</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              You share the requirement — item, specification, quantity and timeline. We come back
              with available options and a quotation. This keeps pricing aligned with volume and
              avoids fixed retail rates that rarely suit hospitality buying.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">Who we serve</h2>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {[
                "Hotels and resorts",
                "Restaurants and cafés",
                "Banquet and event venues",
                "Catering and cloud kitchens",
              ].map((item) => (
                <li key={item} className="rounded-md border border-border bg-card px-4 py-3">
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">What we supply</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Tableware and crockery, buffet and service equipment, linen and towels, and guest
              amenities. The catalogue is updated as our range expands.
            </p>
            <Button asChild className="mt-5">
              <Link to="/products">Browse the catalogue</Link>
            </Button>
          </section>
          <section>
            <h2 className="text-xl font-extrabold">Imagery (to be added)</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              The areas below are reserved for verified Gauge16 photographs. No stock or
              representative images are used here.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                { label: "Building / Store", note: "Exterior of the premises" },
                { label: "Team / Group", note: "Team or group photograph" },
                { label: "Showroom", note: "Display and product showroom" },
                { label: "Fabrication / Work", note: "Fabrication or work in progress" },
              ].map((slot) => (
                <div
                  key={slot.label}
                  className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-md border border-dashed border-border bg-muted/40 p-4 text-center"
                >
                  <span className="text-sm font-bold">{slot.label}</span>
                  <span className="text-xs text-muted-foreground">{slot.note}</span>
                  <span className="mt-1 text-[11px] uppercase tracking-wide text-muted-foreground">
                    Image placeholder
                  </span>
                </div>
              ))}
            </div>
          </section>
          <p className="rounded-md border border-dashed border-border p-4 text-xs text-muted-foreground">
            Placeholder copy for the prototype. Company details, history and credentials will be
            replaced with verified Gauge16 content.
          </p>
        </div>

        <aside className="rounded-lg border border-border bg-surface p-6">
          <h2 className="text-base font-bold">Company</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Legal name</dt>
              <dd className="font-medium">{siteSettings.legalName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Business hours</dt>
              <dd className="font-medium">{siteSettings.businessHours}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Address</dt>
              <dd className="font-medium">{siteSettings.address}</dd>
            </div>
          </dl>
          <Button asChild variant="outline" className="mt-6 w-full">
            <Link to="/contact">Contact us</Link>
          </Button>
        </aside>
      </div>
    </>
  );
}
