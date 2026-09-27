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
  { to: "/admin", label: "Admin" },
] as const;

function Wordmark() {
  const siteSettings = useSiteSettings();

  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label={siteSettings.companyName}>
      <img
        src="/velora-logo-cropped.png"
        alt={siteSettings.companyName}
        className="h-10 w-auto max-w-[220px] object-contain sm:h-[60px] sm:max-w-[320px] md:h-[56px] md:max-w-[280px] lg:h-[64px] lg:max-w-[340px]"
      />
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 md:px-[24px] lg:px-[40px] md:py-[16px] lg:py-[18px] gap-2 lg:gap-4">
        <Wordmark />

        <nav
          aria-label="Main"
          className="hidden md:flex shrink-0 items-center gap-0 lg:gap-1 bg-[#f2f1ec] rounded-full p-1 lg:p-[5px] lg:absolute lg:left-1/2 lg:-translate-x-1/2"
        >
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-full px-2.5 py-1.5 lg:px-[18px] lg:py-[9px] text-[12px] lg:text-[14px] font-semibold text-black transition-colors"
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
            className="hidden md:inline-flex shrink-0 bg-[#FFC300] text-[#000814] border border-[#000814] hover:bg-[#000814] hover:text-[#FFFFFF] transition-colors duration-200 ease-out rounded-full px-4 md:px-[20px] lg:px-[26px] h-auto py-2 md:py-[10px] lg:py-[12px] shadow-none font-semibold text-[13px] md:text-[14px]"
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
                <Button
                  asChild
                  className="mt-4 bg-[#FFC300] text-[#000814] border border-[#000814] hover:bg-[#000814] hover:text-[#FFFFFF] transition-colors duration-200 ease-out"
                >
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
