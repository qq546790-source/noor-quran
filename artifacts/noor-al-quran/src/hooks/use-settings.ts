import { useState, useEffect } from "react";

export interface PrayerNotificationSettings {
  enabled: boolean;
  prayers: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
}

export interface Settings {
  language: "ar" | "en";
  theme: "light" | "dark" | "night";
  quranFontSize: number;
  translation: string;
  translations: string[];
  reciter: string;
  tafsir: number;
  prayerNotifications: PrayerNotificationSettings;
}

const defaultSettings: Settings = {
  language: "ar",
  theme: "light",
  quranFontSize: 24,
  translation: "en.sahih",
  translations: ["en.sahih"],
  reciter: "ar.alafasy",
  tafsir: 1,
  prayerNotifications: {
    enabled: false,
    prayers: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
  },
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const item = window.localStorage.getItem("noor_settings");
      if (!item) return defaultSettings;
      const parsed = JSON.parse(item);
      return {
        ...defaultSettings,
        ...parsed,
        prayerNotifications: {
          ...defaultSettings.prayerNotifications,
          ...(parsed.prayerNotifications ?? {}),
          prayers: {
            ...defaultSettings.prayerNotifications.prayers,
            ...(parsed.prayerNotifications?.prayers ?? {}),
          },
        },
      };
    } catch (error) {
      return defaultSettings;
    }
  });

  useEffect(() => {
    window.localStorage.setItem("noor_settings", JSON.stringify(settings));
    
    // Apply theme
    document.documentElement.classList.toggle("dark", settings.theme === "dark" || settings.theme === "night");
    document.documentElement.classList.toggle("night", settings.theme === "night");

    // Apply dir
    document.documentElement.dir = settings.language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = settings.language;
  }, [settings]);

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  return { settings, updateSettings };
}
