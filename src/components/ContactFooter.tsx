import { ArrowUpLeft, Mail, MessageCircle, Phone } from "lucide-react";
import {
  buildContactLinks,
  DEFAULT_SITE_CONFIG,
  SiteConfigData,
} from "../data/siteData";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface ContactFooterProps {
  config?: SiteConfigData;
}

export default function ContactFooter({
  config = DEFAULT_SITE_CONFIG,
}: ContactFooterProps) {
  const links = buildContactLinks(config);

  return (
    <footer
      id="contact"
      className="overflow-hidden border-t border-[#14254E] bg-[#050E22] text-white scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col justify-between gap-2 border-b border-white/12 pb-6 sm:flex-row sm:items-baseline">
          <h2 className="font-display text-lg font-bold text-white">
            حسابات التواصل المباشر
          </h2>
          <p className="text-xs font-medium text-[#C2D2EE]">
            اضغط على أي وسيلة للدخول والتواصل مباشرة
          </p>
        </div>

        {/* Prominent Separated WhatsApp Card */}
        <a
          href={links.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-7 flex flex-col justify-between gap-4 rounded-xl border border-[#22C55E]/40 bg-gradient-to-l from-[#127A43] to-[#0E6437] p-5 text-white shadow-[0_14px_34px_-14px_rgba(18,122,67,0.75)] transition-colors hover:from-[#158A4C] hover:to-[#117340] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86EFAC] sm:flex-row sm:items-center sm:p-6"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
              <MessageCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#DCFCE7]">
                واتساب مباشر · القناة الأسرع للرد والاتفاق النهائي
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 font-display text-lg font-bold text-white">
                <span>تواصل عبر واتساب</span>
                <span dir="ltr" className="text-base font-semibold tabular-nums text-[#DCFCE7]">
                  ({links.phone})
                </span>
              </div>
            </div>
          </div>

          <span className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-[#0B4627] transition-colors group-hover:bg-[#F0FDF4] whitespace-nowrap shrink-0">
            <span>ابدأ المحادثة الآن</span>
            <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
          </span>
        </a>

        {/* Separated Contact Cards: Phone, Email, TikTok, Instagram */}
        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Direct Phone Call */}
          <a
            href={links.phoneHref}
            target="_top"
            className="group flex min-h-[76px] items-center justify-between gap-3 rounded-lg border border-white/15 bg-white/[0.04] p-4 transition-colors hover:border-[#60A5FA] hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#C2D2EE]">
                <Phone className="h-3.5 w-3.5 text-[#7EB2FF]" aria-hidden="true" />
                <span>اتصال مباشر (الجوال)</span>
              </div>
              <div
                dir="ltr"
                className="mt-1.5 text-sm font-semibold tabular-nums text-white transition-colors group-hover:text-[#93C5FD]"
              >
                {links.phone}
              </div>
            </div>
            <ArrowUpLeft
              className="h-4 w-4 shrink-0 text-[#B8CAE8] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#93C5FD]"
              aria-hidden="true"
            />
          </a>

          {/* Email */}
          <a
            href={links.emailHref}
            className="group flex min-h-[76px] items-center justify-between gap-3 rounded-lg border border-white/15 bg-white/[0.04] p-4 transition-colors hover:border-[#60A5FA] hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#C2D2EE]">
                <Mail className="h-3.5 w-3.5 text-[#7EB2FF]" aria-hidden="true" />
                <span>البريد الإلكتروني</span>
              </div>
              <div
                dir="ltr"
                className="mt-1.5 truncate text-sm font-semibold text-white transition-colors group-hover:text-[#93C5FD]"
              >
                {links.email}
              </div>
            </div>
            <ArrowUpLeft
              className="h-4 w-4 shrink-0 text-[#B8CAE8] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#93C5FD]"
              aria-hidden="true"
            />
          </a>

          {/* TikTok */}
          <a
            href={links.tiktokHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[76px] items-center justify-between gap-3 rounded-lg border border-white/15 bg-white/[0.04] p-4 transition-colors hover:border-[#60A5FA] hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#C2D2EE]">
                <TikTokIcon className="h-3.5 w-3.5 text-[#7EB2FF]" />
                <span>تيك توك</span>
              </div>
              <div
                dir="ltr"
                className="mt-1.5 truncate text-sm font-semibold text-white transition-colors group-hover:text-[#93C5FD]"
              >
                @{links.handle}
              </div>
            </div>
            <ArrowUpLeft
              className="h-4 w-4 shrink-0 text-[#B8CAE8] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#93C5FD]"
              aria-hidden="true"
            />
          </a>

          {/* Instagram */}
          <a
            href={links.instagramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[76px] items-center justify-between gap-3 rounded-lg border border-white/15 bg-white/[0.04] p-4 transition-colors hover:border-[#60A5FA] hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#C2D2EE]">
                <InstagramIcon className="h-3.5 w-3.5 text-[#7EB2FF]" />
                <span>إنستغرام</span>
              </div>
              <div
                dir="ltr"
                className="mt-1.5 truncate text-sm font-semibold text-white transition-colors group-hover:text-[#93C5FD]"
              >
                @{links.handle}
              </div>
            </div>
            <ArrowUpLeft
              className="h-4 w-4 shrink-0 text-[#B8CAE8] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#93C5FD]"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Bottom Copyright & Touch-Friendly Footer Navigation */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/12 pt-5 text-sm text-[#C2D2EE] sm:flex-row">
          <div className="text-xs sm:text-sm">
            © {new Date().getFullYear()} {config.ownerName}
          </div>
          <nav
            aria-label="روابط التذييل"
            className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
          >
            <a
              href="#about"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-[#D5E2F7] transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              نبذة
            </a>
            <a
              href="#services"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-[#D5E2F7] transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              الخدمات
            </a>
            <a
              href="#workflow"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-[#D5E2F7] transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              خطوات العمل
            </a>
            <a
              href="#assistant"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-[#D5E2F7] transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              المساعد
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
