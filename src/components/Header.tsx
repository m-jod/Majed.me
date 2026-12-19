import { MouseEvent, useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowUpLeft, Menu, X } from "lucide-react";
import { DEFAULT_SITE_CONFIG } from "../data/siteData";

const NAV_LINKS = [
  { href: "#about", label: "نبذة" },
  { href: "#services", label: "الخدمات" },
  { href: "#workflow", label: "خطوات العمل" },
  { href: "#assistant", label: "المساعد" },
  { href: "#contact", label: "التواصل" },
];

interface HeaderProps {
  ownerName?: string;
  isSyncing?: boolean;
}

export default function Header({
  ownerName = DEFAULT_SITE_CONFIG.ownerName,
  isSyncing = false,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const handleMobileNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    event.preventDefault();
    document.body.style.overflow = "";
    setMobileOpen(false);
    const targetId = href.replace(/^#/, "");
    requestAnimationFrame(() => {
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", href);
      }
    });
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/12 bg-[#06122B] shadow-[0_6px_24px_-12px_rgba(2,8,24,0.8)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#about"
            className="inline-flex items-center gap-3 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded"
          >
            {!logoError ? (
              <img
                src="/assets/aistudio/IMG_0638_0074cae5.jpeg"
                alt={ownerName}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-9 w-9 shrink-0 rounded-lg border border-white/25 object-cover object-top"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-[#1D56FF] text-sm font-bold text-white">
                {ownerName.trim().slice(0, 1) || "م"}
              </span>
            )}
            <span>{ownerName}</span>
          </a>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D5E2F7]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#assistant"
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#1D56FF] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#3B71FF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              تحدث معي
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={mobileOpen}
              className="relative z-50 inline-flex h-11 w-11 touch-manipulation select-none items-center justify-center rounded-lg border border-white/20 bg-[#0D1E45] text-white md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Scroll Progress / Initial Sync Track */}
        <div className="relative h-[2px] w-full bg-white/10">
          <motion.div
            aria-hidden="true"
            style={{ scaleX, transformOrigin: "100% 50%" }}
            className="h-full w-full bg-gradient-to-l from-[#1D56FF] via-[#60A5FA] to-[#93C5FD]"
          />
          {isSyncing && (
            <div
              role="status"
              aria-label="جاري تحديث بيانات الموقع"
              className="absolute inset-0 animate-pulse bg-gradient-to-l from-[#60A5FA] via-[#1D56FF] to-[#60A5FA]"
            />
          )}
        </div>
      </header>

      {/* Mobile Full-Screen Opaque Overlay Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="القائمة الجانبية"
        >
          <button
            type="button"
            aria-label="إغلاق القائمة الجانبية"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 h-full w-full bg-[#030A18]/92"
          />

          <div className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col border-l border-white/15 bg-[#06122B] px-5 py-4 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/12 pb-3.5">
              <div className="flex items-center gap-2.5">
                {!logoError ? (
                  <img
                    src="/assets/aistudio/IMG_0638_0074cae5.jpeg"
                    alt={ownerName}
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="h-8 w-8 rounded-lg border border-white/25 object-cover object-top"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-[#1D56FF] text-xs font-bold">
                    {ownerName.trim().slice(0, 1) || "م"}
                  </span>
                )}
                <span className="font-display text-sm font-bold text-white">
                  {ownerName}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="إغلاق القائمة"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav className="mt-3 flex flex-col gap-1" aria-label="روابط القائمة الجانبية">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleMobileNavigate(e, link.href)}
                  className="flex min-h-[42px] items-center rounded-lg px-3 py-2 text-sm font-medium text-[#E2ECFC] transition-colors hover:bg-white/10 hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="mt-4 border-t border-white/12 pt-4">
              <a
                href="#assistant"
                onClick={(e) => handleMobileNavigate(e, "#assistant")}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1D56FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3B71FF]"
              >
                <span>تحدث مع المساعد</span>
                <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
