import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type Enquiry = Tables<"enquiries">;

export const Route = createFileRoute("/_authenticated/enquiries/")({
  head: () => ({
    meta: [
      { title: "Enquiries — Velora Admin" },
      {
        name: "description",
        content: "Protected list of enquiries submitted through the website.",
      },
      { property: "og:title", content: "Enquiries — Velora Admin" },
      { property: "og:description", content: "Protected list of website enquiries." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: EnquiriesPage,
});

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    supabase
      .from("enquiries")
      .select("*")
      .order("submitted_at", { ascending: false })
      .then(({ data, error: loadError }) => {
        if (!mounted) return;
        if (loadError) setError(loadError.message);
        else setEnquiries(data ?? []);
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Enquiries"
        description="Every enquiry submitted through the website, newest first."
      />

      <main className="container-page py-10 sm:py-12">
        <div className="flex justify-end">
          <Button asChild variant="outline">
            <Link to="/admin">Back to admin</Link>
          </Button>
        </div>

        {error && (
          <p role="alert" className="mt-6 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-card shadow-card">
          {loading ? (
            <p className="p-5 text-sm text-muted-foreground">Loading enquiries…</p>
          ) : enquiries.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">No enquiries yet.</p>
          ) : (
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="px-4 py-3 font-medium">Received</th>
                  <th className="px-4 py-3 font-medium">Business</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enquiry) => (
                  <tr key={enquiry.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-4 text-muted-foreground">
                      {formatDate(enquiry.submitted_at)}
                    </td>
                    <td className="px-4 py-4 font-medium">{enquiry.business_name || "—"}</td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {enquiry.customer_name}
                      <br />
                      <span className="text-xs">{enquiry.phone}</span>
                    </td>
                    <td className="px-4 py-4">{enquiry.status}</td>
                    <td className="px-4 py-4">
                      <Button asChild variant="outline" size="sm">
                        <Link to="/enquiries/$id" params={{ id: enquiry.id }}>
                          View
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </>
  );
}
