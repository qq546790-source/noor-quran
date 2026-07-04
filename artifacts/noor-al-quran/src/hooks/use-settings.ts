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
  dailyHadithNotifications: boolean;
}

const STORAGE_KEY = "noor_settings";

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
  dailyHadithNotifications: false,
};

function loadSettings(): Settings {
  try {
    const item = window.localStorage.getItem(STORAGE_KEY);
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
  } catch {
    return defaultSettings;
  }
}

function applyDomEffects(settings: Settings) {
  document.documentElement.classList.toggle("dark", settings.theme === "dark" || settings.theme === "night");
  document.documentElement.classList.toggle("night", settings.theme === "night");
  document.documentElement.dir = settings.language === "ar" ? "rtl" : "ltr";
  document.documentElement.lang = settings.language;
}

// Module-level shared state so every component calling useSettings() reads
// and reacts to the same value, instead of each mounting its own isolated
// useState copy that goes stale as soon as another component updates it.
let sharedSettings: Settings = typeof window !== "undefined" ? loadSettings() : defaultSettings;
const listeners = new Set<(settings: Settings) => void>();

function setSharedSettings(updates: Partial<Settings>) {
  sharedSettings = { ...sharedSettings, ...updates };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sharedSettings));
  applyDomEffects(sharedSettings);
  listeners.forEach((listener) => listener(sharedSettings));
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(sharedSettings);

  useEffect(() => {
    applyDomEffects(sharedSettings);
    listeners.add(setSettings);
    return () => {
      listeners.delete(setSettings);
    };
  }, []);

  const updateSettings = (updates: Partial<Settings>) => {
    setSharedSettings(updates);
  };

  return { settings, updateSettings };
}
