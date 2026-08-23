import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      // Preserve the current path+search so auth.tsx can redirect back after login.
      const returnTo = location.href;
      throw redirect({ to: "/auth", search: { redirect: returnTo } });
    }
    return { user: data.user };
  },
  component: () => <Outlet />,
});
