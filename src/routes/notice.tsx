import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/notice")({
  component: NoticePage,
});

function NoticePage() {
  return (
    <main className="container-page py-24 flex flex-col items-center text-center min-h-[60vh] justify-center">
      <h1 className="font-display text-3xl font-bold tracking-tight mb-4">
        Fictional / Demonstration Content
      </h1>
      <p className="max-w-xl text-lg text-muted-foreground mb-8">
        This link is part of a portfolio demonstration. It does not represent a real company, social
        media account, or physical location.
      </p>
      <Link
        to="/"
        className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Return to website
      </Link>
    </main>
  );
}
