import { useState, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Moon, Sun } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { SocialRow } from "@/components/SocialRow";
import { themeStore } from "@/lib/theme";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Experience", href: "/experience" },
  { label: "Skills", href: "/skills" },
  { label: "Projects", href: "/projects" },
  { label: "Blogs", href: "/articles" },
  { label: "Awards", href: "/certificates" },
  { label: "Recommendations", href: "/recommendations" },
  // The contact form lives on the home page; this drops the visitor on it from any page
  { label: "Contact", href: "/#contact" },
];

const BrandMark = () => (
  <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-primary/20 bg-[linear-gradient(145deg,hsl(var(--primary)/0.16),hsl(var(--accent)/0.28))] shadow-soft">
    <svg viewBox="0 0 40 40" className="relative h-6 w-6 text-foreground" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10" cy="10" r="2.5" className="fill-current stroke-none text-primary" />
      <circle cx="10" cy="30" r="2.5" className="fill-current stroke-none text-primary" />
      <circle cx="30" cy="20" r="2.5" className="fill-current stroke-none text-secondary" />
      <path d="M12.8 10H22L14 20l8 10H12.8" />
      <path d="M12.5 30 27.5 20" className="opacity-60" />
    </svg>
  </div>
);

const ThemeToggle = ({ showLabel = false, className }: { showLabel?: boolean; className?: string }) => {
  const theme = useSyncExternalStore(themeStore.subscribe, themeStore.get, () => "light" as const);
  const isDark = theme === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size={showLabel ? "default" : "icon"}
      className={cn(showLabel && "w-full justify-between", "aria-pressed:bg-accent aria-pressed:text-accent-foreground", className)}
      onClick={themeStore.toggle}
      // A toggle keeps one accessible name and reports its state through aria-pressed;
      // the tooltip describes the action the click will take.
      aria-label="Dark mode"
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      {showLabel ? <span aria-hidden="true">Dark mode</span> : null}
    </Button>
  );
};

export const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  // A plain pathname must also be hash-free, or Home and Contact both claim /#contact
  const isActive = (href: string) =>
    href.includes("#")
      ? location.pathname === "/" && location.hash === href.slice(1)
      : location.pathname === href && !location.hash;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* The padding with matching negative margins gives the brand a 44px-tall hit area without moving it */}
          <Link to="/" className="-my-1 flex shrink-0 items-center gap-2.5 py-1" aria-label="Kuldeep Pal — Home">
            <BrandMark />
            <span className="text-[15px] font-semibold">Kuldeep Pal</span>
          </Link>

          <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  // Padding with matching negative margins: every link is a 44×44 hit area, in the same place
                  "-mx-1.5 px-1.5 py-3 text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? "text-foreground underline decoration-primary decoration-2 underline-offset-8"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {/* 14px between the icons, so their 44px hit areas never overlap */}
            <ThemeToggle className="hidden md:inline-flex" />
            <SocialRow size="sm" className="hidden gap-3.5 md:flex" />
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-expanded={isOpen}
                  aria-controls="mobile-nav"
                  aria-label={isOpen ? "Close menu" : "Open menu"}
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex w-72 flex-col gap-0 overflow-hidden" id="mobile-nav">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <SheetDescription className="sr-only">Links to every page and social profile.</SheetDescription>
                <div className="mt-6 shrink-0 border-b border-border pb-6">
                  <ThemeToggle showLabel />
                </div>
                {/* On a short landscape viewport the sheet still scrolls its links while the
                    close button and social row stay put. */}
                <div className="mt-6 min-h-0 overflow-y-auto overscroll-contain">
                  <nav className="flex flex-col gap-1" aria-label="Mobile">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                          isActive(link.href)
                            ? "bg-accent/50 text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                        aria-current={isActive(link.href) ? "page" : undefined}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>
                </div>
                <div className="mt-6 shrink-0 border-t border-border pt-6">
                  <SocialRow onNavigate={() => setIsOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};
