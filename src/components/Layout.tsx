import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  Menu,
  Home,
  Info,
  Mail,
  Lock,
  FileText,
  BookOpen,
  LayoutGrid,
  Instagram,
  Youtube,
  Twitter,
  Pin,
} from "lucide-react";
import logo from "@/assets/logo-small.png";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { OptimizedImage } from "./OptimizedImage";
import { SocialShare } from "./SocialShare";
import { ThemeToggle } from "./ThemeToggle";
import { WheelArt } from "@/components/depth/WheelArt";
import {
  BLOG_INDEX_PATH,
  WHEEL_HUB_PATH,
  comparisonLinks,
  originalContentLinks,
  teamAuthorFooterLinks,
  tutorialLinks,
  caseStudyLinks,
  getFeaturedWheelLinks,
} from "@/lib/siteInternalLinks";
import { SITE_SOCIAL_LINKS } from "@/lib/teamLinks";
import { openCookieSettings } from "@/lib/cookieConsentEvents";
import { contrastForeground, contrastForegroundHslTriplet } from "@/lib/contrastColor";
import { useStreamerMode } from "@/lib/useStreamerMode";
import { CONTACT_EMAIL } from "@/lib/schema";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { streamerMode, streamBg } = useStreamerMode();
  const streamFg = streamerMode ? contrastForeground(streamBg) : undefined;
  // Every Tailwind text-foreground / text-muted-foreground utility under
  // the chroma background reads these CSS variables, so overriding them
  // keeps all of that text readable against whatever color is picked,
  // instead of patching each label's className individually. Set as an
  // inline style on the chroma wrapper below (not on document.documentElement)
  // so the override stays scoped to the wheel page and does not leak into
  // fixed overlays mounted outside it, like the cookie consent banner, which
  // keep their own real theme background and must keep reading the real
  // theme foreground.
  const streamFgTriplet = streamerMode
    ? contrastForegroundHslTriplet(streamBg)
    : undefined;

  const isActive = (path: string) => {
    if (path === BLOG_INDEX_PATH) {
      return (
        location.pathname === BLOG_INDEX_PATH ||
        location.pathname.startsWith(`${BLOG_INDEX_PATH}/`)
      );
    }
    return location.pathname === path;
  };

  const navLinks = [
    { to: "/", label: "Home", icon: Home },
    { to: WHEEL_HUB_PATH, label: "All Wheels", icon: LayoutGrid },
    { to: "/about-us", label: "About", icon: Info },
    { to: BLOG_INDEX_PATH, label: "Blog", icon: BookOpen },
    { to: "/contact-us", label: "Contact", icon: Mail },
    { to: "/privacy-policy", label: "Privacy", icon: Lock },
    { to: "/disclaimer", label: "Disclaimer", icon: FileText },
  ];

  const socialIconByLabel: Record<
    (typeof SITE_SOCIAL_LINKS)[number]["label"],
    typeof Pin
  > = {
    Pinterest: Pin,
    Instagram: Instagram,
    X: Twitter,
    YouTube: Youtube,
  };

  const socialLinks = SITE_SOCIAL_LINKS.map((link) => ({
    ...link,
    icon: socialIconByLabel[link.label],
  }));

  const footerLinkClass =
    "text-[0.95rem] leading-snug text-muted-foreground hover:text-foreground hover:underline underline-offset-4 decoration-primary decoration-2 inline-block py-1.5";

  const footerLinks = [
    { to: "/", label: "Home" },
    { to: WHEEL_HUB_PATH, label: "All Spin Wheels" },
    { to: "/about-us", label: "About Us" },
    { to: BLOG_INDEX_PATH, label: "Blog" },
    { to: "/contact-us", label: "Contact" },
  ];

  const legalLinks = [
    { to: "/privacy-policy", label: "Privacy Policy" },
    { to: "/cookie-policy", label: "Cookie Policy" },
    { to: "/terms-and-conditions", label: "Terms & Conditions" },
    { to: "/disclaimer", label: "Disclaimer" },
  ];

  const resourceLinks = [
    ...originalContentLinks,
    ...tutorialLinks,
    ...comparisonLinks,
    ...caseStudyLinks,
  ];

  if (streamerMode) {
    return (
      <div
        className="min-h-screen flex flex-col"
        data-stream-layout
        data-stream-bg={streamBg}
        data-stream-fg={streamFg}
        style={{
          backgroundColor: streamBg,
          color: streamFg,
          "--stream-bg": streamBg,
          "--stream-fg": streamFg,
          "--foreground": streamFgTriplet,
          "--card-foreground": streamFgTriplet,
          "--muted-foreground": streamFgTriplet,
          "--popover-foreground": streamFgTriplet,
        } as React.CSSProperties}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          Skip to content
        </a>
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 flex flex-col items-center justify-center py-4 px-2"
        >
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        Skip to content
      </a>
      <header className="bg-background border-b sticky top-0 z-50">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-[4.75rem]">
            {/* Logo. Larger on small screens for readability */}
            <Link
              to="/"
              className="flex items-center gap-2 sm:gap-2.5 group relative shrink min-w-0"
            >
              <div className="relative flex items-center justify-center flex-shrink-0">
                <div className="dz-turn--page">
                  <OptimizedImage
                    src={logo}
                    alt="Online Spin Wheel Logo - Spin Wheel Decision Maker"
                    width={56}
                    height={56}
                    className="h-11 w-11 lg:h-12 lg:w-12 object-contain transition-[rotate] duration-700 ease-out group-hover:[rotate:180deg]"
                    loading="eager"
                    fetchPriority="high"
                  />
                </div>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="dz-font text-[1.35rem] lg:text-2xl font-extrabold tracking-tight leading-none text-foreground whitespace-nowrap">
                  Online Spin Wheel
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
              {navLinks.map((link) => {
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    aria-current={active ? "page" : undefined}
                    className={`px-3 xl:px-4 py-2 rounded-full font-semibold text-[0.95rem] whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? "bg-foreground text-background"
                        : "text-foreground/80 hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    <span>{link.label}</span>
                  </Link>
                );
              })}
              <div className="flex items-center gap-2 ml-2">
                <ThemeToggle />
                <SocialShare />
              </div>
            </div>

            {/* Mobile Actions - Theme Toggle & Menu */}
            <div className="flex items-center gap-2 lg:hidden">
              <ThemeToggle />
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-11 w-11"
                    aria-label="Open menu"
                  >
                    <Menu className="h-5 w-5 sm:h-6 sm:w-6 transition-transform" aria-hidden="true" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="w-[85vw] max-w-[340px] sm:w-[340px] flex flex-col"
                >
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                      <div className="dz-turn--page">
                        <OptimizedImage
                          src={logo}
                          alt="Online Spin Wheel Logo"
                          width={40}
                          height={40}
                          className="h-10 w-10"
                          loading="eager"
                        />
                      </div>
                      <span className="dz-font font-extrabold text-xl tracking-tight">Online Spin Wheel</span>
                    </SheetTitle>
                  </SheetHeader>

                  {/* Navigation Links */}
                  <div className="flex flex-col gap-1 mt-6 -mx-2">
                    {navLinks.map((link) => {
                      const Icon = link.icon;
                      const active = isActive(link.to);
                      return (
                        <Link
                          key={link.to}
                          to={link.to}
                          onClick={() => setMobileMenuOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`dz-font flex items-center gap-4 px-4 py-3 rounded-2xl text-xl font-bold transition-colors duration-150 ${
                            active
                              ? "bg-foreground text-background"
                              : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <Icon className="h-5 w-5 flex-shrink-0" />
                          <span>{link.label}</span>
                        </Link>
                      );
                    })}
                  </div>

                  {/* Contact Info - Bottom */}
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="p-4 rounded-2xl border">
                      <p className="text-xs text-center text-muted-foreground mb-1">
                        Need help? Contact us
                      </p>
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="text-sm font-semibold text-primary hover:underline block text-center"
                      >
                        {CONTACT_EMAIL}
                      </a>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>

      {/* The page ends on the top edge of a giant wheel. The footer is always dark, in both themes. */}
      <footer className="dark mt-16 sm:mt-24 text-foreground">
        <div className="dz-arc" aria-hidden="true">
          <WheelArt slices={48} hub={false} turn="none" className="dz-arc__wheel" />
        </div>
        <div className="bg-background -mt-px">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 sm:gap-10 lg:gap-8 pt-6 pb-12 md:pb-20">
            {/* Column 1: Brand + contact */}
            <div className="sm:col-span-2 lg:col-span-1">
              <Link to="/" className="inline-flex items-center gap-2 mb-4 group">
                <div className="dz-turn--page">
                  <OptimizedImage
                    src={logo}
                    alt="Online Spin Wheel - Free Spin Wheel Tool"
                    width={40}
                    height={40}
                    className="h-12 w-12 transition-[rotate] duration-700 ease-out group-hover:[rotate:180deg]"
                  />
                </div>
                <span className="dz-font font-extrabold text-xl tracking-tight text-foreground">Online Spin Wheel</span>
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Making Decisions Fun, One Spin at a Time. The ultimate spin
                wheel tool for random, fair, and exciting choices.
              </p>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs text-muted-foreground">
                  Online & Ready to Spin
                </span>
              </div>
              <div className="mt-5">
                <h3 className="sr-only">Follow Online Spin Wheel</h3>
                <div className="flex flex-wrap items-center gap-2">
                  {socialLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Follow Online Spin Wheel on ${link.label}`}
                        title={link.label}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground transition-colors duration-150 hover:bg-primary hover:border-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </div>
              <div className="mt-6">
                <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-foreground">
                  <Mail className="h-4 w-4 text-primary" />
                  Get in Touch
                </h3>
                <div>
                  <p className="text-xs text-muted-foreground mb-2">
                    Email us at:
                  </p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-sm font-semibold text-primary hover:underline flex items-center gap-2"
                  >
                    <Mail className="h-4 w-4 flex-shrink-0" />
                    <span className="break-all">{CONTACT_EMAIL}</span>
                  </a>
                </div>
                <p className="text-sm text-muted-foreground mt-3">
                  We typically respond within 24-48 hours
                </p>
              </div>
            </div>

            {/* Column 2: Quick Links + Team */}
            <div>
              <h3 className="font-bold text-lg mb-4 text-foreground">
                Quick Links
              </h3>
              <ul className="space-y-0.5">
                {footerLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={footerLinkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <h3 className="font-bold text-lg mb-3 mt-6 text-foreground">
                Team
              </h3>
              <ul className="space-y-0.5">
                {teamAuthorFooterLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={footerLinkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Featured Wheels (list and reasons in siteInternalLinks.ts) */}
            <div>
              <h3 className="font-bold text-lg mb-4 text-foreground">
                Featured Wheels
              </h3>
              <ul className="space-y-0.5">
                {getFeaturedWheelLinks().map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={footerLinkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Resources */}
            <div>
              <h3 className="font-bold text-lg mb-4 text-foreground">
                Resources
              </h3>
              <ul className="space-y-0.5">
                {resourceLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={footerLinkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 5: Legal */}
            <div>
              <h3 className="font-bold text-lg mb-4 text-foreground">
                Legal
              </h3>
              <ul className="space-y-0.5">
                {legalLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={footerLinkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a href="/sitemap.xml" className={footerLinkClass}>
                    Sitemap
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-border/50 py-4 sm:py-6">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-center">
              <p className="text-xs sm:text-sm text-muted-foreground">
                © {new Date().getFullYear()} Online Spin Wheel. All rights reserved.
              </p>
              <button
                type="button"
                onClick={openCookieSettings}
                className="text-xs sm:text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
              >
                Cookie settings
              </button>
            </div>
          </div>
        </div>

        </div>
      </footer>
    </div>
  );
};
