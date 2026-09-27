/**
 * Persistent banner shown while Demo Mode is active.
 * Uses existing admin styling — no redesign.
 */
export function DemoBanner() {
  return (
    <div
      className="sticky top-0 z-50 flex items-center justify-center gap-2 border-b border-amber-300/40 bg-amber-50 px-4 py-2 text-center text-sm font-medium text-amber-900"
      role="status"
      aria-live="polite"
    >
      <span className="inline-flex items-center rounded-full bg-amber-200/60 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-amber-800">
        Demo
      </span>
      <span>Demo Mode — Changes are temporary and will not affect the live site.</span>
    </div>
  );
}
