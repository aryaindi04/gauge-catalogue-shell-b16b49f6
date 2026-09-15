import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

/**
 * Site-wide navigation feedback.
 *
 * - A slim brass progress bar appears at the top of the viewport as soon as a
 *   route transition starts (loaders, code-split chunks, deferred data).
 * - If the transition takes longer than ~600ms, a subtle branded overlay label
 *   is shown so users never stare at a frozen or blank screen.
 *
 * Purely presentational: no data fetching, no route or business logic.
 */
export function RouteProgress() {
  const isNavigating = useRouterState({
    select: (state) => state.status === "pending" || state.isLoading,
  });

  const [visible, setVisible] = useState(false);
  const [slow, setSlow] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (slowTimer.current) clearTimeout(slowTimer.current);

    if (isNavigating) {
      setVisible(true);
      slowTimer.current = setTimeout(() => setSlow(true), 600);
    } else {
      setSlow(false);
      // Let the bar finish its sweep before removing it, avoiding flicker.
      hideTimer.current = setTimeout(() => setVisible(false), 280);
    }

    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      if (slowTimer.current) clearTimeout(slowTimer.current);
    };
  }, [isNavigating]);

  if (!visible) return null;

  return (
    <div aria-live="polite" aria-busy={isNavigating} className="pointer-events-none">
      <span className="sr-only">Loading page</span>

      <div className="fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden bg-transparent">
        <div
          className={
            isNavigating
              ? "h-full w-full origin-left animate-[route-progress_1.4s_ease-out_forwards] bg-accent"
              : "h-full w-full origin-left scale-x-100 bg-accent opacity-0 transition-opacity duration-200"
          }
        />
      </div>

      {slow && isNavigating ? (
        <div className="fixed inset-x-0 top-2 z-[60] flex justify-center px-4">
          <div className="flex items-center gap-2 rounded-full border border-border/70 bg-card/95 px-3 py-1.5 shadow-sm backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            <span className="text-xs font-semibold tracking-wide text-muted-foreground">
              Loading…
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
