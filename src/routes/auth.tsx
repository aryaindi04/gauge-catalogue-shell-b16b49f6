import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

type AuthSearch = { redirect?: string | undefined };

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    redirect: typeof search["redirect"] === "string" ? (search["redirect"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Admin Sign In — Gauge16 Hotelwares" },
      {
        name: "description",
        content: "Sign in to the Gauge16 Hotelwares website administration area.",
      },
      { property: "og:title", content: "Admin Sign In — Gauge16 Hotelwares" },
      {
        property: "og:description",
        content: "Restricted sign-in page for Gauge16 Hotelwares website administration.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect: redirectTo } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) {
        if (redirectTo) {
          window.location.href = redirectTo;
        } else {
          navigate({ to: "/admin", replace: true });
        }
      }
    });
    return () => {
      active = false;
    };
  }, [navigate, redirectTo]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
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
        description="This area is for Gauge16 staff only."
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

          <Button type="submit" size="lg" className="mt-6 w-full" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </Button>

          {error ? (
            <p role="status" aria-live="polite" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </form>
      </div>
    </>
  );
}
