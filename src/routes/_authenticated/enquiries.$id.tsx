import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { DemoBanner } from "@/components/admin/demo-banner";
import { useDemoMode } from "@/lib/demo-mode-context";
import type { Tables } from "@/integrations/supabase/types";

type Enquiry = Tables<"enquiries">;

const STATUSES = ["New", "Contacted", "Quoted", "Closed"] as const;

export const Route = createFileRoute("/_authenticated/enquiries/$id")({
  head: () => ({
    meta: [
      { title: "Enquiry detail — Velora Admin" },
      { name: "description", content: "Protected detail view for a single website enquiry." },
      { property: "og:title", content: "Enquiry detail — Velora Admin" },
      {
        property: "og:description",
        content: "Protected detail view for a single website enquiry.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: EnquiryDetailPage,
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-border py-3 last:border-0 sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm whitespace-pre-line sm:mt-0">{value || "—"}</dd>
    </div>
  );
}

function EnquiryDetailPage() {
  const { id } = Route.useParams();
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [productName, setProductName] = useState<string>("");
  const [status, setStatus] = useState<string>("New");
  const [notes, setNotes] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const { isDemoMode, demoState, setDemoEnquiries } = useDemoMode();

  useEffect(() => {
    let mounted = true;
    (async () => {
      let data = null;
      let error = null;

      if (isDemoMode && demoState) {
        data = demoState.enquiries.find((e) => e.id === id);
        if (!data) error = { message: "Enquiry not found in demo data." };
      } else {
        const result = await supabase
          .from("enquiries")
          .select("*")
          .eq("id", id)
          .maybeSingle();
        data = result.data;
        error = result.error;
      }

      if (!mounted) return;
      if (error) setMessage(error.message || "An error occurred");
      if (data) {
        setEnquiry(data as Enquiry);
        setStatus(data.status);
        setNotes(data.internal_notes ?? "");
        
        if (data.product_id) {
          if (isDemoMode && demoState) {
            const product = demoState.products.find(p => p.id === data.product_id);
            if (mounted && product) setProductName(product.name);
          } else {
            const { data: product } = await supabase
              .from("products")
              .select("name")
              .eq("id", data.product_id)
              .maybeSingle();
            if (mounted && product) setProductName(product.name);
          }
        }
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  async function save() {
    setSaving(true);
    setMessage(null);
    
    if (isDemoMode) {
      setDemoEnquiries((prev) => 
        prev.map((e) => (e.id === id ? { ...e, status, internal_notes: notes.trim() || null } : e))
      );
      setSaving(false);
      setMessage("Saved (Demo)");
    } else {
      const { error } = await supabase
        .from("enquiries")
        .update({ status, internal_notes: notes.trim() || null })
        .eq("id", id);
      setSaving(false);
      setMessage(error ? error.message : "Saved.");
    }
  }

  return (
    <>
      {isDemoMode && <DemoBanner />}
      <PageHeader
        eyebrow="Admin"
        title="Enquiry"
        description="Full enquiry record and internal follow-up."
      />

      <main className="container-page py-10 sm:py-12">
        <div className="flex justify-end">
          <Button asChild variant="outline">
            <Link to="/enquiries">All enquiries</Link>
          </Button>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading enquiry…</p>
        ) : !enquiry ? (
          <p className="mt-6 text-sm text-muted-foreground">This enquiry could not be found.</p>
        ) : (
          <>
            <dl className="mt-6 rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
              <Row
                label="Received"
                value={new Date(enquiry.submitted_at).toLocaleString("en-IN", {
                  dateStyle: "long",
                  timeStyle: "short",
                })}
              />
              <Row label="Business / property" value={enquiry.business_name ?? ""} />
              <Row label="Contact name" value={enquiry.customer_name} />
              <Row label="Phone" value={enquiry.phone} />
              <Row label="Email" value={enquiry.email} />
              <Row
                label="Product"
                value={productName || (enquiry.product_id ? enquiry.product_id : "General enquiry")}
              />
              <Row label="Quantity" value={enquiry.quantity ?? ""} />
              <Row label="Requirement" value={enquiry.requirement ?? ""} />
            </dl>

            <div className="mt-6 rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
              <h2 className="text-lg font-semibold tracking-tight">Follow-up</h2>
              <label className="mt-4 block text-sm font-medium">
                Status
                <select
                  className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring sm:max-w-xs"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  {STATUSES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="mt-5 block text-sm font-medium">
                Internal notes
                <textarea
                  className="mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Notes visible only to staff"
                />
              </label>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button type="button" onClick={save} disabled={saving} className="w-full sm:w-auto">
                  {saving ? "Saving…" : "Save"}
                </Button>
                {message && <p className="text-sm text-muted-foreground">{message}</p>}
              </div>
            </div>
          </>
        )}
      </main>
    </>
  );
}
