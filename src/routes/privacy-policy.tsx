import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/page-header";
import { useSiteSettings } from "@/lib/site-settings-context";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Gauge16 Hotelwares" },
      {
        name: "description",
        content:
          "How Gauge16 Hotelwares LLP collects, uses and protects the information you submit through enquiry forms on this website.",
      },
      { property: "og:title", content: "Privacy Policy — Gauge16 Hotelwares" },
      {
        property: "og:description",
        content: "How we handle enquiry information submitted through this website.",
      },
    ],
  }),
  component: PrivacyPolicyPage,
});

const sections = [
  {
    heading: "Information we collect",
    body: "When you submit an enquiry or quote request, we collect the details you provide: your name, business name, phone number, email address, the product you are enquiring about, quantity and any message.",
  },
  {
    heading: "How we use your information",
    body: "We use your details only to respond to your enquiry, prepare quotations and maintain a record of our correspondence with you. We do not sell your information.",
  },
  {
    heading: "Sharing",
    body: "Information may be handled by service providers that host this website or deliver our email notifications, strictly to operate the service on our behalf.",
  },
  {
    heading: "Retention",
    body: "Enquiry records are kept for as long as needed to serve you and to meet our business and legal record-keeping requirements.",
  },
  {
    heading: "Your choices",
    body: "You may ask us to correct or delete the information you have submitted by contacting us using the details below.",
  },
  {
    heading: "Cookies",
    body: "This website uses only the cookies and local storage necessary for the site to function. No advertising or tracking cookies are used.",
  },
];

function PrivacyPolicyPage() {
  const siteSettings = useSiteSettings();

  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description="This policy explains how information submitted through this website is handled."
      />

      <div className="container-page max-w-3xl py-12">
        <div className="space-y-8">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-lg font-extrabold">{s.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </section>
          ))}
          <section>
            <h2 className="text-lg font-extrabold">Contact</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {siteSettings.legalName} — {siteSettings.email}, {siteSettings.phone}.
            </p>
          </section>
          <p className="rounded-md border border-dashed border-border p-4 text-xs text-muted-foreground">
            Draft policy text for the prototype. It will be reviewed and finalised before launch.
          </p>
        </div>
      </div>
    </>
  );
}
