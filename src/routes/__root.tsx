import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { SkipLink } from "@/components/site/skip-link";
import { Toaster } from "@/components/ui/sonner";
import { SiteSettingsProvider } from "@/lib/site-settings-context";
import { GlobalErrorBoundary } from "@/components/global-error-boundary";
import { RouteProgress } from "@/components/site/route-progress";

function NotFoundComponent() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 text-4xl font-extrabold">We couldn't find that page</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
        The page may have been moved or removed. Browse the product catalogue or get in touch and
        we'll point you in the right direction.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/products"
          className="inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold bg-[#000814] text-white border border-[#000814] hover:bg-[#FFC300] hover:text-[#000814] transition-colors duration-200 ease-out"
        >
          Browse products
        </Link>
        <Link
          to="/contact"
          className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary"
        >
          Contact us
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight">This page didn't load</h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        Something went wrong on our end. You can try again or head back to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Try again
        </button>
        <a
          href="/"
          className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary"
        >
          Go home
        </a>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Velora Hospitality — B2B Hotel Supplies" },
      {
        name: "description",
        content:
          "Velora Hospitality supplies tableware, buffet equipment, linen and guest amenities to hotels, restaurants and caterers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&family=Inter+Tight:wght@400;500;600&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

import { DemoModeProvider } from "@/lib/demo-mode-context";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    let activeTouchElement: HTMLElement | null = null;

    const handleTouchStart = (e: TouchEvent) => {
      const target = (e.target as Element).closest('button, a, [role="button"], .group\\/btn');
      if (!target) return;
      activeTouchElement = target as HTMLElement;
      activeTouchElement.classList.add("touch-hover");
    };

    const handleTouchEnd = () => {
      if (activeTouchElement) {
        const el = activeTouchElement;
        setTimeout(() => {
          el.classList.remove("touch-hover");
        }, 50);
        activeTouchElement = null;
      }
    };

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });
    document.addEventListener("touchcancel", handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchend", handleTouchEnd);
      document.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SiteSettingsProvider>
        <DemoModeProvider>
          <GlobalErrorBoundary>
            <RouteProgress />
            <SkipLink />
            <div className="flex min-h-screen flex-col">
              <SiteHeader />
              <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
                <Outlet />
              </main>
              <SiteFooter />
            </div>
            <Toaster />
          </GlobalErrorBoundary>
        </DemoModeProvider>
      </SiteSettingsProvider>
    </QueryClientProvider>
  );
}
