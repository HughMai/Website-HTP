"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AppWindow,
  Blinds,
  ChevronDown,
  Columns2,
  Columns3,
  DoorOpen,
  Fence,
  Menu,
  MessageCircle,
  Phone,
  Refrigerator,
  Settings,
  ShowerHead,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  HOTLINE_ROLES,
  MAIN_NAV,
  SITE,
  ZALO_URL,
  type NavChild,
  type NavItem,
} from "@/lib/site-data";

type NavItemWithChildren = NavItem & { children: NavChild[] };

function hasChildren(item: NavItem): item is NavItemWithChildren {
  return Array.isArray(item.children) && item.children.length > 0;
}

/**
 * Only the Sản Phẩm menu carries icons and descriptions, so it renders as a
 * card grid (3×3 on desktop, two-up in the phone sheet). Bảng Giá and Dịch Vụ
 * stay plain text lists.
 */
function hasThumbnails(item: NavItemWithChildren) {
  return item.children.some((c) => c.icon || c.desc);
}

// Blinds reads as a roller shutter, Columns3 as the vertical slats of a cửa
// kéo, AppWindow as a glazed frame; for the glass lines, a two-door cabinet,
// a railing, two panes, a door and a shower. Icons, not photos: a 64px crop of
// a whole shopfront has no legible subject and just looks blurry.
const NAV_ICONS = {
  "cua-cuon": Blinds,
  "cua-keo": Columns3,
  "nhom-kinh": AppWindow,
  "tu-kinh": Refrigerator,
  "lan-can": Fence,
  "vach-kinh": Columns2,
  "cua-kinh": DoorOpen,
  "phong-tam": ShowerHead,
  "phu-kien": Settings,
} as const;

function NavIcon({
  icon,
  className,
}: {
  icon: NavChild["icon"];
  className?: string;
}) {
  const Icon = icon ? NAV_ICONS[icon] : Settings;
  return <Icon className={className} aria-hidden />;
}

/**
 * `overBrandBand`: the page opens on a white brand band ([data-brand-bar], the homepage's
 * HomeBrandBand, Hughie 14/11/2026). While the band is on screen the bar is clear, uses its
 * light-page colours, and hides its own small logo, so the page never shows two logos at once;
 * once the band scrolls away it is the usual white bar with the logo, like the ad pages'
 * CompactBar.
 */
export function Navbar({ overBrandBand = false }: { overBrandBand?: boolean } = {}) {
  const [pastTop, setScrolled] = React.useState(false);
  // Starts true so the first paint already matches the band.
  const [bandInView, setBandInView] = React.useState(overBrandBand);
  const scrolled = pastTop || bandInView;
  const [open, setOpen] = React.useState(false);
  const [openMenu, setOpenMenu] = React.useState<string | null>(null);
  const pathname = usePathname();

  // A passive scroll listener rather than framer-motion's useScroll: the Navbar is on every
  // page but the homepage is the only one that animates anything else, so importing the
  // library here shipped it to ~150 pages that never needed it.
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (!overBrandBand) return;
    // Watch the band's logo, not the whole band, so the bar's own logo takes over the moment
    // the big one slides under the bar's 80px row.
    const band = document.querySelector("[data-brand-bar] img") ?? document.querySelector("[data-brand-bar]");
    if (!band) {
      setBandInView(false);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setBandInView(entry.isIntersecting), {
      rootMargin: "-80px 0px 0px 0px",
    });
    io.observe(band);
    return () => io.disconnect();
  }, [overBrandBand]);

  // Close any open dropdown when the route changes
  React.useEffect(() => {
    setOpenMenu(null);
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("#")[0]) && href !== "/#lien-he";

  const primaryHotline = SITE.hotlines[0];
  const [quoteLine, otherLine] = HOTLINE_ROLES;

  return (
    <header
      className={cn(
        // htp-nav-enter (globals.css): the slide-down entrance, in CSS so it also runs, and
        // ends visible, without JavaScript.
        "htp-nav-enter fixed inset-x-0 top-0 z-50 transition-all duration-300",
        // Phones: clear, so the band's logo can sit beside the menu button. md and up the bar
        // carries the links, so it is solid white over the band (its content starts below the
        // bar's row) and the band never scrolls underneath readable text.
        bandInView
          ? "border-b border-transparent bg-transparent md:bg-white"
          : scrolled
          ? "glass border-b border-brand/10 shadow-[0_6px_24px_-12px_rgba(10,37,64,0.18)] backdrop-blur-md"
          : "bg-brand/35 border-b border-white/10 backdrop-blur-md"
      )}
      aria-label="Thanh điều hướng chính"
      onMouseLeave={() => setOpenMenu(null)}
    >
      <div className="container flex h-16 items-center justify-between gap-3 md:h-20">
        {/* Logo */}
        <Link
          href="/"
          className={cn(
            "flex shrink-0 items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
            scrolled
              ? "focus-visible:ring-brand"
              : "focus-visible:ring-white focus-visible:ring-offset-brand",
            // The brand band's big logo is on screen; `invisible` also drops it from the tab order.
            bandInView && "invisible"
          )}
          aria-label="Về trang chủ"
        >
          {/* The HTP DOOR wordmark carries the name. It is drawn on white, so it sits on a
              white tile over the navy bar (and blends in once the bar turns white). */}
          <span className="inline-flex items-center rounded-lg bg-white px-1.5 py-0.5 shadow-sm">
            <Logo height={44} alt={`${SITE.brand} — Logo`} className="h-10 w-auto md:h-11" />
          </span>
        </Link>

        {/* Desktop nav */}
        <nav
          className="hidden items-center gap-0.5 lg:flex"
          aria-label="Liên kết điều hướng"
        >
          {MAIN_NAV.map((item) => {
            const active = isActive(item.href);
            const itemClass = cn(
              "relative inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-2",
              scrolled
                ? active
                  ? "text-brand focus-visible:ring-brand"
                  : "text-brand/70 hover:text-brand focus-visible:ring-brand"
                : active
                ? "text-white focus-visible:ring-white focus-visible:ring-offset-brand"
                : "text-white/75 hover:text-white focus-visible:ring-white focus-visible:ring-offset-brand"
            );

            if (!hasChildren(item)) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={itemClass}
                  onMouseEnter={() => setOpenMenu(null)}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-amber-400" />
                  )}
                </Link>
              );
            }

            const isOpen = openMenu === item.label;
            return (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={() => setOpenMenu(item.label)}
              >
                <Link
                  href={item.href}
                  className={itemClass}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform",
                      isOpen && "rotate-180"
                    )}
                    aria-hidden
                  />
                  {active && (
                    <span className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-amber-400" />
                  )}
                </Link>

                {isOpen && (
                  <div
                    className={cn(
                      "htp-nav-drop absolute left-0 top-full pt-2",
                      // 680px still ends inside a 1024px window from where Sản Phẩm sits.
                      hasThumbnails(item) ? "w-[680px]" : "min-w-[248px]"
                    )}
                  >
                    <ul
                      className={cn(
                        "overflow-hidden rounded-xl border border-brand/10 bg-white p-1.5 shadow-[0_18px_40px_-16px_rgba(10,37,64,0.35)]",
                        // Icon menus go three-up; plain text menus stay a list.
                        hasThumbnails(item) && "grid grid-cols-3 gap-1.5 p-2"
                      )}
                    >
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            // A /san-pham#… link on /san-pham itself keeps the route, so close here.
                            onClick={() => setOpenMenu(null)}
                            className={cn(
                              "group/mi rounded-lg transition-colors hover:bg-brand-50",
                              hasThumbnails(item)
                                ? "flex min-h-[44px] gap-3 p-2"
                                : "flex min-h-[44px] items-center px-3 text-sm font-medium text-brand/80 hover:text-brand"
                            )}
                          >
                            {hasThumbnails(item) && (
                              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand transition-colors group-hover/mi:bg-brand group-hover/mi:text-white">
                                <NavIcon icon={child.icon} className="h-5 w-5" />
                              </span>
                            )}
                            {hasThumbnails(item) ? (
                              <span className="min-w-0">
                                <span className="block text-sm font-semibold text-brand">
                                  {child.label}
                                </span>
                                {child.desc && (
                                  <span className="mt-0.5 block text-xs leading-snug text-brand/60">
                                    {child.desc}
                                  </span>
                                )}
                              </span>
                            ) : (
                              child.label
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* CTA */}
        <div className="flex shrink-0 items-center gap-2">
          <Button
            asChild
            size="sm"
            className={cn(
              "hidden sm:inline-flex",
              scrolled
                ? "bg-amber-400 text-brand hover:bg-amber-300"
                : "border border-white/30 bg-white/10 text-white hover:bg-white hover:text-brand"
            )}
            aria-label={`Gọi hotline ${primaryHotline}`}
          >
            <a href={`tel:${primaryHotline.replace(/\s/g, "")}`}>
              <Phone className="h-4 w-4" aria-hidden />
              {primaryHotline}
            </a>
          </Button>

          {/* Mobile menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className={cn(
                  "lg:hidden",
                  !scrolled &&
                    "border-white/30 bg-white/10 text-white hover:bg-white hover:text-brand"
                )}
                aria-label="Mở menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-[86vw] max-w-sm flex-col overflow-y-auto"
            >
              <SheetHeader>
                <SheetTitle>{SITE.brand}</SheetTitle>
                <p className="text-sm text-muted-foreground">{SITE.tagline}</p>
              </SheetHeader>

              <nav className="flex flex-1 flex-col gap-1 px-3 pb-4">
                {MAIN_NAV.map((item) => (
                  <div key={item.href}>
                    <SheetClose asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          "block rounded-lg px-4 py-3 text-left text-base font-semibold transition-colors",
                          isActive(item.href)
                            ? "bg-brand text-white"
                            : "text-brand hover:bg-brand-50"
                        )}
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                    {hasChildren(item) && (
                      <ul
                        className={cn(
                          "mb-1",
                          hasThumbnails(item)
                            ? "mt-1 grid grid-cols-2 gap-2 px-1"
                            : "ml-3 border-l border-brand/15 pl-3"
                        )}
                      >
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <SheetClose asChild>
                              <Link
                                href={child.href}
                                className={cn(
                                  "transition-colors hover:bg-brand-50 hover:text-brand",
                                  hasThumbnails(item)
                                    ? "block overflow-hidden rounded-xl border border-brand/10"
                                    : "flex min-h-[44px] items-center rounded-lg px-3 text-sm text-brand/70"
                                )}
                              >
                                {hasThumbnails(item) ? (
                                  <span className="flex min-h-[44px] items-center gap-3 p-3">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand">
                                      <NavIcon icon={child.icon} className="h-5 w-5" />
                                    </span>
                                    <span className="text-sm font-semibold text-brand">
                                      {child.label}
                                    </span>
                                  </span>
                                ) : (
                                  child.label
                                )}
                              </Link>
                            </SheetClose>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </nav>

              {/* Each number says what it is for (HOTLINE_ROLES, as in the footer), so the
                  caller reaches the right person first try. The quote line leads, with Zalo
                  on the same number next to it; the second number follows. data-track:
                  LeadClickTracker reports these taps as the menu's. */}
              <div
                className="sticky bottom-0 grid gap-2 border-t border-brand/10 bg-white px-3 py-4"
                data-track="mobile_menu"
              >
                <a
                  href={`tel:${quoteLine.number.replace(/\s/g, "")}`}
                  className="flex min-h-12 items-center justify-center gap-3 rounded-lg bg-brand px-4 py-2 text-white hover:bg-brand-600"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="flex flex-col items-start leading-tight">
                    <span className="text-sm font-medium text-white/75">{quoteLine.role}</span>
                    <span className="text-base font-semibold">{quoteLine.number}</span>
                  </span>
                </a>
                <a
                  href={ZALO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#0068FF] px-4 py-2 text-base font-semibold text-white hover:bg-[#0057D6]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden />
                  Chat Zalo
                </a>
                <a
                  href={`tel:${otherLine.number.replace(/\s/g, "")}`}
                  className="flex min-h-12 items-center justify-center gap-3 rounded-lg border border-brand/25 px-4 py-2 text-brand hover:bg-brand-50"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="flex flex-col items-start leading-tight">
                    <span className="text-sm font-medium text-brand/70">{otherLine.role}</span>
                    <span className="text-base font-semibold">{otherLine.number}</span>
                  </span>
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
