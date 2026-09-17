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
    <Link to="/" className="flex min-w-0 items-center" aria-label={siteSettings.companyName}>
      <img
        src="/gauge16-logo-cropped.png"
        alt={siteSettings.companyName}
        className="h-8 w-auto max-w-[180px] object-contain sm:h-[46px] sm:max-w-[260px] md:h-[52px] md:max-w-[280px] lg:h-[46px] lg:max-w-[260px]"
      />
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 md:px-[40px] md:py-[18px]">
        <Wordmark />

        <nav aria-label="Main" className="hidden md:flex items-center gap-0.5 lg:gap-1 bg-[#f2f1ec] rounded-full p-1 lg:p-[5px] absolute left-1/2 -translate-x-1/2">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-full px-3 py-1.5 lg:px-[18px] lg:py-[9px] text-[13px] lg:text-[14px] font-semibold text-black transition-colors"
              activeProps={{ className: "bg-[#000814] text-white" }}
              inactiveProps={{ className: "hover:bg-black/5" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-4">
          <Button
            asChild
            className="hidden md:inline-flex bg-[#FFC300] font-semibold text-black hover:bg-[#e5af00] rounded-full px-4 md:px-[26px] h-auto py-2 md:py-[12px] shadow-none border-none text-[13px] md:text-[14px]"
          >
            <Link to="/request-a-quote">Request a Quote</Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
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
