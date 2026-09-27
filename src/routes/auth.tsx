import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useDemoMode } from "@/lib/demo-mode-context";

type AuthSearch = { redirect?: string | undefined };

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    redirect: typeof search["redirect"] === "string" ? (search["redirect"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Admin Sign In — Velora Hospitality" },
      {
        name: "description",
        content: "Sign in to the Velora Hospitality website administration area.",
      },
      { property: "og:title", content: "Admin Sign In — Velora Hospitality" },
      {
        property: "og:description",
        content: "Restricted sign-in page for Velora Hospitality website administration.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect: redirectTo } = Route.useSearch();
  const { enterDemoMode } = useDemoMode();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [demoStarting, setDemoStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // NOTE: We intentionally do NOT auto-redirect users who already have a
  // Supabase session.  For the portfolio version the admin login form must
  // always be shown so that a stale browser session never silently exposes
  // the real admin interface.

  async function handleDemoStart() {
    if (demoStarting || submitting) return;
    setDemoStarting(true);
    setError(null);
    try {
      await enterDemoMode();
      navigate({ to: "/admin", replace: true });
    } catch (err) {
      setError("Failed to start Demo Mode.");
      setDemoStarting(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || demoStarting) return;
    setSubmitting(true);
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Email is required.");
      setSubmitting(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("The email format is invalid.");
      setSubmitting(false);
      return;
    }
    if (!password) {
      setError("Password is required.");
      setSubmitting(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (signInError) {
      setError("The email or password is incorrect.");
      setSubmitting(false);
      return;
    }

    // Mark that the user explicitly authenticated in this browser tab.
    // The _authenticated route guard checks this flag so that a stale
    // Supabase session alone cannot silently open the admin panel.
    try { sessionStorage.setItem("admin_explicit_auth", "true"); } catch { /* SSR / restricted */ }

    if (redirectTo) {
      window.location.href = redirectTo;
    } else {
      navigate({ to: "/admin", replace: true });
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Restricted"
        title="Admin sign in"
        description="This area is for Velora staff only."
      />

      <div className="container-page py-12">
        <form
          onSubmit={handleSubmit}
          className="mx-auto w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
        >
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  to="/reset-password"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="mt-6 w-full" disabled={submitting || demoStarting}>
            {submitting ? "Signing in…" : "Sign in"}
          </Button>

          {error ? (
            <p role="status" aria-live="polite" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <div className="mt-8 pt-6 border-t border-border">
            <div className="rounded-md bg-amber-50/50 p-4 border border-amber-200">
              <h3 className="text-sm font-semibold text-amber-900 mb-2">Explore the Admin Panel</h3>
              <p className="text-sm text-amber-800/80 mb-4">
                Want to see how the admin area works? Enter our read-only Demo Mode to interact with the system safely.
              </p>
              <Button 
                type="button" 
                variant="outline" 
                className="w-full bg-white hover:bg-amber-50 border-amber-300 text-amber-900"
                onClick={handleDemoStart}
                disabled={submitting || demoStarting}
              >
                {demoStarting ? "Starting Demo..." : "Try Demo Mode"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
