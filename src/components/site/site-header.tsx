import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSiteSettings } from "@/lib/site-settings-context";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

function Wordmark() {
  const siteSettings = useSiteSettings();

  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label={siteSettings.companyName}>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary font-display text-sm font-extrabold text-primary-foreground">
        G16
      </span>
      <span className="min-w-0">
        <span className="block truncate font-display text-base font-extrabold leading-tight">
          Gauge16
        </span>
        <span className="block truncate text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground">
          Hotelwares
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="container-page grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <Wordmark />

        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground data-[status=active]:text-foreground"
                activeProps={{ className: "font-semibold" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Button
            asChild
            size="sm"
            className="ml-2 hidden bg-primary font-semibold text-primary-foreground hover:bg-primary/90 sm:inline-flex"
          >
            <Link to="/request-a-quote">Request a Quote</Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm">
              <SheetTitle className="font-display text-base">Menu</SheetTitle>
              <nav aria-label="Mobile" className="mt-6 flex flex-col">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    activeOptions={{ exact: item.to === "/" }}
                    className="border-b border-border py-3 text-base font-medium text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
                <Button asChild className="mt-6">
                  <Link to="/request-a-quote" onClick={() => setOpen(false)}>
                    Request a Quote
                  </Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
