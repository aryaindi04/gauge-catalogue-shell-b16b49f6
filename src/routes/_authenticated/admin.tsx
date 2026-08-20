import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Gauge16 Hotelwares" },
      {
        name: "description",
        content: "Protected administration area for the Gauge16 Hotelwares website.",
      },
      { property: "og:title", content: "Admin — Gauge16 Hotelwares" },
      {
        property: "og:description",
        content: "Protected administration area for the Gauge16 Hotelwares website.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <>
      <PageHeader eyebrow="Admin" title="Administration" description="Signed-in staff area." />

      <div className="container-page py-12">
        <div className="rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
          <p className="text-sm text-muted-foreground">
            {email ? `Signed in as ${email}.` : "Signed in."}
          </p>
          <p className="mt-3 text-sm leading-relaxed">
            Admin modules will be added here in later steps.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-6 w-full sm:w-auto"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </Button>
        </div>
      </div>
    </>
  );
}
