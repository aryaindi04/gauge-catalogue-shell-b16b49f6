import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/update-password")({
  head: () => ({
    meta: [
      { title: "Update Password — Gauge16 Hotelwares" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: UpdatePasswordPage,
});

function UpdatePasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    // When the user lands here from the email link, Supabase will detect
    // the access_token in the URL fragment and establish a session.
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        if (!data.session) {
          setError("Your password reset link is invalid or has expired. Please request a new one.");
        }
        setCheckingSession(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setSubmitting(false);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setSubmitting(false);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      setError(updateError.message);
      setSubmitting(false);
      return;
    }

    setSuccess(true);
    setSubmitting(false);
  }

  return (
    <>
      <PageHeader
        eyebrow="Recovery"
        title="Update password"
        description="Enter your new password below."
      />
      <div className="container-page py-12">
        <div className="mx-auto w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
          {checkingSession ? (
            <p className="text-center text-sm text-muted-foreground">Verifying link...</p>
          ) : success ? (
            <div className="text-center space-y-4">
              <p className="text-sm font-medium text-green-600 dark:text-green-400">
                Your password has been successfully updated.
              </p>
              <Button asChild className="w-full">
                <Link to="/admin">Go to admin dashboard</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="password">New Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  name="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full mt-2" disabled={submitting || !!error}>
                {submitting ? "Updating..." : "Update password"}
              </Button>
              {error ? (
                <div className="mt-4 space-y-4">
                  <p role="status" className="text-sm text-destructive text-center">
                    {error}
                  </p>
                  <Button asChild variant="outline" className="w-full">
                    <Link to="/reset-password">Request new link</Link>
                  </Button>
                </div>
              ) : null}
            </form>
          )}
        </div>
      </div>
    </>
  );
}
