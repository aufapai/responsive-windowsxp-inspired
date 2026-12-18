import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import defaultTemplateConfig from '../../template.config.json';
import { settingsStore } from '../utils/adminStore';

const SiteSettingsContext = createContext({
  settings: defaultTemplateConfig,
  loading: false,
  refreshSettings: async () => {},
  updateSettings: async () => ({ ok: false }),
});

function mergeSettings(base, override) {
  if (!override) return base;
  return {
    branding: { ...(base.branding || {}), ...(override.branding || {}) },
    theme: { ...(base.theme || {}), ...(override.theme || {}) },
    welcomeScreen: { ...(base.welcomeScreen || {}), ...(override.welcomeScreen || {}) },
    heroWidgets: {
      ...(base.heroWidgets || {}),
      ...(override.heroWidgets || {}),
      systemDialog: { ...(base.heroWidgets?.systemDialog || {}), ...(override.heroWidgets?.systemDialog || {}) },
      nowPlaying: { ...(base.heroWidgets?.nowPlaying || {}), ...(override.heroWidgets?.nowPlaying || {}) },
      portraitFrames: { ...(base.heroWidgets?.portraitFrames || {}), ...(override.heroWidgets?.portraitFrames || {}) },
    },
    portfolioCategories: Array.isArray(override.portfolioCategories)
      ? override.portfolioCategories
      : (base.portfolioCategories || []),
    blogCategories: Array.isArray(override.blogCategories)
      ? override.blogCategories
      : (base.blogCategories || []),
    panelIcons: { ...(base.panelIcons || {}), ...(override.panelIcons || {}) },
    seoGeo: { ...(base.seoGeo || {}), ...(override.seoGeo || {}) },
  };
}

export const SiteSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultTemplateConfig);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const remote = await settingsStore.get();
      if (remote) {
        setSettings(mergeSettings(defaultTemplateConfig, remote));
      }
    } catch {
      // Keep template.config.json defaults if API is offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const updateSettings = useCallback(async (nextConfig) => {
    const merged = mergeSettings(defaultTemplateConfig, nextConfig);
    const res = await settingsStore.save(merged);
    if (res.ok) {
      setSettings(mergeSettings(defaultTemplateConfig, res.settings || merged));
    }
    return res;
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, refreshSettings, updateSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
