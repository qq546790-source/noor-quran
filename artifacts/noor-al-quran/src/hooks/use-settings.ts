import { useState, useEffect } from "react";

export interface Settings {
  language: "ar" | "en";
  theme: "light" | "dark";
  quranFontSize: number;
  translation: string;
  reciter: string;
  tafsir: number;
}

const defaultSettings: Settings = {
  language: "ar",
  theme: "light",
  quranFontSize: 24,
  translation: "en.sahih",
  reciter: "ar.alafasy",
  tafsir: 1,
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const item = window.localStorage.getItem("noor_settings");
      return item ? JSON.parse(item) : defaultSettings;
    } catch (error) {
      return defaultSettings;
    }
  });

  useEffect(() => {
    window.localStorage.setItem("noor_settings", JSON.stringify(settings));
    
    // Apply theme
    if (settings.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Apply dir
    document.documentElement.dir = settings.language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = settings.language;
  }, [settings]);

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  return { settings, updateSettings };
}
