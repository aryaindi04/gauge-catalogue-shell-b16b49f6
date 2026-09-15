import { Component, type ErrorInfo, type ReactNode } from "react";

import { reportLovableError } from "@/lib/lovable-error-reporting";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

/**
 * Catches unexpected React rendering errors anywhere below the providers and
 * shows a branded fallback instead of a blank/broken screen. Route-level loader
 * and data errors are still handled by TanStack Router's own error boundary.
 */
export class GlobalErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportLovableError(error, {
      boundary: "global_error_boundary",
      componentStack: info.componentStack,
    });
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}

function ErrorFallback({ error }: { error?: Error }) {
  const handleReload = () => {
    window.location.reload();
  };

  const handleTryAgain = () => {
    // Clear the boundary state first so React can attempt to re-render.
    window.location.reload();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-12 text-center">
      <div className="container-page max-w-xl rounded-xl border border-border bg-card p-8 shadow-card sm:p-10">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-card-foreground sm:text-3xl">
          This page didn&apos;t load
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          An unexpected error occurred while rendering this page. Please try reloading, or head back
          to the homepage if the problem persists.
        </p>
        {error?.message && (
          <p className="mt-4 break-words rounded-md bg-muted p-3 font-mono text-xs text-muted-foreground">
            {error.message}
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleReload}
            className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Reload page
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Go home
          </a>
        </div>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Gauge16 Hotelwares LLP &middot; B2B Hotel Supplies
      </p>
    </div>
  );
}
