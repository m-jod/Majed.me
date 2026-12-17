/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import CapabilitiesSection from './components/CapabilitiesSection';
import PersonalAiSection from './components/PersonalAiSection';
import ContactFooter from './components/ContactFooter';
import AdminDashboard from './components/AdminDashboard';
import ErrorBoundary from './components/ErrorBoundary';
import { getPublicSiteState } from './lib/siteService';
import { DEFAULT_SERVICES, DEFAULT_SITE_CONFIG } from './data/defaultData';
import type { ServiceItem, SiteConfig } from './types';
import { normalizeWhatsappNumber } from './lib/contact';
import { resolveAssetUrl } from './lib/assets';

function normalizeConfig(config: SiteConfig): SiteConfig {
  return {
    ...DEFAULT_SITE_CONFIG,
    ...config,
    hero: {
      ...DEFAULT_SITE_CONFIG.hero,
      ...config.hero,
      imageUrl: resolveAssetUrl(config.hero?.imageUrl || DEFAULT_SITE_CONFIG.hero.imageUrl),
    },
    contact: {
      ...DEFAULT_SITE_CONFIG.contact,
      ...config.contact,
      whatsapp: normalizeWhatsappNumber(config.contact?.whatsapp) || DEFAULT_SITE_CONFIG.contact.whatsapp,
    },
    skills: Array.isArray(config.skills) && config.skills.length ? config.skills : DEFAULT_SITE_CONFIG.skills,
  };
}

export default function App() {
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => normalizeConfig(DEFAULT_SITE_CONFIG));
  const [isSyncing, setIsSyncing] = useState(true);
  const [view, setView] = useState<'public' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'public',
  );

  const refreshPublicData = useCallback(async () => {
    try {
      const state = await getPublicSiteState();
      setServices(state.services.length ? state.services : DEFAULT_SERVICES);
      setSiteConfig(normalizeConfig(state.config));
    } catch (error) {
      console.warn('Using bundled site data:', error);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const syncViewWithHash = () => {
      setView(window.location.hash === '#admin' ? 'admin' : 'public');
    };
    window.addEventListener('hashchange', syncViewWithHash);
    window.addEventListener('popstate', syncViewWithHash);
    return () => {
      window.removeEventListener('hashchange', syncViewWithHash);
      window.removeEventListener('popstate', syncViewWithHash);
    };
  }, []);

  useEffect(() => {
    if (isSyncing || view !== 'public') return;
    const scrollToHash = () => {
      const id = window.location.hash.slice(1);
      if (!id || id === 'admin') return;
      const target = document.getElementById(id);
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'auto' });
    };
    const frame = window.requestAnimationFrame(scrollToHash);
    const timer = window.setTimeout(scrollToHash, 250);
    window.addEventListener('hashchange', scrollToHash);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener('hashchange', scrollToHash);
    };
  }, [isSyncing, view]);

  useEffect(() => {
    if (view !== 'public') return;
    let isMounted = true;
    const timeoutId = window.setTimeout(() => {
      if (isMounted) setIsSyncing(false);
    }, 800);
    getPublicSiteState()
      .then((state) => {
        if (!isMounted) return;
        setServices(state.services.length ? state.services : DEFAULT_SERVICES);
        setSiteConfig(normalizeConfig(state.config));
      })
      .catch((error) => {
        console.warn('Using bundled site data:', error);
      })
      .finally(() => {
        if (isMounted) {
          window.clearTimeout(timeoutId);
          setIsSyncing(false);
        }
      });
    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
    };
  }, [view]);

  if (view === 'admin') {
    return (
      <MotionConfig reducedMotion="user">
        <AdminDashboard
          onExit={() => {
            window.history.pushState(null, '', window.location.pathname + window.location.search);
            setView('public');
          }}
          onDataChanged={refreshPublicData}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#06122B] text-slate-100 overflow-x-clip" aria-busy={isSyncing}>
        <Header
          config={siteConfig}
          isSyncing={isSyncing}
          onOpenAdmin={() => {
            window.history.pushState(null, '', '#admin');
            setView('admin');
          }}
        />
        <main>
          <ErrorBoundary label="قسم الترحيب">
            <HeroSection config={siteConfig} />
          </ErrorBoundary>
          <ErrorBoundary label="قسم الخدمات">
            <CapabilitiesSection services={services} />
          </ErrorBoundary>
          <ErrorBoundary label="قسم المساعد">
            <PersonalAiSection config={siteConfig} />
          </ErrorBoundary>
        </main>
        <ContactFooter config={siteConfig} />
      </div>
    </MotionConfig>
  );
}
