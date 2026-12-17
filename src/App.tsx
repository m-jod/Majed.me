/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import CapabilitiesSection from "./components/CapabilitiesSection";
import PersonalAiSection from "./components/PersonalAiSection";
import ContactFooter from "./components/ContactFooter";
import AdminDashboard from "./components/AdminDashboard";
import ErrorBoundary from "./components/ErrorBoundary";
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
  type ServiceRecord,
  type SiteConfigData,
} from "./data/siteData";
import { fetchPublicSiteState } from "./lib/siteApi";
import { resolveAssetUrl } from "./lib/assets";
import { normalizeWhatsappNumber } from "./lib/contact";

function normalizeServices(services: ServiceRecord[]) {
  return services
    .map((service) => ({
      ...service,
      title: service.title?.trim() ?? "",
      description: service.description?.trim() ?? "",
      iconName: service.iconName?.trim() || "Code2",
    }))
    .filter((service) => service.title && service.description);
}

function normalizeSiteConfig(config: SiteConfigData): SiteConfigData {
  const clean = (value: unknown, fallback: string) =>
    typeof value === "string" && value.trim() ? value.trim() : fallback;
  const defaultWhatsApp = normalizeWhatsappNumber(DEFAULT_SITE_CONFIG.contact.whatsapp);

  return {
    ...DEFAULT_SITE_CONFIG,
    ...config,
    hero: {
      ...DEFAULT_SITE_CONFIG.hero,
      ...config.hero,
      name: clean(config.hero?.name, DEFAULT_SITE_CONFIG.hero.name),
      title: clean(config.hero?.title, DEFAULT_SITE_CONFIG.hero.title),
      subtitle: clean(config.hero?.subtitle, DEFAULT_SITE_CONFIG.hero.subtitle),
      profileImage: resolveAssetUrl(config.hero?.profileImage),
    },
    contact: {
      ...DEFAULT_SITE_CONFIG.contact,
      ...config.contact,
      email: clean(config.contact?.email, DEFAULT_SITE_CONFIG.contact.email),
      whatsapp: normalizeWhatsappNumber(config.contact?.whatsapp) || defaultWhatsApp,
      linkedin: clean(config.contact?.linkedin, DEFAULT_SITE_CONFIG.contact.linkedin),
      github: clean(config.contact?.github, DEFAULT_SITE_CONFIG.contact.github),
    },
  };
}

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [services, setServices] = useState<ServiceRecord[]>(() => normalizeServices(DEFAULT_SERVICES));
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() => normalizeSiteConfig(DEFAULT_SITE_CONFIG));
  const [isSyncing, setIsSyncing] = useState(true);

  const refreshPublicData = useCallback(async () => {
    try {
      const data = await fetchPublicSiteState();
      if (data.services.length) setServices(normalizeServices(data.services));
      if (data.siteConfig) setSiteConfig(normalizeSiteConfig(data.siteConfig));
    } catch {
      // Keep bundled defaults if the API is unavailable.
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    if (isSyncing) return;
    const scrollToHash = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(top, 0), behavior: "auto" });
    };
    const frame = window.requestAnimationFrame(scrollToHash);
    const timer = window.setTimeout(scrollToHash, 250);
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", scrollToHash);
    };
  }, [isSyncing]);

  if (isAdmin) {
    return (
      <ErrorBoundary>
        <AdminDashboard onExit={() => setIsAdmin(false)} onDataChanged={refreshPublicData} />
      </ErrorBoundary>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <div className="min-h-screen bg-[#020617] font-sans text-slate-100 selection:bg-blue-500/30" aria-busy={isSyncing}>
          <Header config={siteConfig} isSyncing={isSyncing} onOpenAdmin={() => setIsAdmin(true)} />
          <main>
            <HeroSection config={siteConfig} />
            <CapabilitiesSection services={services} />
            <PersonalAiSection config={siteConfig} />
          </main>
          <ContactFooter config={siteConfig} />
        </div>
      </ErrorBoundary>
    </MotionConfig>
  );
}
