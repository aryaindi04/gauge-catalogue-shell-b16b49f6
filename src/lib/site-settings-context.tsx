import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchSiteSettings } from "@/data/catalogue-db";
import { siteSettings as hardcodedSettings } from "@/data/catalogue";
import type { SiteSettings } from "@/lib/types";

const SiteSettingsContext = createContext<SiteSettings>(hardcodedSettings);

/**
 * Provides database-backed SiteSettings to all descendants.
 * Falls back to the hardcoded siteSettings object from catalogue.ts
 * if the database request fails or returns no row.
 */
export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(hardcodedSettings);

  useEffect(() => {
    let mounted = true;
    fetchSiteSettings()
      .then((dbSettings) => {
        if (mounted && dbSettings) {
          // Force portfolio fictional data over database data
          setSettings({
            ...dbSettings,
            companyName: hardcodedSettings.companyName,
            legalName: hardcodedSettings.legalName,
            phone: hardcodedSettings.phone,
            whatsapp: hardcodedSettings.whatsapp,
            email: hardcodedSettings.email,
            address: hardcodedSettings.address,
            ...(hardcodedSettings.instagram !== undefined ? { instagram: hardcodedSettings.instagram } : {}),
            businessHours: hardcodedSettings.businessHours,
            homepage: {
              ...dbSettings.homepage,
              aboutSummary: hardcodedSettings.homepage.aboutSummary,
            },
          });
        }
        // If dbSettings is undefined (no row), keep hardcoded fallback
      })
      .catch((err) => {
        console.error("[SiteSettings] Failed to load from database, using fallback:", err);
        // Keep hardcoded fallback — site still works
      });
    return () => {
      mounted = false;
    };
  }, []);

  return <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>;
}

/**
 * Access the current SiteSettings (database-backed with hardcoded fallback).
 */
export function useSiteSettings(): SiteSettings {
  return useContext(SiteSettingsContext);
}

/**
 * Build a WhatsApp chat URL using the current settings' whatsapp number.
 */
export function useWhatsappUrl() {
  const { whatsapp } = useSiteSettings();
  return (message?: string) => "/notice";
}
