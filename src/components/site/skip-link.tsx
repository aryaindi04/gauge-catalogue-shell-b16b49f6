/**
 * Keyboard-accessible skip link.
 *
 * Hidden off-screen by default, the link slides into view when it receives
 * keyboard focus so users can bypass repeated header navigation and jump
 * directly to the primary page content.
 */
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="fixed left-4 top-4 z-[70] -translate-y-[150%] rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground shadow-lg transition-transform focus:translate-y-0 focus-visible:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      Skip to main content
    </a>
  );
}
