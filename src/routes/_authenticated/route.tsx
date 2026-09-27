import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { isDemoModeActive } from "@/lib/demo-mode-context";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    // If we're in demo mode, bypass real authentication
    if (isDemoModeActive()) {
      return { user: null };
    }

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      // Preserve the current path+search so auth.tsx can redirect back after login.
      const returnTo = location.href;
      throw redirect({ to: "/auth", search: { redirect: returnTo } });
    }

    // Portfolio guard: require that the user explicitly signed in during this
    // browser tab (sessionStorage).  A stale Supabase session persisted in
    // localStorage is NOT enough — the admin login form must be shown first.
    let explicitlyAuthed = false;
    try { explicitlyAuthed = sessionStorage.getItem("admin_explicit_auth") === "true"; } catch { /* SSR / restricted */ }
    if (!explicitlyAuthed) {
      const returnTo = location.href;
      throw redirect({ to: "/auth", search: { redirect: returnTo } });
    }

    return { user: data.user };
  },
  component: () => <Outlet />,
});
